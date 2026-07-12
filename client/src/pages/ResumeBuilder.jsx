import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdBuild, MdSave, MdDownload, MdAdd, MdDelete, MdEdit,
  MdPerson, MdSchool, MdCode, MdWork, MdCardMembership,
  MdEmojiEvents, MdTranslate, MdVisibility, MdVisibilityOff,
  MdCheckCircle, MdWarning, MdClose, MdBusiness, MdOpenInNew,
  MdRefresh, MdContentCopy,
} from 'react-icons/md';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useAuth } from '../context/AuthContext';
import { resumeAPI } from '../services/api';
import useApi from '../hooks/useApi';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import ResumePreview from './resume/ResumePreview';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Generate a stable local id for list items (no library needed) */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Deep-clone via JSON (safe for plain objects) */
const clone = (v) => JSON.parse(JSON.stringify(v));

// ── Empty-item factories ──────────────────────────────────────────────────────
const emptyEducation = () => ({
  _uid: uid(), institution: '', university: '', degree: '',
  field: '', startDate: '', endDate: '', gpa: '',
});
const emptyExperience = () => ({
  _uid: uid(), company: '', position: '', location: '',
  startDate: '', endDate: '', current: false, description: '',
});
const emptyProject = () => ({
  _uid: uid(), title: '', description: '',
  technologies: [], githubUrl: '', url: '',
});
const emptyCertification = () => ({
  _uid: uid(), name: '', issuer: '', date: '', url: '',
});
const emptyAchievement = () => ({
  _uid: uid(), title: '', description: '',
});

// ── Initial form state ────────────────────────────────────────────────────────
const INITIAL_STATE = {
  personalInfo: {
    name: '', email: '', phone: '', location: '',
    linkedinUrl: '', githubUrl: '', portfolioUrl: '',
  },
  objective: '',
  education:      [],
  skills: { technical: [], soft: [], tools: [], languages: [] },
  projects:       [],
  experience:     [],
  internships:    [],
  certifications: [],
  achievements:   [],
  languages:      [],   // standalone language list (maps to skills.languages on save)
};

// ── Build form state from a saved MongoDB resume document ────────────────────
const fromSaved = (resume) => ({
  personalInfo: {
    name:         resume.personalInfo?.name         ?? '',
    email:        resume.personalInfo?.email        ?? '',
    phone:        resume.personalInfo?.phone        ?? '',
    location:     resume.personalInfo?.location     ?? '',
    linkedinUrl:  resume.personalInfo?.linkedinUrl  ?? '',
    githubUrl:    resume.personalInfo?.githubUrl    ?? '',
    portfolioUrl: resume.personalInfo?.portfolioUrl ?? '',
  },
  objective: resume.personalInfo?.summary ?? '',
  education: (resume.education ?? []).map((e) => ({
    _uid:        uid(),
    institution: e.institution ?? '',
    university:  e.university  ?? '',
    degree:      e.degree      ?? '',
    field:       e.field       ?? '',
    startDate:   e.startDate   ?? '',
    endDate:     e.endDate     ?? '',
    gpa:         e.gpa         ?? '',
  })),
  skills: {
    technical: resume.skills?.technical ?? [],
    soft:      resume.skills?.soft      ?? [],
    tools:     resume.skills?.tools     ?? [],
    languages: resume.skills?.languages ?? [],
  },
  projects: (resume.projects ?? []).map((p) => ({
    _uid:         uid(),
    title:        p.title       ?? '',
    description:  p.description ?? '',
    technologies: p.technologies ?? [],
    githubUrl:    p.githubUrl   ?? '',
    url:          p.url         ?? '',
  })),
  experience: (resume.experience ?? []).filter((e) => !e._isInternship).map((e) => ({
    _uid:        uid(),
    company:     e.company     ?? '',
    position:    e.position    ?? '',
    location:    e.location    ?? '',
    startDate:   e.startDate   ?? '',
    endDate:     e.endDate     ?? '',
    current:     e.current     ?? false,
    description: e.description ?? '',
  })),
  internships: (resume.experience ?? []).filter((e) => e._isInternship).map((e) => ({
    _uid:        uid(),
    company:     e.company     ?? '',
    position:    e.position    ?? '',
    location:    e.location    ?? '',
    startDate:   e.startDate   ?? '',
    endDate:     e.endDate     ?? '',
    current:     e.current     ?? false,
    description: e.description ?? '',
  })),
  certifications: (resume.certifications ?? []).map((c) => ({
    _uid:   uid(),
    name:   c.name   ?? '',
    issuer: c.issuer ?? '',
    date:   c.date   ?? '',
    url:    c.url    ?? '',
  })),
  achievements: (resume.awards ?? []).map((a) => ({
    _uid:        uid(),
    title:       a.title       ?? '',
    description: a.description ?? '',
  })),
  languages: resume.skills?.languages ?? [],
});

// ── Build MongoDB payload from form state ─────────────────────────────────────
const toPayload = (form) => ({
  personalInfo: {
    name:         form.personalInfo.name,
    email:        form.personalInfo.email,
    phone:        form.personalInfo.phone,
    location:     form.personalInfo.location,
    linkedinUrl:  form.personalInfo.linkedinUrl,
    githubUrl:    form.personalInfo.githubUrl,
    portfolioUrl: form.personalInfo.portfolioUrl,
    summary:      form.objective,
  },
  education: form.education.map(({ _uid, ...e }) => e),
  skills: {
    technical: form.skills.technical,
    soft:      form.skills.soft,
    tools:     form.skills.tools,
    languages: form.languages.length > 0 ? form.languages : form.skills.languages,
  },
  projects: form.projects.map(({ _uid, ...p }) => p),
  experience: [
    ...form.experience.map(({ _uid, ...e }) => ({ ...e, _isInternship: false })),
    ...form.internships.map(({ _uid, ...e }) => ({ ...e, _isInternship: true })),
  ],
  certifications: form.certifications.map(({ _uid, ...c }) => c),
  awards: form.achievements.map(({ _uid, ...a }) => a),
  isBuilt: true,
});

// ── Tabs config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: 'personal',        label: 'Personal',       icon: MdPerson },
  { id: 'objective',       label: 'Objective',      icon: MdEdit },
  { id: 'education',       label: 'Education',      icon: MdSchool },
  { id: 'skills',          label: 'Skills',         icon: MdCode },
  { id: 'projects',        label: 'Projects',       icon: MdOpenInNew },
  { id: 'experience',      label: 'Experience',     icon: MdWork },
  { id: 'internships',     label: 'Internships',    icon: MdBusiness },
  { id: 'certifications',  label: 'Certifications', icon: MdCardMembership },
  { id: 'achievements',    label: 'Achievements',   icon: MdEmojiEvents },
  { id: 'languages',       label: 'Languages',      icon: MdTranslate },
];

// ═══════════════════════════════════════════════════════════════════════════════
// Sub-components
// ═══════════════════════════════════════════════════════════════════════════════

// ── TagInput — matches the pattern used in Profile.jsx / CareerGuidance.jsx ───
const TagInput = ({ tags = [], onChange, placeholder, suggestions = [] }) => {
  const [input, setInput]     = useState('');
  const [showSugg, setShowSugg] = useState(false);
  const filtered = suggestions
    .filter((s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s))
    .slice(0, 6);

  const addTag = (tag) => {
    const t = tag.trim();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setInput('');
    setShowSugg(false);
  };

  return (
    <div className="relative">
      <div
        className="flex flex-wrap gap-2 p-2 min-h-[42px] border border-gray-200 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 cursor-text"
        onClick={() => document.getElementById(`rb-tag-${placeholder}`)?.focus()}
      >
        {tags.map((t) => (
          <span
            key={t}
            className="flex items-center gap-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs px-2 py-0.5 rounded-full font-medium"
          >
            {t}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(tags.filter((x) => x !== t)); }}
              className="hover:text-red-500 ml-0.5"
            >×</button>
          </span>
        ))}
        <input
          id={`rb-tag-${placeholder}`}
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSugg(true); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); if (input.trim()) addTag(input); }
            if (e.key === 'Backspace' && !input && tags.length) onChange(tags.slice(0, -1));
          }}
          onBlur={() => setTimeout(() => setShowSugg(false), 200)}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400"
        />
      </div>
      {showSugg && input && filtered.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl shadow-lg z-20 overflow-hidden">
          {filtered.map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={() => addTag(s)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-700 dark:text-gray-300"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ── SectionHeader — reused inside each tab card ───────────────────────────────
const SectionHeader = ({ icon: Icon, title, onAdd, addLabel }) => (
  <div className="flex items-center justify-between mb-4">
    <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 text-sm">
      <Icon className="text-primary-500 text-base" /> {title}
    </h3>
    {onAdd && (
      <button type="button" onClick={onAdd} className="btn-primary btn-sm flex items-center gap-1.5">
        <MdAdd className="text-base" /> {addLabel || 'Add'}
      </button>
    )}
  </div>
);

// ── FieldRow — label + input pair ─────────────────────────────────────────────
const FieldRow = ({ label, required, error, children }) => (
  <div>
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
        <MdWarning className="text-sm" /> {error}
      </p>
    )}
  </div>
);

// ── Collapsible list-item card (education, project, etc.) ─────────────────────
const ItemCard = ({ title, subtitle, onDelete, onEdit, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-200 dark:border-dark-600 rounded-xl overflow-hidden mb-3">
      <div
        className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-dark-700 cursor-pointer select-none"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{title || 'Untitled'}</p>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
          {onEdit && (
            <button type="button" onClick={onEdit} className="btn-icon btn-ghost text-gray-400 hover:text-primary-500 text-base">
              <MdEdit />
            </button>
          )}
          <button type="button" onClick={onDelete} className="btn-icon btn-ghost text-gray-400 hover:text-red-500 text-base">
            <MdDelete />
          </button>
          <span className="text-gray-400 text-sm ml-1">{open ? '▲' : '▼'}</span>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Tab Panels
// ═══════════════════════════════════════════════════════════════════════════════

// ── Personal Info ─────────────────────────────────────────────────────────────
const PersonalTab = ({ form, setForm, errors }) => {
  const set = (key, val) =>
    setForm((f) => ({ ...f, personalInfo: { ...f.personalInfo, [key]: val } }));

  const fields = [
    { key: 'name',         label: 'Full Name',         placeholder: 'John Doe',                         required: true,  type: 'text' },
    { key: 'email',        label: 'Email Address',     placeholder: 'john@example.com',                 required: true,  type: 'email' },
    { key: 'phone',        label: 'Mobile Number',     placeholder: '+91 9876543210',                   required: false, type: 'tel' },
    { key: 'location',     label: 'Address / Location',placeholder: 'Chennai, India',                   required: false, type: 'text' },
    { key: 'linkedinUrl',  label: 'LinkedIn URL',      placeholder: 'https://linkedin.com/in/johndoe',  required: false, type: 'url' },
    { key: 'githubUrl',    label: 'GitHub URL',        placeholder: 'https://github.com/johndoe',       required: false, type: 'url' },
    { key: 'portfolioUrl', label: 'Portfolio Website', placeholder: 'https://johndoe.dev',              required: false, type: 'url' },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader icon={MdPerson} title="Personal Information" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(({ key, label, placeholder, required, type }) => (
          <FieldRow key={key} label={label} required={required} error={errors[`personalInfo.${key}`]}>
            <input
              type={type}
              value={form.personalInfo[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder={placeholder}
              className={clsx('input', errors[`personalInfo.${key}`] && 'input-error')}
            />
          </FieldRow>
        ))}
      </div>
    </div>
  );
};

// ── Career Objective ──────────────────────────────────────────────────────────
const ObjectiveTab = ({ form, setForm }) => (
  <div className="space-y-4">
    <SectionHeader icon={MdEdit} title="Career Objective" />
    <div>
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
        Write a 2–3 sentence objective that highlights your goal and value
      </label>
      {/* react-quill snow theme — minimal toolbar */}
      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-dark-600">
        <ReactQuill
          theme="snow"
          value={form.objective}
          onChange={(val) => setForm((f) => ({ ...f, objective: val }))}
          modules={{ toolbar: [['bold', 'italic', 'underline'], [{ list: 'bullet' }], ['clean']] }}
          placeholder="A motivated Computer Science graduate seeking a Software Engineer role..."
          style={{ minHeight: '140px' }}
        />
      </div>
    </div>
  </div>
);

// ── Education ─────────────────────────────────────────────────────────────────
const EducationTab = ({ form, setForm, errors }) => {
  const addItem = () =>
    setForm((f) => ({ ...f, education: [...f.education, emptyEducation()] }));

  const removeItem = (uid) =>
    setForm((f) => ({ ...f, education: f.education.filter((e) => e._uid !== uid) }));

  const setField = (uid, key, val) =>
    setForm((f) => ({
      ...f,
      education: f.education.map((e) => (e._uid === uid ? { ...e, [key]: val } : e)),
    }));

  return (
    <div>
      <SectionHeader icon={MdSchool} title="Education" onAdd={addItem} addLabel="Add Education" />
      {form.education.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">
          No education entries yet. Click <strong>Add Education</strong> to begin.
        </p>
      )}
      {form.education.map((edu) => (
        <ItemCard
          key={edu._uid}
          title={edu.degree || 'New Education'}
          subtitle={edu.institution}
          onDelete={() => removeItem(edu._uid)}
          defaultOpen={!edu.institution}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldRow label="Degree" required error={errors[`edu_degree_${edu._uid}`]}>
              <input value={edu.degree} onChange={(e) => setField(edu._uid, 'degree', e.target.value)}
                placeholder="B.Tech / B.Sc / MBA…" className={clsx('input', errors[`edu_degree_${edu._uid}`] && 'input-error')} />
            </FieldRow>
            <FieldRow label="Field of Study">
              <input value={edu.field} onChange={(e) => setField(edu._uid, 'field', e.target.value)}
                placeholder="Computer Science" className="input" />
            </FieldRow>
            <FieldRow label="College / Institution" required error={errors[`edu_inst_${edu._uid}`]}>
              <input value={edu.institution} onChange={(e) => setField(edu._uid, 'institution', e.target.value)}
                placeholder="Anna University" className={clsx('input', errors[`edu_inst_${edu._uid}`] && 'input-error')} />
            </FieldRow>
            <FieldRow label="University (if different)">
              <input value={edu.university} onChange={(e) => setField(edu._uid, 'university', e.target.value)}
                placeholder="Affiliated University" className="input" />
            </FieldRow>
            <FieldRow label="Start Year">
              <input value={edu.startDate} onChange={(e) => setField(edu._uid, 'startDate', e.target.value)}
                placeholder="2020" className="input" />
            </FieldRow>
            <FieldRow label="End Year / Expected">
              <input value={edu.endDate} onChange={(e) => setField(edu._uid, 'endDate', e.target.value)}
                placeholder="2024" className="input" />
            </FieldRow>
            <FieldRow label="CGPA / Percentage">
              <input value={edu.gpa} onChange={(e) => setField(edu._uid, 'gpa', e.target.value)}
                placeholder="8.5 or 85%" className="input" />
            </FieldRow>
          </div>
        </ItemCard>
      ))}
    </div>
  );
};

// ── Skills ────────────────────────────────────────────────────────────────────
const SkillsTab = ({ form, setForm }) => {
  const setSkill = (key, val) =>
    setForm((f) => ({ ...f, skills: { ...f.skills, [key]: val } }));

  const skillSets = [
    { key: 'technical', label: 'Technical Skills / Frameworks',
      placeholder: 'React, Node.js, Django…',
      suggestions: ['React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'MySQL',
        'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Git', 'Linux', 'REST APIs',
        'GraphQL', 'Machine Learning', 'TensorFlow', 'Spring Boot', 'Django', 'Flask',
        'TypeScript', 'Next.js', 'Vue.js', 'Angular', 'Redis', 'CI/CD', 'Microservices'] },
    { key: 'tools', label: 'Tools & Platforms',
      placeholder: 'Git, VS Code, Figma, Postman…',
      suggestions: ['Git', 'GitHub', 'GitLab', 'VS Code', 'IntelliJ', 'Figma',
        'Postman', 'Jira', 'Slack', 'Notion', 'Trello', 'Webpack', 'Linux', 'Nginx'] },
    { key: 'soft', label: 'Soft Skills',
      placeholder: 'Communication, Leadership…',
      suggestions: ['Communication', 'Leadership', 'Teamwork', 'Problem Solving',
        'Creativity', 'Time Management', 'Adaptability', 'Critical Thinking',
        'Collaboration', 'Presentation', 'Negotiation', 'Decision Making'] },
    { key: 'languages', label: 'Programming Languages',
      placeholder: 'Java, Python, JavaScript…',
      suggestions: ['JavaScript', 'Python', 'Java', 'C++', 'C#', 'TypeScript',
        'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'R', 'Scala', 'C'] },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader icon={MdCode} title="Skills" />
      {skillSets.map(({ key, label, placeholder, suggestions }) => (
        <FieldRow key={key} label={label}>
          <TagInput
            tags={form.skills[key]}
            onChange={(v) => setSkill(key, v)}
            placeholder={placeholder}
            suggestions={suggestions}
          />
        </FieldRow>
      ))}
    </div>
  );
};

// ── Projects ──────────────────────────────────────────────────────────────────
const ProjectsTab = ({ form, setForm, errors }) => {
  const addItem = () =>
    setForm((f) => ({ ...f, projects: [...f.projects, emptyProject()] }));

  const removeItem = (uid) =>
    setForm((f) => ({ ...f, projects: f.projects.filter((p) => p._uid !== uid) }));

  const setField = (uid, key, val) =>
    setForm((f) => ({
      ...f,
      projects: f.projects.map((p) => (p._uid === uid ? { ...p, [key]: val } : p)),
    }));

  return (
    <div>
      <SectionHeader icon={MdOpenInNew} title="Projects" onAdd={addItem} addLabel="Add Project" />
      {form.projects.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">
          No projects yet. Click <strong>Add Project</strong> to begin.
        </p>
      )}
      {form.projects.map((proj) => (
        <ItemCard
          key={proj._uid}
          title={proj.title || 'New Project'}
          subtitle={proj.technologies.slice(0, 3).join(', ')}
          onDelete={() => removeItem(proj._uid)}
          defaultOpen={!proj.title}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldRow label="Project Name" required error={errors[`proj_title_${proj._uid}`]}>
              <input value={proj.title} onChange={(e) => setField(proj._uid, 'title', e.target.value)}
                placeholder="Smart Attendance System" className={clsx('input', errors[`proj_title_${proj._uid}`] && 'input-error')} />
            </FieldRow>
            <FieldRow label="GitHub URL">
              <input value={proj.githubUrl} onChange={(e) => setField(proj._uid, 'githubUrl', e.target.value)}
                placeholder="https://github.com/you/project" type="url" className="input" />
            </FieldRow>
            <FieldRow label="Live URL">
              <input value={proj.url} onChange={(e) => setField(proj._uid, 'url', e.target.value)}
                placeholder="https://myproject.vercel.app" type="url" className="input" />
            </FieldRow>
            <FieldRow label="Technologies Used">
              <TagInput
                tags={proj.technologies}
                onChange={(v) => setField(proj._uid, 'technologies', v)}
                placeholder="React, Firebase…"
                suggestions={['React', 'Node.js', 'MongoDB', 'Firebase', 'Python',
                  'Django', 'Flask', 'AWS', 'Docker', 'TypeScript', 'PostgreSQL']}
              />
            </FieldRow>
            <FieldRow label="Description" error={errors[`proj_desc_${proj._uid}`]}>
              <textarea
                value={proj.description}
                onChange={(e) => setField(proj._uid, 'description', e.target.value)}
                rows={3}
                placeholder="Brief description of what the project does and your role…"
                className="input resize-none md:col-span-2"
              />
            </FieldRow>
          </div>
        </ItemCard>
      ))}
    </div>
  );
};

// ── Experience / Internship (shared UI, different label) ──────────────────────
const WorkTab = ({ form, setForm, errors, stateKey, title, icon: Icon }) => {
  const addItem = () =>
    setForm((f) => ({ ...f, [stateKey]: [...f[stateKey], emptyExperience()] }));

  const removeItem = (uid) =>
    setForm((f) => ({ ...f, [stateKey]: f[stateKey].filter((e) => e._uid !== uid) }));

  const setField = (uid, key, val) =>
    setForm((f) => ({
      ...f,
      [stateKey]: f[stateKey].map((e) => (e._uid === uid ? { ...e, [key]: val } : e)),
    }));

  const entries = form[stateKey];

  return (
    <div>
      <SectionHeader icon={Icon} title={title} onAdd={addItem} addLabel={`Add ${title}`} />
      {entries.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">
          No entries yet. Click <strong>Add {title}</strong> to begin.
        </p>
      )}
      {entries.map((entry) => (
        <ItemCard
          key={entry._uid}
          title={entry.position || `New ${title}`}
          subtitle={`${entry.company}${entry.startDate ? ' · ' + entry.startDate : ''}`}
          onDelete={() => removeItem(entry._uid)}
          defaultOpen={!entry.company}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldRow label="Company / Organisation" required error={errors[`${stateKey}_company_${entry._uid}`]}>
              <input value={entry.company} onChange={(e) => setField(entry._uid, 'company', e.target.value)}
                placeholder="Google, TCS, Infosys…" className={clsx('input', errors[`${stateKey}_company_${entry._uid}`] && 'input-error')} />
            </FieldRow>
            <FieldRow label="Role / Position" required error={errors[`${stateKey}_pos_${entry._uid}`]}>
              <input value={entry.position} onChange={(e) => setField(entry._uid, 'position', e.target.value)}
                placeholder="Software Engineer" className={clsx('input', errors[`${stateKey}_pos_${entry._uid}`] && 'input-error')} />
            </FieldRow>
            <FieldRow label="Location">
              <input value={entry.location} onChange={(e) => setField(entry._uid, 'location', e.target.value)}
                placeholder="Chennai / Remote" className="input" />
            </FieldRow>
            <FieldRow label="Start Date">
              <input value={entry.startDate} onChange={(e) => setField(entry._uid, 'startDate', e.target.value)}
                placeholder="Jan 2023" className="input" />
            </FieldRow>
            <FieldRow label="End Date">
              <input
                value={entry.current ? 'Present' : entry.endDate}
                onChange={(e) => setField(entry._uid, 'endDate', e.target.value)}
                placeholder="Dec 2023"
                disabled={entry.current}
                className="input disabled:opacity-50"
              />
            </FieldRow>
            <div className="flex items-center gap-2 mt-1">
              <input
                id={`current-${entry._uid}`}
                type="checkbox"
                checked={entry.current}
                onChange={(e) => setField(entry._uid, 'current', e.target.checked)}
                className="w-4 h-4 accent-primary-600 cursor-pointer"
              />
              <label htmlFor={`current-${entry._uid}`} className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                Currently working here
              </label>
            </div>
            <FieldRow label="Description" error={errors[`${stateKey}_desc_${entry._uid}`]}>
              <textarea
                value={entry.description}
                onChange={(e) => setField(entry._uid, 'description', e.target.value)}
                rows={3}
                placeholder="Describe your responsibilities and key contributions…"
                className="input resize-none"
              />
            </FieldRow>
          </div>
        </ItemCard>
      ))}
    </div>
  );
};

// ── Certifications ────────────────────────────────────────────────────────────
const CertificationsTab = ({ form, setForm }) => {
  const addItem = () =>
    setForm((f) => ({ ...f, certifications: [...f.certifications, emptyCertification()] }));

  const removeItem = (uid) =>
    setForm((f) => ({ ...f, certifications: f.certifications.filter((c) => c._uid !== uid) }));

  const setField = (uid, key, val) =>
    setForm((f) => ({
      ...f,
      certifications: f.certifications.map((c) => (c._uid === uid ? { ...c, [key]: val } : c)),
    }));

  return (
    <div>
      <SectionHeader icon={MdCardMembership} title="Certifications" onAdd={addItem} addLabel="Add Certification" />
      {form.certifications.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No certifications yet.</p>
      )}
      {form.certifications.map((cert) => (
        <ItemCard
          key={cert._uid}
          title={cert.name || 'New Certification'}
          subtitle={cert.issuer}
          onDelete={() => removeItem(cert._uid)}
          defaultOpen={!cert.name}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FieldRow label="Certification Name" required>
              <input value={cert.name} onChange={(e) => setField(cert._uid, 'name', e.target.value)}
                placeholder="AWS Certified Developer" className="input" />
            </FieldRow>
            <FieldRow label="Issuing Organisation">
              <input value={cert.issuer} onChange={(e) => setField(cert._uid, 'issuer', e.target.value)}
                placeholder="Amazon / Coursera / Google" className="input" />
            </FieldRow>
            <FieldRow label="Issue Date">
              <input value={cert.date} onChange={(e) => setField(cert._uid, 'date', e.target.value)}
                placeholder="March 2024" className="input" />
            </FieldRow>
            <FieldRow label="Certificate URL">
              <input value={cert.url} onChange={(e) => setField(cert._uid, 'url', e.target.value)}
                placeholder="https://…" type="url" className="input" />
            </FieldRow>
          </div>
        </ItemCard>
      ))}
    </div>
  );
};

// ── Achievements ──────────────────────────────────────────────────────────────
const AchievementsTab = ({ form, setForm }) => {
  const addItem = () =>
    setForm((f) => ({ ...f, achievements: [...f.achievements, emptyAchievement()] }));

  const removeItem = (uid) =>
    setForm((f) => ({ ...f, achievements: f.achievements.filter((a) => a._uid !== uid) }));

  const setField = (uid, key, val) =>
    setForm((f) => ({
      ...f,
      achievements: f.achievements.map((a) => (a._uid === uid ? { ...a, [key]: val } : a)),
    }));

  return (
    <div>
      <SectionHeader icon={MdEmojiEvents} title="Achievements" onAdd={addItem} addLabel="Add Achievement" />
      {form.achievements.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No achievements yet.</p>
      )}
      {form.achievements.map((ach) => (
        <ItemCard
          key={ach._uid}
          title={ach.title || 'New Achievement'}
          onDelete={() => removeItem(ach._uid)}
          defaultOpen={!ach.title}
        >
          <div className="space-y-4">
            <FieldRow label="Achievement Title" required>
              <input value={ach.title} onChange={(e) => setField(ach._uid, 'title', e.target.value)}
                placeholder="Smart India Hackathon Winner" className="input" />
            </FieldRow>
            <FieldRow label="Description">
              <textarea value={ach.description} onChange={(e) => setField(ach._uid, 'description', e.target.value)}
                rows={2} placeholder="Brief details…" className="input resize-none" />
            </FieldRow>
          </div>
        </ItemCard>
      ))}
    </div>
  );
};

// ── Languages ─────────────────────────────────────────────────────────────────
const LanguagesTab = ({ form, setForm }) => (
  <div className="space-y-4">
    <SectionHeader icon={MdTranslate} title="Languages Known" />
    <FieldRow label="Add languages you can speak / write">
      <TagInput
        tags={form.languages}
        onChange={(v) => setForm((f) => ({ ...f, languages: v }))}
        placeholder="English, Tamil, Hindi…"
        suggestions={['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam',
          'Bengali', 'Marathi', 'Gujarati', 'Spanish', 'French', 'German', 'Japanese', 'Mandarin']}
      />
    </FieldRow>
    <p className="text-xs text-gray-400">
      These will appear in the Languages section of your resume.
    </p>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Main Page
// ═══════════════════════════════════════════════════════════════════════════════
const ResumeBuilder = () => {
  const { user, profile } = useAuth();

  const [form,        setForm]        = useState(INITIAL_STATE);
  const [activeTab,   setActiveTab]   = useState('personal');
  const [showPreview, setShowPreview] = useState(false); // mobile toggle
  const [errors,      setErrors]      = useState({});
  const [pageLoading, setPageLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);

  const { execute: fetchResume } = useApi(resumeAPI.getBuilt,  { showError: false });
  const { execute: saveResume,  loading: saving } = useApi(resumeAPI.saveBuilt, { showError: true });

  // ── Pre-fill from saved resume or profile on mount ──────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchResume();
        const saved = res?.data?.resume;
        if (saved) {
          setForm(fromSaved(saved));
        } else if (profile) {
          // Pre-fill basic info from profile if no saved resume exists
          setForm((f) => ({
            ...f,
            personalInfo: {
              ...f.personalInfo,
              name:         user?.name         || '',
              email:        user?.email        || '',
              phone:        profile?.phone     || '',
              location:     profile?.location  || '',
              linkedinUrl:  profile?.linkedinUrl  || '',
              githubUrl:    profile?.githubUrl    || '',
              portfolioUrl: profile?.portfolioUrl || '',
            },
            skills: {
              technical: [
                ...(profile?.skills?.technicalSkills    || []),
                ...(profile?.skills?.tools              || []),
              ],
              soft:      profile?.skills?.softSkills      || [],
              tools:     profile?.skills?.tools           || [],
              languages: profile?.skills?.programmingLanguages || [],
            },
            languages: profile?.languagesKnown || [],
          }));
        }
      } catch {
        // Non-critical — user can fill form manually
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.personalInfo.name.trim())  e['personalInfo.name']  = 'Full name is required';
    if (!form.personalInfo.email.trim()) e['personalInfo.email'] = 'Email is required';

    form.education.forEach((edu) => {
      if (!edu.degree.trim())      e[`edu_degree_${edu._uid}`] = 'Degree is required';
      if (!edu.institution.trim()) e[`edu_inst_${edu._uid}`]   = 'Institution is required';
    });

    form.projects.forEach((proj) => {
      if (!proj.title.trim()) e[`proj_title_${proj._uid}`] = 'Project name is required';
    });

    form.experience.forEach((exp) => {
      if (!exp.company.trim())  e[`experience_company_${exp._uid}`] = 'Company is required';
      if (!exp.position.trim()) e[`experience_pos_${exp._uid}`]     = 'Role is required';
    });

    form.internships.forEach((intern) => {
      if (!intern.company.trim())  e[`internships_company_${intern._uid}`] = 'Company is required';
      if (!intern.position.trim()) e[`internships_pos_${intern._uid}`]     = 'Role is required';
    });

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Save to MongoDB ─────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!validate()) {
      toast.error('Please fix the highlighted errors before saving');
      // Switch to first tab that has an error
      const errorKey = Object.keys(errors)[0] || '';
      if (errorKey.startsWith('personalInfo'))  setActiveTab('personal');
      else if (errorKey.startsWith('edu_'))     setActiveTab('education');
      else if (errorKey.startsWith('proj_'))    setActiveTab('projects');
      else if (errorKey.startsWith('experience_')) setActiveTab('experience');
      else if (errorKey.startsWith('internships_')) setActiveTab('internships');
      return;
    }
    try {
      await saveResume(toPayload(form));
      toast.success('Resume saved successfully!');
    } catch {
      // useApi already shows the error toast
    }
  };

  // ── PDF Export via html2pdf.js ──────────────────────────────────────────────
  const handleExportPdf = async () => {
    setExportingPdf(true);
    // Ensure preview is rendered in DOM before capturing
    setShowPreview(true);
    await new Promise((r) => setTimeout(r, 400));

    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element  = document.getElementById('resume-preview-target');
      if (!element) {
        toast.error('Preview element not found. Please try again.');
        return;
      }

      const name = (form.personalInfo.name || 'resume').replace(/\s+/g, '_').toLowerCase();
      await html2pdf()
        .set({
          margin:       [8, 8, 8, 8],
          filename:     `${name}_resume.pdf`,
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2, useCORS: true, logging: false },
          jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak:    { mode: 'avoid-all' },
        })
        .from(element)
        .save();

      toast.success('PDF downloaded!');
    } catch (err) {
      toast.error('PDF export failed. Please try again.');
      console.error(err);
    } finally {
      setExportingPdf(false);
    }
  };

  // ── Tab renderer ────────────────────────────────────────────────────────────
  const renderTab = () => {
    switch (activeTab) {
      case 'personal':       return <PersonalTab       form={form} setForm={setForm} errors={errors} />;
      case 'objective':      return <ObjectiveTab      form={form} setForm={setForm} />;
      case 'education':      return <EducationTab      form={form} setForm={setForm} errors={errors} />;
      case 'skills':         return <SkillsTab         form={form} setForm={setForm} />;
      case 'projects':       return <ProjectsTab       form={form} setForm={setForm} errors={errors} />;
      case 'experience':     return <WorkTab           form={form} setForm={setForm} errors={errors} stateKey="experience"  title="Work Experience" icon={MdWork} />;
      case 'internships':    return <WorkTab           form={form} setForm={setForm} errors={errors} stateKey="internships" title="Internship"       icon={MdBusiness} />;
      case 'certifications': return <CertificationsTab form={form} setForm={setForm} />;
      case 'achievements':   return <AchievementsTab   form={form} setForm={setForm} />;
      case 'languages':      return <LanguagesTab      form={form} setForm={setForm} />;
      default:               return null;
    }
  };

  // ── Loading skeleton ─────────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 card animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[600px] card animate-pulse" />
          <div className="h-[600px] card animate-pulse hidden lg:block" />
        </div>
      </div>
    );
  }

  // ── Count how many tabs have errors ─────────────────────────────────────────
  const tabHasError = (tabId) => {
    const prefixMap = {
      personal:       'personalInfo',
      education:      'edu_',
      projects:       'proj_',
      experience:     'experience_',
      internships:    'internships_',
    };
    const prefix = prefixMap[tabId];
    if (!prefix) return false;
    return Object.keys(errors).some((k) => k.startsWith(prefix));
  };

  return (
    <div className="space-y-5">
      {/* ── Page header ────────────────────────────────────────────────── */}
      <PageHeader
        title="Resume Builder"
        subtitle="Build an ATS-friendly resume and download it as a PDF"
        icon={MdBuild}
        gradient
      >
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mobile preview toggle */}
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="btn-secondary btn-sm flex items-center gap-1.5 lg:hidden"
          >
            {showPreview ? <><MdVisibilityOff /> Hide Preview</> : <><MdVisibility /> Preview</>}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-secondary btn-sm flex items-center gap-1.5"
          >
            {saving
              ? <><span className="w-3.5 h-3.5 border-2 border-gray-400 border-t-gray-700 rounded-full animate-spin" /> Saving…</>
              : <><MdSave /> Save</>
            }
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="btn-primary btn-sm flex items-center gap-1.5"
          >
            {exportingPdf
              ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Exporting…</>
              : <><MdDownload /> Download PDF</>
            }
          </button>
        </div>
      </PageHeader>

      {/* ── Main 2-column layout ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

        {/* LEFT — editor */}
        <div className="space-y-4">
          {/* Tab bar */}
          <div className="flex gap-1 overflow-x-auto scrollbar-hide bg-gray-100 dark:bg-dark-800 rounded-xl p-1">
            {TABS.map(({ id, label, icon: Icon }) => {
              const hasErr = tabHasError(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={clsx(
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 relative',
                    activeTab === id
                      ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  )}
                >
                  <Icon className="text-sm shrink-0" />
                  <span>{label}</span>
                  {hasErr && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab content card */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="card p-5"
          >
            {renderTab()}
          </motion.div>

          {/* Bottom save button */}
          <div className="flex justify-end gap-3 pb-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-primary px-8 flex items-center gap-2"
            >
              {saving
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
                : <><MdSave /> Save Resume</>
              }
            </button>
          </div>
        </div>

        {/* RIGHT — live preview (always visible on lg, toggle on mobile) */}
        <div className={clsx(
          'lg:sticky lg:top-6',
          showPreview ? 'block' : 'hidden lg:block'
        )}>
          <div className="card overflow-hidden">
            {/* Preview header bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-700 bg-gray-50 dark:bg-dark-700">
              <div className="flex items-center gap-2">
                <MdVisibility className="text-primary-500" />
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Live Preview</span>
                <span className="badge badge-success text-[10px]">ATS-Friendly</span>
              </div>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={exportingPdf}
                className="btn-primary btn-xs flex items-center gap-1"
              >
                <MdDownload className="text-sm" /> PDF
              </button>
            </div>

            {/* Scrollable preview container */}
            <div className="overflow-y-auto max-h-[80vh] bg-white dark:bg-white">
              <ResumePreview data={form} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
