import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdRocketLaunch, MdArrowBack, MdAutoAwesome, MdCode,
  MdCheckCircle, MdSchedule,
} from 'react-icons/md';

const phaseLabels = {
  3: 'Phase 3 – AI Features',
  4: 'Phase 4 – Career Assessment',
  5: 'Phase 5 – Recommendations',
  6: 'Phase 6 – Resume Analyzer',
  7: 'Phase 7 – Resume Builder',
  8: 'Phase 8 – Interview & Coding',
  9: 'Phase 9 – Admin Dashboard',
};

/**
 * ComingSoon — shown for routes that are planned but not yet built.
 * Receives `title` and `phase` as props from the route definition.
 */
const ComingSoon = ({ title = 'Feature', phase = 3 }) => (
  <motion.div
    className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    {/* Icon */}
    <div className="relative mb-6">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-glow">
        <MdRocketLaunch className="text-5xl text-white" />
      </div>
      <motion.div
        className="absolute -top-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <MdAutoAwesome className="text-white text-sm" />
      </motion.div>
    </div>

    {/* Title */}
    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{title}</h1>
    <p className="text-gray-500 dark:text-gray-400 mb-2 text-lg">Coming Soon</p>

    {/* Phase badge */}
    <div className="flex items-center gap-2 mb-6">
      <span className="badge badge-primary px-3 py-1">
        <MdSchedule className="text-base" />
        {phaseLabels[phase] ?? `Phase ${phase}`}
      </span>
    </div>

    {/* Description */}
    <p className="text-gray-400 dark:text-gray-500 max-w-md mb-8 leading-relaxed">
      This feature is being developed and will be available soon. Complete your
      profile and explore the dashboard while we finish building it.
    </p>

    {/* What's ready */}
    <div className="bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 rounded-2xl p-5 mb-8 max-w-xs w-full text-left shadow-sm">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
        <MdCode /> Already Available
      </p>
      {[
        { to: '/dashboard',  label: 'Student Dashboard' },
        { to: '/profile',    label: 'Profile Builder' },
        { to: '/settings',   label: 'Account Settings' },
      ].map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="flex items-center gap-2 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          <MdCheckCircle className="text-green-500 shrink-0" />
          {item.label}
        </Link>
      ))}
    </div>

    {/* Back button */}
    <Link to="/dashboard" className="btn-primary px-8">
      <MdArrowBack />
      Back to Dashboard
    </Link>
  </motion.div>
);

export default ComingSoon;
