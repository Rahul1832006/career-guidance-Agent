import { motion } from 'framer-motion';
import clsx from 'clsx';

const PageHeader = ({ title, subtitle, icon: Icon, actions, gradient = false, children }) => (
  <motion.div
    className={clsx(
      'rounded-2xl p-6 mb-6',
      gradient
        ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white'
        : 'bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 shadow-sm'
    )}
    initial={{ opacity: 0, y: -12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className={clsx(
            'w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0',
            gradient ? 'bg-white/20' : 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
          )}>
            <Icon />
          </div>
        )}
        <div>
          <h1 className={clsx('text-2xl font-bold', gradient ? 'text-white' : 'text-gray-900 dark:text-white')}>
            {title}
          </h1>
          {subtitle && (
            <p className={clsx('mt-0.5 text-sm', gradient ? 'text-white/80' : 'text-gray-500 dark:text-gray-400')}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {(actions || children) && (
        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {children}
        </div>
      )}
    </div>
  </motion.div>
);

export default PageHeader;
