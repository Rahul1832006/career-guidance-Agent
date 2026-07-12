import { motion } from 'framer-motion';
import clsx from 'clsx';
import { getProgressColor } from '../../utils/helpers';

const ProgressBar = ({ value = 0, max = 100, label, showPercent = true, color, size = 'md', className = '' }) => {
  const pct   = Math.min(Math.round((value / max) * 100), 100);
  const grad  = color || getProgressColor(pct);
  const sizes = { sm: 'h-1.5', md: 'h-2', lg: 'h-3', xl: 'h-4' };

  return (
    <div className={clsx('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">{label}</span>}
          {showPercent && <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{pct}%</span>}
        </div>
      )}
      <div className={clsx('progress-bar', sizes[size])}>
        <motion.div
          className={clsx('progress-fill bg-gradient-to-r', grad)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
