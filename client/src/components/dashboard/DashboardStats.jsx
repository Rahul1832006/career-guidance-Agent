import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  MdQuiz, MdAutoAwesome, MdMap, MdBookmark,
  MdFlag, MdCheckCircle,
} from 'react-icons/md';

const STAT_CONFIG = [
  {
    key: 'completedAssessments',
    label: 'Assessments',
    icon: MdQuiz,
    color: 'blue',
    to: '/assessment',
  },
  {
    key: 'careerReports',
    label: 'Career Reports',
    icon: MdAutoAwesome,
    color: 'purple',
    to: '/career-guidance',
  },
  {
    key: 'activeRoadmaps',
    label: 'Active Roadmaps',
    icon: MdMap,
    color: 'green',
    to: '/roadmap',
  },
  {
    key: 'savedCareers',
    label: 'Saved Careers',
    icon: MdBookmark,
    color: 'orange',
    to: '/career-guidance',
  },
  {
    key: 'goals',
    label: 'Total Goals',
    icon: MdFlag,
    color: 'pink',
    to: '/profile',
  },
  {
    key: 'completedGoals',
    label: 'Goals Done',
    icon: MdCheckCircle,
    color: 'teal',
    to: '/profile',
  },
];

const colorMap = {
  blue:   { bg: 'bg-blue-100 dark:bg-blue-900/30',     icon: 'text-blue-600 dark:text-blue-400',     val: 'text-blue-700 dark:text-blue-300' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/30', icon: 'text-purple-600 dark:text-purple-400', val: 'text-purple-700 dark:text-purple-300' },
  green:  { bg: 'bg-green-100 dark:bg-green-900/30',   icon: 'text-green-600 dark:text-green-400',   val: 'text-green-700 dark:text-green-300' },
  orange: { bg: 'bg-orange-100 dark:bg-orange-900/30', icon: 'text-orange-600 dark:text-orange-400', val: 'text-orange-700 dark:text-orange-300' },
  pink:   { bg: 'bg-pink-100 dark:bg-pink-900/30',     icon: 'text-pink-600 dark:text-pink-400',     val: 'text-pink-700 dark:text-pink-300' },
  teal:   { bg: 'bg-teal-100 dark:bg-teal-900/30',     icon: 'text-teal-600 dark:text-teal-400',     val: 'text-teal-700 dark:text-teal-300' },
};

const StatCard = ({ config, value, index }) => {
  const c = colorMap[config.color];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <Link
        to={config.to}
        className="card p-4 sm:p-5 flex items-start justify-between hover:shadow-card-lg hover:-translate-y-0.5 transition-all duration-200 block"
      >
        <div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">{config.label}</p>
          <p className={`text-2xl sm:text-3xl font-bold mt-1 ${c.val}`}>{value ?? 0}</p>
        </div>
        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-lg sm:text-xl shrink-0 ${c.bg} ${c.icon}`}>
          <Icon />
        </div>
      </Link>
    </motion.div>
  );
};

const DashboardStats = ({ stats }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
    {STAT_CONFIG.map((cfg, i) => (
      <StatCard key={cfg.key} config={cfg} value={stats?.[cfg.key]} index={i} />
    ))}
  </div>
);

export const DashboardStatsSkeleton = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="card p-5 animate-pulse">
        <div className="skeleton h-3 w-20 mb-3" />
        <div className="skeleton h-8 w-12" />
      </div>
    ))}
  </div>
);

export default DashboardStats;
