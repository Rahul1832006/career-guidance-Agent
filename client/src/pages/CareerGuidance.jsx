import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdAutoAwesome, MdSchool, MdCode, MdWork, MdStar,
  MdTrendingUp, MdLightbulb, MdCheckCircle, MdWarning,
  MdRocketLaunch, MdHistory, MdRefresh, MdArrowForward,
  MdBusiness, MdCardMembership, MdBarChart, MdFormatListBulleted,
  MdPerson, MdClose, MdExpandMore, MdExpandLess,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { aiAPI } from '../services/api';
import useApi from '../hooks/useApi';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import {
  DEGREES, DEPARTMENTS, PROGRAMMING_LANGUAGES, SOFT_SKILLS,
  TECH_SKILLS, COUNTRIES, WORK_STYLES,
} from '../utils/constants';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// ── TagInput (local copy matching Profile.jsx pattern) ────────────────────────
const TagInput = ({ tags = [], onChange, placeholder, suggestions = [] }) => {
  const [input, setInput] = useState('');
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
        onClick={() => document.getElementById(`cg-tag-${placeholder}`)?.focus()}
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
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={`cg-tag-${placeholder}`}
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSugg(true); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (input.trim()) addTag(input); } }}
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

// ── ScoreRing — circular match score display ──────────────────────────────────
const ScoreRing = ({ score }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="96" height="96" className="-rotate-90">
        <circle cx="48" cy="48" r={radius} strokeWidth="8" fill="none" stroke="#e5e7eb" className="dark:stroke-dark-600" />
        <motion.circle
          cx="48" cy="48" r={radius}
          strokeWidth="8" fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-gray-900 dark:text-white">{score}</span>
        <span className="text-[10px] text-gray-400 font-medium">/ 100</span>
      </div>
    </div>
  );
};

// ── Collapsible section used in the results view ──────────────────────────────
const Section = ({ icon: Icon, title, children, defaultOpen = true, accent = 'primary' }) => {
  const [open, setOpen] = useState(defaultOpen);
  const accentMap = {
    primary: 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20',
    green:   'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20',
    orange:  'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20',
    blue:    'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20',
    purple:  'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20',
    red:     'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20',
    teal:    'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20',
  };
  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={clsx('w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0', accentMap[accent] || accentMap.primary)}>
            <Icon />
          </span>
          <span className="font-semibold text-gray-800 dark:text-white text-sm">{title}</span>
        </div>
        {open ? <MdExpandLess className="text-gray-400 text-xl shrink-0" /> : <MdExpandMore className="text-gray-400 text-xl shrink-0" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── ChipList — renders an array of strings as chips ──────────────────────────
const ChipList = ({ items = [], variant = 'gray' }) => (
  <div className="flex flex-wrap gap-2 mt-2">
    {items.map((item, i) => (
      <Badge key={i} variant={variant}>{item}</Badge>
    ))}
  </div>
);

// ── BulletList — numbered/bulleted list ───────────────────────────────────────
const BulletList = ({ items = [], numbered = false }) => (
  <ul className="mt-2 space-y-2">
    {items.map((item, i) => (
      <li key={i} className="flex gap-2.5 text-sm text-gray-700 dark:text-gray-300">
        <span className="shrink-0 mt-0.5 text-primary-500">
          {numbered ? (
            <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-bold flex items-center justify-center">
              {i + 1}
            </span>
          ) : (
            <MdCheckCircle className="text-green-500 text-base" />
          )}
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

// ── HistoryCard — past report summary ────────────────────────────────────────
const HistoryCard = ({ report, onSelect }) => {
  const score = report.aiResponse?.careerMatchScore ?? 0;
  const color = score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger';
  return (
    <motion.div
      whileHover={{ y: -2 }}
      onClick={() => onSelect(report)}
      className="card p-4 cursor-pointer hover:shadow-card-lg transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">
            {report.aiResponse?.bestCareerPath || 'Career Report'}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date(report.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </p>
          {report.inputData?.education?.degree && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
              {report.inputData.education.degree} · {report.inputData.education.department}
            </p>
          )}
        </div>
        <Badge variant={color}>{score}%</Badge>
      </div>
    </motion.div>
  );
};

// ── FORM initial state builder from profile ───────────────────────────────────
const buildFormFromProfile = (profile) => ({
  education: {
    degree:      profile?.education?.degree      || '',
    department:  profile?.education?.department  || '',
    currentYear: profile?.education?.currentYear || '',
    cgpa:        profile?.education?.cgpa        || '',
  },
  programmingLanguages: profile?.skills?.programmingLanguages || [],
  softSkills:           profile?.skills?.softSkills           || [],
  technicalSkills:      profile?.skills?.technicalSkills      || [],
  interests:            profile?.interests  || [],
  hobbies:              profile?.hobbies    || [],
  strengths:            profile?.strengths  || [],
  weaknesses:           profile?.weaknesses || [],
  dreamJob:             profile?.dreamJob            || '',
  preferredCountry:     profile?.preferredCountry    || '',
  expectedSalary:       profile?.expectedSalary      || '',
  personalityType:      profile?.personalityType     || '',
  preferredWorkStyle:   profile?.preferredWorkStyle  || '',
  languagesKnown:       profile?.languagesKnown      || [],
});

// ═══════════════════════════════════════════════════════════════════════════════
// Main Page Component
// ═══════════════════════════════════════════════════════════════════════════════
const CareerGuidance = () => {
  const { profile } = useAuth();

  // View state: 'form' | 'loading' | 'result' | 'history'
  const [view, setView] = useState('form');

  // The active AI result being displayed
  const [result, setResult] = useState(null);

  // Past reports loaded from server
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // Form field errors
  const [errors, setErrors] = useState({});

  // Controlled form state pre-filled from profile
  const [form, setForm] = useState(() => buildFormFromProfile(profile));

  // Re-fill when profile loads after mount
  useEffect(() => {
    if (profile) {
      setForm(buildFormFromProfile(profile));
    }
  }, [profile]);

  // API hooks
  const { execute: generateReport, loading: generating } = useApi(
    aiAPI.generateCareerReport,
    { showError: true }
  );
  const { execute: fetchReports } = useApi(aiAPI.getCareerReports, { showError: true });

  // Load history once
  const loadHistory = useCallback(async () => {
    setReportsLoading(true);
    try {
      const res = await fetchReports();
      setReports(res?.data?.reports || []);
    } catch {
      // error already shown by useApi
    } finally {
      setReportsLoading(false);
    }
  }, [fetchReports]);

  useEffect(() => {
    loadHistory();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Form helpers ─────────────────────────────────────────────────────────────
  const setField = (path, value) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
    if (path.startsWith('education.')) {
      const key = path.split('.')[1];
      setForm((f) => ({ ...f, education: { ...f.education, [key]: value } }));
    } else {
      setForm((f) => ({ ...f, [path]: value }));
    }
  };

  // ── Client-side validation matching careerValidators.analyze ─────────────────
  const validate = () => {
    const e = {};
    if (!form.education.degree.trim())     e['education.degree']     = 'Degree is required';
    if (!form.education.department.trim()) e['education.department'] = 'Department is required';
    if (!form.dreamJob.trim())             e['dreamJob']             = 'Dream job is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill in the required fields');
      return;
    }

    setView('loading');
    try {
      const payload = {
        education: {
          degree:      form.education.degree,
          department:  form.education.department,
          currentYear: form.education.currentYear,
          cgpa:        form.education.cgpa ? parseFloat(form.education.cgpa) : undefined,
        },
        skills: {
          programmingLanguages: form.programmingLanguages,
          softSkills:           form.softSkills,
        },
        interests:          form.interests,
        hobbies:            form.hobbies,
        strengths:          form.strengths,
        weaknesses:         form.weaknesses,
        dreamJob:           form.dreamJob,
        preferredCountry:   form.preferredCountry,
        expectedSalary:     form.expectedSalary,
        personalityType:    form.personalityType,
        preferredWorkStyle: form.preferredWorkStyle,
        languagesKnown:     form.languagesKnown,
      };

      const res = await generateReport(payload);
      setResult(res?.data);
      setView('result');
      // refresh history silently
      loadHistory();
    } catch {
      setView('form');
    }
  };

  // ── Select a historical report ────────────────────────────────────────────────
  const handleSelectReport = (report) => {
    setResult({ report, aiResponse: report.aiResponse });
    setView('result');
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Guidance"
        subtitle="Get a personalised career recommendation powered by Gemini AI"
        icon={MdAutoAwesome}
        gradient
      >
        <div className="flex items-center gap-2">
          {view === 'result' && (
            <button
              onClick={() => setView('form')}
              className="btn-secondary btn-sm flex items-center gap-1.5"
            >
              <MdRefresh className="text-base" /> New Analysis
            </button>
          )}
          <button
            onClick={() => setView(view === 'history' ? 'form' : 'history')}
            className="btn-secondary btn-sm flex items-center gap-1.5"
          >
            <MdHistory className="text-base" />
            {view === 'history' ? 'Back' : `History (${reports.length})`}
          </button>
        </div>
      </PageHeader>

      <AnimatePresence mode="wait">

        {/* ── LOADING ──────────────────────────────────────────────────────── */}
        {view === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="card p-16 flex flex-col items-center justify-center text-center"
          >
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <MdAutoAwesome className="text-white text-4xl" />
              </div>
              <motion.div
                className="absolute inset-0 rounded-3xl border-4 border-primary-400 opacity-60"
                animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Analysing your profile…</h3>
            <p className="text-gray-400 text-sm max-w-xs">
              Gemini AI is reviewing your education, skills, and career goals to craft a personalised recommendation.
            </p>
            <div className="mt-8 w-64">
              <ProgressBar value={100} label="" showPercent={false} />
            </div>
          </motion.div>
        )}

        {/* ── HISTORY ──────────────────────────────────────────────────────── */}
        {view === 'history' && (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Past Analyses</h2>
            {reportsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card p-4 animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-dark-600 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-100 dark:bg-dark-700 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : reports.length === 0 ? (
              <EmptyState
                icon={MdHistory}
                title="No analyses yet"
                description="Generate your first AI career analysis to see it here."
                action={
                  <button onClick={() => setView('form')} className="btn-primary">
                    <MdRocketLaunch /> Start Analysis
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {reports.map((r) => (
                  <HistoryCard key={r._id} report={r} onSelect={handleSelectReport} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── FORM ─────────────────────────────────────────────────────────── */}
        {view === 'form' && (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-5"
          >
            {/* Education */}
            <div className="card p-6 space-y-5">
              <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 text-sm">
                <MdSchool className="text-primary-500 text-lg" /> Education Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Degree */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                    Degree <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.education.degree}
                    onChange={(e) => setField('education.degree', e.target.value)}
                    className={clsx('input', errors['education.degree'] && 'border-red-400 focus:ring-red-300')}
                  >
                    <option value="">Select degree</option>
                    {DEGREES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors['education.degree'] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <MdWarning /> {errors['education.degree']}
                    </p>
                  )}
                </div>
                {/* Department */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                    Department / Branch <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.education.department}
                    onChange={(e) => setField('education.department', e.target.value)}
                    className={clsx('input', errors['education.department'] && 'border-red-400 focus:ring-red-300')}
                  >
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors['education.department'] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <MdWarning /> {errors['education.department']}
                    </p>
                  )}
                </div>
                {/* Current Year */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Current Year</label>
                  <select
                    value={form.education.currentYear}
                    onChange={(e) => setField('education.currentYear', e.target.value)}
                    className="input"
                  >
                    <option value="">Select year</option>
                    {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduated', 'Post Graduate'].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                {/* CGPA */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">CGPA / Percentage</label>
                  <input
                    type="number"
                    step="0.01" min="0" max="10"
                    placeholder="e.g. 8.5"
                    value={form.education.cgpa}
                    onChange={(e) => setField('education.cgpa', e.target.value)}
                    className="input"
                  />
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="card p-6 space-y-5">
              <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 text-sm">
                <MdCode className="text-purple-500 text-lg" /> Skills & Expertise
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Programming Languages</label>
                  <TagInput
                    tags={form.programmingLanguages}
                    onChange={(v) => setField('programmingLanguages', v)}
                    placeholder="Add languages…"
                    suggestions={PROGRAMMING_LANGUAGES}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Technical Skills & Frameworks</label>
                  <TagInput
                    tags={form.technicalSkills}
                    onChange={(v) => setField('technicalSkills', v)}
                    placeholder="React, Node.js, AWS…"
                    suggestions={TECH_SKILLS}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Soft Skills</label>
                  <TagInput
                    tags={form.softSkills}
                    onChange={(v) => setField('softSkills', v)}
                    placeholder="Add soft skills…"
                    suggestions={SOFT_SKILLS}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Strengths</label>
                  <TagInput
                    tags={form.strengths}
                    onChange={(v) => setField('strengths', v)}
                    placeholder="Your key strengths…"
                    suggestions={SOFT_SKILLS}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Areas to Improve</label>
                  <TagInput
                    tags={form.weaknesses}
                    onChange={(v) => setField('weaknesses', v)}
                    placeholder="Weaknesses / areas to grow…"
                    suggestions={SOFT_SKILLS}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Interests</label>
                  <TagInput
                    tags={form.interests}
                    onChange={(v) => setField('interests', v)}
                    placeholder="Web Dev, AI, Finance…"
                    suggestions={['Web Development', 'Machine Learning', 'Data Science', 'Cybersecurity', 'Cloud Computing', 'DevOps', 'UI/UX Design', 'Product Management', 'Finance', 'Marketing']}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Hobbies</label>
                  <TagInput
                    tags={form.hobbies}
                    onChange={(v) => setField('hobbies', v)}
                    placeholder="Reading, Gaming, Music…"
                    suggestions={['Reading', 'Gaming', 'Photography', 'Music', 'Travel', 'Cooking', 'Sports', 'Painting', 'Dancing']}
                  />
                </div>
              </div>
            </div>

            {/* Career Preferences */}
            <div className="card p-6 space-y-5">
              <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 text-sm">
                <MdWork className="text-orange-500 text-lg" /> Career Preferences
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dream Job */}
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                    Dream Job / Target Role <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Software Engineer at Google"
                    value={form.dreamJob}
                    onChange={(e) => setField('dreamJob', e.target.value)}
                    className={clsx('input', errors['dreamJob'] && 'border-red-400 focus:ring-red-300')}
                  />
                  {errors['dreamJob'] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <MdWarning /> {errors['dreamJob']}
                    </p>
                  )}
                </div>
                {/* Preferred Country */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Preferred Country</label>
                  <select
                    value={form.preferredCountry}
                    onChange={(e) => setField('preferredCountry', e.target.value)}
                    className="input"
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                {/* Expected Salary */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Expected Salary</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹8–12 LPA"
                    value={form.expectedSalary}
                    onChange={(e) => setField('expectedSalary', e.target.value)}
                    className="input"
                  />
                </div>
                {/* Work Style */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Preferred Work Style</label>
                  <select
                    value={form.preferredWorkStyle}
                    onChange={(e) => setField('preferredWorkStyle', e.target.value)}
                    className="input"
                  >
                    <option value="">Select style</option>
                    {WORK_STYLES.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                  </select>
                </div>
                {/* Personality Type */}
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Personality Type (MBTI)</label>
                  <input
                    type="text"
                    placeholder="e.g. INTJ, ENFP"
                    value={form.personalityType}
                    onChange={(e) => setField('personalityType', e.target.value)}
                    className="input"
                  />
                </div>
                {/* Languages Known */}
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Languages Known</label>
                  <TagInput
                    tags={form.languagesKnown}
                    onChange={(v) => setField('languagesKnown', v)}
                    placeholder="English, Hindi, Tamil…"
                    suggestions={['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati', 'Spanish', 'French', 'German']}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={generating}
                className="btn-primary px-10 py-3 text-base"
              >
                {generating ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analysing…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <MdAutoAwesome /> Generate Career Analysis
                  </span>
                )}
              </button>
            </div>
          </motion.form>
        )}

        {/* ── RESULT ───────────────────────────────────────────────────────── */}
        {view === 'result' && result && (() => {
          const ai = result.aiResponse || result.report?.aiResponse;
          if (!ai) return null;
          const score = ai.careerMatchScore ?? 0;

          return (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {/* Hero card */}
              <div className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-100 dark:border-primary-800">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <ScoreRing score={score} />
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                      <Badge variant={score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger'}>
                        {score >= 80 ? 'Excellent Match' : score >= 60 ? 'Good Match' : 'Developing Match'}
                      </Badge>
                      <Badge variant="primary">Career Match Score</Badge>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {ai.bestCareerPath}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{ai.reason}</p>
                  </div>
                </div>

                {/* Quick stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-primary-100 dark:border-primary-800/50">
                  {[
                    { label: 'Salary Range', value: ai.salaryRange || '—', icon: MdTrendingUp },
                    { label: 'Job Demand',   value: ai.jobDemand   || '—', icon: MdBarChart },
                    { label: 'Best Match',   value: ai.bestCareerPath?.split('/')[0]?.trim() || '—', icon: MdWork },
                    { label: 'Alt Careers',  value: (ai.alternativeCareers || []).length + ' options', icon: MdArrowForward },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="text-center sm:text-left">
                      <p className="text-xs text-gray-400 font-medium flex items-center justify-center sm:justify-start gap-1 mb-0.5">
                        <Icon className="text-sm" /> {label}
                      </p>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Main recommendation */}
              {ai.careerRecommendation && (
                <Section icon={MdAutoAwesome} title="AI Career Recommendation" accent="primary">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{ai.careerRecommendation}</p>
                </Section>
              )}

              {/* Required vs Missing skills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Section icon={MdCheckCircle} title="Required Skills" accent="green" defaultOpen>
                  <ChipList items={ai.requiredSkills || []} variant="success" />
                </Section>
                <Section icon={MdWarning} title="Skills to Acquire" accent="orange" defaultOpen>
                  {(ai.missingSkills || []).length > 0
                    ? <ChipList items={ai.missingSkills} variant="warning" />
                    : <p className="text-sm text-green-600 dark:text-green-400 mt-2">Great! You have all the required skills.</p>
                  }
                </Section>
              </div>

              {/* Learning roadmap */}
              {ai.learningRoadmap && (
                <Section icon={MdRocketLaunch} title="Learning Roadmap" accent="purple">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{ai.learningRoadmap}</p>
                </Section>
              )}

              {/* Action plan */}
              {(ai.actionPlan || []).length > 0 && (
                <Section icon={MdFormatListBulleted} title="Action Plan" accent="blue">
                  <BulletList items={ai.actionPlan} numbered />
                </Section>
              )}

              {/* Top companies */}
              {(ai.topCompanies || []).length > 0 && (
                <Section icon={MdBusiness} title="Top Hiring Companies" accent="teal">
                  <ChipList items={ai.topCompanies} variant="info" />
                </Section>
              )}

              {/* Certifications */}
              {(ai.certificationSuggestions || []).length > 0 && (
                <Section icon={MdCardMembership} title="Recommended Certifications" accent="purple">
                  <BulletList items={ai.certificationSuggestions} />
                </Section>
              )}

              {/* Projects */}
              {(ai.projectSuggestions || []).length > 0 && (
                <Section icon={MdCode} title="Project Ideas" accent="orange">
                  <BulletList items={ai.projectSuggestions} numbered />
                </Section>
              )}

              {/* Internship suggestions */}
              {(ai.internshipSuggestions || []).length > 0 && (
                <Section icon={MdWork} title="Internship Suggestions" accent="green">
                  <BulletList items={ai.internshipSuggestions} />
                </Section>
              )}

              {/* Interview tips */}
              {(ai.interviewPreparationTips || []).length > 0 && (
                <Section icon={MdStar} title="Interview Preparation Tips" accent="primary">
                  <BulletList items={ai.interviewPreparationTips} numbered />
                </Section>
              )}

              {/* Resume tips */}
              {(ai.resumeImprovementTips || []).length > 0 && (
                <Section icon={MdPerson} title="Resume Improvement Tips" accent="blue">
                  <BulletList items={ai.resumeImprovementTips} />
                </Section>
              )}

              {/* LinkedIn suggestions */}
              {(ai.linkedinSuggestions || []).length > 0 && (
                <Section icon={MdBarChart} title="LinkedIn Optimisation Tips" accent="teal">
                  <BulletList items={ai.linkedinSuggestions} />
                </Section>
              )}

              {/* Future scope */}
              {ai.futureScope && (
                <Section icon={MdTrendingUp} title="Future Scope & Opportunities" accent="green">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{ai.futureScope}</p>
                </Section>
              )}

              {/* Alternative careers */}
              {(ai.alternativeCareers || []).length > 0 && (
                <Section icon={MdArrowForward} title="Alternative Career Paths" accent="orange" defaultOpen={false}>
                  <ChipList items={ai.alternativeCareers} variant="orange" />
                </Section>
              )}

              {/* Motivation */}
              {ai.motivation && (
                <div className="card p-6 bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
                  <div className="flex items-start gap-3">
                    <MdLightbulb className="text-2xl text-white/80 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">A message for you</p>
                      <p className="text-sm text-white/90 leading-relaxed">{ai.motivation}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 justify-end pb-4">
                <button onClick={() => setView('form')} className="btn-secondary flex items-center gap-2">
                  <MdRefresh /> New Analysis
                </button>
                <button onClick={() => setView('history')} className="btn-secondary flex items-center gap-2">
                  <MdHistory /> View History
                </button>
              </div>
            </motion.div>
          );
        })()}

      </AnimatePresence>
    </div>
  );
};

export default CareerGuidance;
