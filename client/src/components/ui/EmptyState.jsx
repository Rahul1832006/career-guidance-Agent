import { motion } from 'framer-motion';
import clsx from 'clsx';

const EmptyState = ({ icon: Icon, title, description, action, className = '' }) => (
  <motion.div
    className={clsx('flex flex-col items-center justify-center py-16 text-center px-4', className)}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
  >
    {Icon && (
      <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center text-4xl text-gray-300 dark:text-gray-600 mb-4">
        <Icon />
      </div>
    )}
    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">{title}</h3>
    {description && <p className="text-gray-400 dark:text-gray-500 text-sm max-w-xs">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </motion.div>
);

export default EmptyState;
