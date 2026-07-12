import { Link } from 'react-router-dom';
import { MdMap, MdArrowForward, MdCheckCircle, MdRadioButtonUnchecked, MdAdd } from 'react-icons/md';
import { motion } from 'framer-motion';
import ProgressBar from '../ui/ProgressBar';
import { truncate } from '../../utils/helpers';

export const LearningProgressSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="skeleton h-4 w-36 mb-4" />
    <div className="skeleton h-2 w-full rounded-full mb-2" />
    <div className="skeleton h-3 w-24 mb-4" />
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex items-center gap-2 mb-2">
        <div className="skeleton w-4 h-4 rounded-full shrink-0" />
        <div className="skeleton h-3 flex-1" />
      </div>
    ))}
  </div>
);

const DURATION_LABELS = {
  '30days':  '30-Day Plan',
  '60days':  '60-Day Plan',
  '90days':  '90-Day Plan',
  '180days': '6-Month Plan',
  '1year':   '1-Year Plan',
};

const LearningProgressSection = ({ roadmap }) => {
  if (!roadmap) {
    return (
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
            <MdMap className="text-green-500" />
            Learning Progress
          </h3>
        </div>
        <div className="text-center py-5">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
            <MdMap className="text-2xl text-green-600 dark:text-green-400" />
          </div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
            No active roadmap
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
            Create a personalized learning plan to track your progress here.
          </p>
          <Link to="/roadmap" className="btn-primary btn-sm w-full justify-center">
            <MdAdd /> Create Roadmap
          </Link>
        </div>
      </div>
    );
  }

  const tasks      = roadmap.tasks ?? [];
  const completed  = tasks.filter((t) => t.isCompleted).length;
  const total      = tasks.length;
  const progress   = roadmap.progress ?? (total > 0 ? Math.round((completed / total) * 100) : 0);
  const remaining  = tasks.filter((t) => !t.isCompleted).slice(0, 4);
  const label      = DURATION_LABELS[roadmap.duration] ?? 'Learning Plan';

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
          <MdMap className="text-green-500" />
          Learning Progress
        </h3>
        <Link
          to="/roadmap"
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
        >
          View plan <MdArrowForward className="text-sm" />
        </Link>
      </div>

      {/* Roadmap title + label */}
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-0.5 truncate">
        {truncate(roadmap.title, 40)}
      </p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">{label}</p>

      {/* Progress bar */}
      <ProgressBar
        value={progress}
        label={`${completed}/${total} tasks done`}
        size="md"
        showPercent
        className="mb-4"
      />

      {/* Next tasks */}
      {remaining.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">
            Up next
          </p>
          <div className="space-y-2">
            {remaining.map((task, i) => (
              <motion.div
                key={task._id ?? i}
                className="flex items-start gap-2"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <MdRadioButtonUnchecked className="text-gray-300 dark:text-dark-600 mt-0.5 shrink-0 text-base" />
                <span className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                  {truncate(task.title, 55)}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {progress === 100 && (
        <div className="flex items-center gap-2 mt-3 p-2.5 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <MdCheckCircle className="text-green-500 text-lg shrink-0" />
          <p className="text-xs font-medium text-green-700 dark:text-green-400">
            Roadmap complete! Start a new one.
          </p>
        </div>
      )}
    </div>
  );
};

export default LearningProgressSection;
