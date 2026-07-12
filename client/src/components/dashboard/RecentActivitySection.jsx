import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  MdHistory, MdAutoAwesome, MdQuiz, MdDescription,
  MdMap, MdChat, MdPerson, MdLogin, MdLogout,
  MdFlag, MdWork, MdWorkspacePremium, MdArrowForward,
} from 'react-icons/md';
import { timeAgo } from '../../utils/helpers';

// Map ActivityLog `type` to icon + colour
const TYPE_META = {
  assessment:   { Icon: MdQuiz,            color: 'text-blue-500',   bg: 'bg-blue-100 dark:bg-blue-900/30' },
  career_report:{ Icon: MdAutoAwesome,     color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  resume:       { Icon: MdDescription,     color: 'text-green-500',  bg: 'bg-green-100 dark:bg-green-900/30' },
  roadmap:      { Icon: MdMap,             color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  chat:         { Icon: MdChat,            color: 'text-pink-500',   bg: 'bg-pink-100 dark:bg-pink-900/30' },
  profile:      { Icon: MdPerson,          color: 'text-indigo-500', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
  login:        { Icon: MdLogin,           color: 'text-teal-500',   bg: 'bg-teal-100 dark:bg-teal-900/30' },
  logout:       { Icon: MdLogout,          color: 'text-gray-400',   bg: 'bg-gray-100 dark:bg-dark-700' },
  goal:         { Icon: MdFlag,            color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  job_saved:    { Icon: MdWork,            color: 'text-blue-400',   bg: 'bg-blue-100 dark:bg-blue-900/30' },
  certification:{ Icon: MdWorkspacePremium,color: 'text-amber-500',  bg: 'bg-amber-100 dark:bg-amber-900/30' },
  learning:     { Icon: MdMap,             color: 'text-green-400',  bg: 'bg-green-100 dark:bg-green-900/30' },
};

const FALLBACK = { Icon: MdHistory, color: 'text-gray-400', bg: 'bg-gray-100 dark:bg-dark-700' };

export const RecentActivitySkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="skeleton h-4 w-32 mb-4" />
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="flex items-start gap-3 mb-3 last:mb-0">
        <div className="skeleton w-8 h-8 rounded-xl shrink-0" />
        <div className="flex-1">
          <div className="skeleton h-3 w-3/4 mb-1.5" />
          <div className="skeleton h-2.5 w-20" />
        </div>
      </div>
    ))}
  </div>
);

const ActivityRow = ({ activity, index }) => {
  const meta = TYPE_META[activity.type] ?? FALLBACK;
  const { Icon, color, bg } = meta;

  return (
    <motion.div
      className="flex items-start gap-3"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
        <Icon className={`text-base ${color}`} />
      </div>
      <div className="flex-1 min-w-0 pb-3 border-b border-gray-100 dark:border-dark-700 last:border-0">
        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-snug">
          {activity.action}
        </p>
        {activity.description && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 truncate">
            {activity.description}
          </p>
        )}
        <p className="text-[11px] text-gray-300 dark:text-gray-600 mt-0.5">
          {timeAgo(activity.createdAt)}
        </p>
      </div>
    </motion.div>
  );
};

const RecentActivitySection = ({ activities = [] }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
        <MdHistory className="text-gray-500 dark:text-gray-400" />
        Recent Activity
      </h3>
      <Link
        to="/profile"
        className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
      >
        All activity <MdArrowForward className="text-sm" />
      </Link>
    </div>

    {activities.length === 0 ? (
      <div className="text-center py-6">
        <MdHistory className="text-4xl text-gray-200 dark:text-dark-600 mx-auto mb-2" />
        <p className="text-sm text-gray-400 dark:text-gray-500">
          No activity yet. Start using the platform!
        </p>
      </div>
    ) : (
      <div className="space-y-0">
        {activities.map((a, i) => (
          <ActivityRow key={a._id ?? i} activity={a} index={i} />
        ))}
      </div>
    )}
  </div>
);

export default RecentActivitySection;
