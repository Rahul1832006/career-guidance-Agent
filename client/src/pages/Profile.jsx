import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  MdPerson, MdEdit, MdSave, MdAdd, MdDelete, MdCamera,
  MdSchool, MdCode, MdFavorite, MdWork, MdLink, MdCheckCircle,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import Modal from '../components/ui/Modal';
import { avatarUrl, formatDate } from '../utils/helpers';
import { PROGRAMMING_LANGUAGES, SOFT_SKILLS, TECH_SKILLS, DEGREES, DEPARTMENTS, COUNTRIES, WORK_STYLES } from '../utils/constants';
import toast from 'react-hot-toast';

const TagInput = ({ tags = [], onChange, placeholder, suggestions = [] }) => {
  const [input, setInput] = useState('');
  const [showSugg, setShowSugg] = useState(false);
  const filtered = suggestions.filter(s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)).slice(0, 6);

  const addTag = (tag) => {
    const t = tag.trim();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setInput('');
    setShowSugg(false);
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-2 p-2 min-h-[42px] border border-gray-200 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 cursor-text"
        onClick={() => document.getElementById(`tag-input-${placeholder}`)?.focus()}>
        {tags.map((t) => (
          <span key={t} className="flex items-center gap-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs px-2 py-0.5 rounded-full font-medium">
            {t}
            <button type="button" onClick={(e) => { e.stopPropagation(); onChange(tags.filter(x => x !== t)); }} className="hover:text-red-500 ml-0.5">×</button>
          </span>
        ))}
        <input
          id={`tag-input-${placeholder}`}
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
            <button key={s} type="button" onMouseDown={() => addTag(s)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-700 dark:text-gray-300">
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Profile = () => {
  const { user, profile, updateUser, updateProfile, refreshProfile } = useAuth();
  const [tab, setTab] = useState('personal');
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [goalModal, setGoalModal] = useState(false);
  const [goalForm, setGoalForm] = useState({ title: '', description: '', targetDate: '' });
  const fileRef = useRef();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm();
  const [skills, setSkills] = useState({ programmingLanguages: [], softSkills: [], technicalSkills: [], tools: [] });
  const [interests, setInterests] = useState([]);
  const [hobbies, setHobbies] = useState([]);
  const [strengths, setStrengths] = useState([]);
  const [weaknesses, setWeaknesses] = useState([]);
  const [languagesKnown, setLanguagesKnown] = useState([]);

  useEffect(() => {
    if (profile) {
      setValue('education', profile.education || {});
      setValue('dreamJob', profile.dreamJob || '');
      setValue('preferredCountry', profile.preferredCountry || '');
      setValue('expectedSalary', profile.expectedSalary || '');
      setValue('preferredWorkStyle', profile.preferredWorkStyle || '');
      setValue('personalityType', profile.personalityType || '');
      setValue('bio', profile.bio || '');
      setValue('phone', profile.phone || '');
      setValue('location', profile.location || '');
      setValue('linkedinUrl', profile.linkedinUrl || '');
      setValue('githubUrl', profile.githubUrl || '');
      setValue('portfolioUrl', profile.portfolioUrl || '');
      setSkills(profile.skills || { programmingLanguages: [], softSkills: [], technicalSkills: [], tools: [] });
      setInterests(profile.interests || []);
      setHobbies(profile.hobbies || []);
      setStrengths(profile.strengths || []);
      setWeaknesses(profile.weaknesses || []);
      setLanguagesKnown(profile.languagesKnown || []);
    }
  }, [profile]);

  const onSave = async (data) => {
    setSaving(true);
    try {
      await userAPI.updateProfile({ ...data, skills, interests, hobbies, strengths, weaknesses, languagesKnown });
      await refreshProfile();
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarLoading(true);
    try {
      const form = new FormData();
      form.append('avatar', file);
      const res = await userAPI.uploadAvatar(form);
      updateUser({ avatar: res.data.data.avatar });
      toast.success('Avatar updated!');
    } catch (err) {
      toast.error('Failed to upload avatar');
    } finally {
      setAvatarLoading(false);
    }
  };

  const addGoal = async () => {
    if (!goalForm.title.trim()) return;
    try {
      await userAPI.addGoal(goalForm);
      await refreshProfile();
      setGoalModal(false);
      setGoalForm({ title: '', description: '', targetDate: '' });
      toast.success('Goal added!');
    } catch (err) {
      toast.error('Failed to add goal');
    }
  };

  const deleteGoal = async (id) => {
    try {
      await userAPI.deleteGoal(id);
      await refreshProfile();
      toast.success('Goal removed');
    } catch { toast.error('Failed to remove goal'); }
  };

  const tabs = [
    { id: 'personal',   label: 'Personal',   icon: <MdPerson /> },
    { id: 'education',  label: 'Education',  icon: <MdSchool /> },
    { id: 'skills',     label: 'Skills',     icon: <MdCode /> },
    { id: 'career',     label: 'Career',     icon: <MdWork /> },
    { id: 'goals',      label: 'Goals',      icon: <MdCheckCircle /> },
    { id: 'social',     label: 'Social',     icon: <MdLink /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" subtitle="Complete your profile to get better career recommendations" icon={MdPerson} />

      {/* Profile completeness */}
      <div className="card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Avatar */}
          <div className="relative self-center sm:self-auto">
            <img src={avatarUrl(user?.avatar, user?.name)} alt={user?.name}
              className="w-20 h-20 rounded-2xl object-cover border-4 border-primary-100 dark:border-primary-900" />
            <button onClick={() => fileRef.current?.click()}
              disabled={avatarLoading}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors">
              {avatarLoading ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <MdCamera className="text-sm" />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
              <span className="badge badge-primary capitalize">{user?.role}</span>
              {user?.isEmailVerified && <span className="badge badge-success">Verified</span>}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <div className="mt-3 max-w-xs">
              <ProgressBar value={profile?.profileCompleteness || 0} label="Profile Completeness" size="md" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 overflow-x-auto scrollbar-hide bg-gray-100 dark:bg-dark-800 rounded-xl p-1">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all shrink-0
              ${tab === t.id ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSave)}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <div className="card p-6 space-y-5">

            {/* Personal */}
            {tab === 'personal' && (
              <>
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdPerson /> Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Bio / Summary</label>
                    <textarea {...register('bio')} rows={3} placeholder="Tell us about yourself..." className="input resize-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Phone Number</label>
                    <input {...register('phone')} type="tel" placeholder="+91 9876543210" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Location</label>
                    <input {...register('location')} placeholder="City, State" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Personality Type (MBTI)</label>
                    <input {...register('personalityType')} placeholder="e.g. INTJ, ENFP" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Languages Known</label>
                    <TagInput tags={languagesKnown} onChange={setLanguagesKnown} placeholder="Add languages..." suggestions={['English','Hindi','Tamil','Telugu','Kannada','Malayalam','Bengali','Marathi','Gujarati','Spanish','French','German']} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Hobbies</label>
                    <TagInput tags={hobbies} onChange={setHobbies} placeholder="Add hobbies..." suggestions={['Reading','Gaming','Photography','Music','Travel','Cooking','Sports','Painting','Dancing']} />
                  </div>
                </div>
              </>
            )}

            {/* Education */}
            {tab === 'education' && (
              <>
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdSchool /> Education Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Degree</label>
                    <select {...register('education.degree')} className="input">
                      <option value="">Select degree</option>
                      {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Department / Branch</label>
                    <select {...register('education.department')} className="input">
                      <option value="">Select department</option>
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Institution</label>
                    <input {...register('education.institution')} placeholder="University / College name" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Current Year</label>
                    <select {...register('education.currentYear')} className="input">
                      <option value="">Select year</option>
                      {['1st Year','2nd Year','3rd Year','4th Year','Graduated','Post Graduate'].map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">CGPA / Percentage</label>
                    <input {...register('education.cgpa')} type="number" step="0.01" min="0" max="10" placeholder="e.g. 8.5" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Graduation Year</label>
                    <input {...register('education.graduationYear')} placeholder="e.g. 2025" className="input" />
                  </div>
                </div>
              </>
            )}

            {/* Skills */}
            {tab === 'skills' && (
              <>
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdCode /> Skills & Expertise</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Programming Languages</label>
                    <TagInput tags={skills.programmingLanguages} onChange={(v) => setSkills(s => ({...s, programmingLanguages: v}))} placeholder="Add languages..." suggestions={PROGRAMMING_LANGUAGES} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Technical Skills & Frameworks</label>
                    <TagInput tags={skills.technicalSkills || []} onChange={(v) => setSkills(s => ({...s, technicalSkills: v}))} placeholder="Add technical skills..." suggestions={TECH_SKILLS} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Soft Skills</label>
                    <TagInput tags={skills.softSkills} onChange={(v) => setSkills(s => ({...s, softSkills: v}))} placeholder="Add soft skills..." suggestions={SOFT_SKILLS} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Tools & Platforms</label>
                    <TagInput tags={skills.tools || []} onChange={(v) => setSkills(s => ({...s, tools: v}))} placeholder="Git, VS Code, Figma..." suggestions={['Git','GitHub','VS Code','Figma','Postman','Docker','Jira','Slack','AWS Console','Notion']} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Strengths</label>
                    <TagInput tags={strengths} onChange={setStrengths} placeholder="Your key strengths..." suggestions={SOFT_SKILLS} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Areas to Improve (Weaknesses)</label>
                    <TagInput tags={weaknesses} onChange={setWeaknesses} placeholder="Areas you want to improve..." suggestions={SOFT_SKILLS} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Interests</label>
                    <TagInput tags={interests} onChange={setInterests} placeholder="Web Dev, AI, Finance..." suggestions={['Web Development','Machine Learning','Data Science','Cybersecurity','Game Development','Cloud Computing','DevOps','UI/UX Design','Product Management','Finance','Marketing']} />
                  </div>
                </div>
              </>
            )}

            {/* Career */}
            {tab === 'career' && (
              <>
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdWork /> Career Preferences</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Dream Job / Role</label>
                    <input {...register('dreamJob')} placeholder="e.g. Software Engineer at Google" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Preferred Country</label>
                    <select {...register('preferredCountry')} className="input">
                      <option value="">Select country</option>
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Expected Salary (Fresher)</label>
                    <input {...register('expectedSalary')} placeholder="e.g. ₹8-12 LPA" className="input" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Preferred Work Style</label>
                    <select {...register('preferredWorkStyle')} className="input">
                      <option value="">Select work style</option>
                      {WORK_STYLES.map(w => <option key={w.value} value={w.value}>{w.label}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Social */}
            {tab === 'social' && (
              <>
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdLink /> Social Links</h3>
                <div className="space-y-4">
                  {[
                    { key: 'linkedinUrl',  label: 'LinkedIn URL',  placeholder: 'https://linkedin.com/in/yourname' },
                    { key: 'githubUrl',    label: 'GitHub URL',    placeholder: 'https://github.com/yourname' },
                    { key: 'portfolioUrl', label: 'Portfolio URL', placeholder: 'https://yourportfolio.com' },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">{f.label}</label>
                      <input {...register(f.key)} type="url" placeholder={f.placeholder} className="input" />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Goals */}
            {tab === 'goals' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2"><MdCheckCircle /> My Goals</h3>
                  <button type="button" onClick={() => setGoalModal(true)} className="btn-primary btn-sm">
                    <MdAdd /> Add Goal
                  </button>
                </div>
                {(profile?.goals || []).length === 0 ? (
                  <div className="text-center py-10">
                    <MdCheckCircle className="text-5xl text-gray-200 dark:text-dark-600 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">No goals yet. Add your career goals!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {profile.goals.map((g) => (
                      <div key={g._id} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-dark-700 border border-gray-100 dark:border-dark-600">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-gray-800 dark:text-white text-sm">{g.title}</p>
                            <span className={`badge text-[10px] ${g.status === 'completed' ? 'badge-success' : g.status === 'in-progress' ? 'badge-warning' : 'badge-info'}`}>
                              {g.status}
                            </span>
                          </div>
                          {g.description && <p className="text-xs text-gray-500 dark:text-gray-400">{g.description}</p>}
                          {g.targetDate && <p className="text-[11px] text-gray-400 mt-1">Target: {formatDate(g.targetDate)}</p>}
                        </div>
                        <button type="button" onClick={() => deleteGoal(g._id)}
                          className="text-gray-300 hover:text-red-500 transition-colors shrink-0">
                          <MdDelete />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Save button (not for goals tab) */}
            {tab !== 'goals' && (
              <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-dark-700">
                <button type="submit" disabled={saving} className="btn-primary px-8">
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2"><MdSave /> Save Changes</span>
                  )}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </form>

      {/* Add goal modal */}
      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Add New Goal"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setGoalModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={addGoal}>Add Goal</button>
          </>
        }>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Goal Title *</label>
            <input value={goalForm.title} onChange={(e) => setGoalForm(f => ({...f, title: e.target.value}))}
              placeholder="e.g. Get an internship at Google" className="input" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Description</label>
            <textarea value={goalForm.description} onChange={(e) => setGoalForm(f => ({...f, description: e.target.value}))}
              rows={2} placeholder="Describe your goal..." className="input resize-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">Target Date</label>
            <input value={goalForm.targetDate} onChange={(e) => setGoalForm(f => ({...f, targetDate: e.target.value}))}
              type="date" className="input" min={new Date().toISOString().split('T')[0]} />
          </div>
        </div>
      </Modal>


    </div>
  );
};

export default Profile;

