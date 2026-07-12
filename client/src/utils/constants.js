// Navigation links for sidebar
export const STUDENT_NAV = [
  { path: '/dashboard',          label: 'Dashboard',            icon: 'MdDashboard',        group: 'main' },
  { path: '/career-guidance',    label: 'AI Career Guidance',   icon: 'MdAutoAwesome',      group: 'ai' },
  { path: '/skill-gap',          label: 'Skill Gap Analysis',   icon: 'MdBarChart',         group: 'ai' },
  { path: '/roadmap',            label: 'Learning Roadmap',     icon: 'MdMap',              group: 'ai' },
  { path: '/chatbot',            label: 'AI Chatbot',           icon: 'MdChat',             group: 'ai' },
  { path: '/assessment',         label: 'Career Assessment',    icon: 'MdQuiz',             group: 'tools' },
  { path: '/resume-analyzer',    label: 'Resume Analyzer',      icon: 'MdDescription',      group: 'tools' },
  { path: '/resume-builder',     label: 'Resume Builder',       icon: 'MdBuild',            group: 'tools' },
  { path: '/interview-prep',     label: 'Interview Prep',       icon: 'MdRecordVoiceOver',  group: 'tools' },
  { path: '/coding-practice',    label: 'Coding Practice',      icon: 'MdCode',             group: 'tools' },
  { path: '/jobs',               label: 'Job Recommendations',  icon: 'MdWork',             group: 'explore' },
  { path: '/companies',          label: 'Companies',            icon: 'MdBusiness',         group: 'explore' },
  { path: '/colleges',           label: 'Colleges',             icon: 'MdSchool',           group: 'explore' },
  { path: '/certifications',     label: 'Certifications',       icon: 'MdWorkspacePremium', group: 'explore' },
  { path: '/analytics',          label: 'Analytics',            icon: 'MdAnalytics',        group: 'insights' },
  { path: '/profile',            label: 'My Profile',           icon: 'MdPerson',           group: 'account' },
  { path: '/settings',           label: 'Settings',             icon: 'MdSettings',         group: 'account' },
];

export const ADMIN_NAV = [
  { path: '/admin',              label: 'Dashboard',            icon: 'MdDashboard',        group: 'main' },
  { path: '/admin/users',        label: 'Manage Users',         icon: 'MdGroup',            group: 'manage' },
  { path: '/admin/assessments',  label: 'Assessments',          icon: 'MdQuiz',             group: 'manage' },
  { path: '/admin/jobs',         label: 'Jobs',                 icon: 'MdWork',             group: 'manage' },
  { path: '/admin/companies',    label: 'Companies',            icon: 'MdBusiness',         group: 'manage' },
  { path: '/admin/colleges',     label: 'Colleges',             icon: 'MdSchool',           group: 'manage' },
  { path: '/admin/certifications', label: 'Certifications',     icon: 'MdWorkspacePremium', group: 'manage' },
  { path: '/admin/analytics',    label: 'Analytics',            icon: 'MdAnalytics',        group: 'insights' },
  { path: '/admin/notifications', label: 'Notifications',       icon: 'MdNotifications',    group: 'insights' },
];

export const NAV_GROUPS = {
  main:    'Overview',
  ai:      'AI Features',
  tools:   'Career Tools',
  explore: 'Explore',
  insights:'Insights',
  manage:  'Management',
  account: 'Account',
};

// Skill categories
export const SKILL_CATEGORIES = {
  programmingLanguages: 'Programming Languages',
  softSkills: 'Soft Skills',
  technicalSkills: 'Technical Skills',
  tools: 'Tools & Frameworks',
};

// Common tech skills
export const PROGRAMMING_LANGUAGES = [
  'JavaScript', 'Python', 'Java', 'C++', 'C#', 'TypeScript', 'Go', 'Rust',
  'PHP', 'Ruby', 'Swift', 'Kotlin', 'R', 'Scala', 'MATLAB', 'C',
];

export const SOFT_SKILLS = [
  'Communication', 'Leadership', 'Teamwork', 'Problem Solving', 'Creativity',
  'Time Management', 'Adaptability', 'Critical Thinking', 'Collaboration',
  'Presentation', 'Negotiation', 'Empathy', 'Decision Making',
];

export const TECH_SKILLS = [
  'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'MySQL',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Git', 'Linux',
  'REST APIs', 'GraphQL', 'Machine Learning', 'Deep Learning', 'TensorFlow',
  'PyTorch', 'Data Analysis', 'SQL', 'Redis', 'Microservices', 'CI/CD',
];

// Degrees
export const DEGREES = [
  'B.Tech', 'B.E.', 'B.Sc', 'B.Com', 'BCA', 'BBA', 'BA',
  'M.Tech', 'M.E.', 'M.Sc', 'MCA', 'MBA', 'MA', 'Ph.D', 'Diploma',
];

// Departments
export const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics & Communication',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Chemical Engineering', 'Biotechnology', 'Data Science', 'Artificial Intelligence',
  'Cybersecurity', 'Business Administration', 'Finance', 'Marketing', 'Commerce',
];

// Work styles
export const WORK_STYLES = [
  { value: 'remote',  label: 'Remote' },
  { value: 'onsite',  label: 'On-site' },
  { value: 'hybrid',  label: 'Hybrid' },
];

// Countries
export const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'Singapore', 'UAE', 'Netherlands', 'Japan', 'Other',
];

// Roadmap durations
export const ROADMAP_DURATIONS = [
  { value: '30days',  label: '30 Days',   icon: '🏃' },
  { value: '60days',  label: '60 Days',   icon: '🚶' },
  { value: '90days',  label: '90 Days',   icon: '📅' },
  { value: '180days', label: '6 Months',  icon: '🗓️' },
  { value: '1year',   label: '1 Year',    icon: '📆' },
];

// Interview types
export const INTERVIEW_TYPES = [
  { value: 'hr',          label: 'HR Questions',        icon: '👤' },
  { value: 'technical',   label: 'Technical Questions', icon: '💻' },
  { value: 'behavioral',  label: 'Behavioral',          icon: '🧠' },
  { value: 'coding',      label: 'Coding Questions',    icon: '⌨️' },
];

// Assessment categories
export const ASSESSMENT_CATEGORIES = [
  { key: 'logical_reasoning',  label: 'Logical Reasoning',   color: 'text-blue-600',   bg: 'bg-blue-100' },
  { key: 'programming',        label: 'Programming',         color: 'text-purple-600', bg: 'bg-purple-100' },
  { key: 'communication',      label: 'Communication',       color: 'text-green-600',  bg: 'bg-green-100' },
  { key: 'leadership',         label: 'Leadership',          color: 'text-yellow-600', bg: 'bg-yellow-100' },
  { key: 'problem_solving',    label: 'Problem Solving',     color: 'text-orange-600', bg: 'bg-orange-100' },
  { key: 'creativity',         label: 'Creativity',          color: 'text-pink-600',   bg: 'bg-pink-100' },
  { key: 'analytical_thinking',label: 'Analytical Thinking', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  { key: 'teamwork',           label: 'Teamwork',            color: 'text-teal-600',   bg: 'bg-teal-100' },
  { key: 'confidence',         label: 'Confidence',          color: 'text-rose-600',   bg: 'bg-rose-100' },
  { key: 'time_management',    label: 'Time Management',     color: 'text-cyan-600',   bg: 'bg-cyan-100' },
];

// Coding languages
export const CODING_LANGUAGES = ['JavaScript', 'Python', 'Java', 'C++'];

// Chart colors
export const CHART_COLORS = ['#6366f1', '#d946ef', '#10b981', '#f59e0b', '#0ea5e9', '#ef4444', '#8b5cf6', '#14b8a6'];
