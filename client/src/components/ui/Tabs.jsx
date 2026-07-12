import { motion } from 'framer-motion';
import clsx from 'clsx';

const Tabs = ({ tabs, active, onChange, className = '' }) => (
  <div className={clsx('flex gap-1 bg-gray-100 dark:bg-dark-800 rounded-xl p-1 overflow-x-auto scrollbar-hide', className)}>
    {tabs.map((tab) => (
      <button
        key={tab.value}
        onClick={() => onChange(tab.value)}
        className={clsx(
          'relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 shrink-0',
          active === tab.value
            ? 'text-primary-700 dark:text-primary-300'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
        )}
      >
        {active === tab.value && (
          <motion.span
            className="absolute inset-0 bg-white dark:bg-dark-700 rounded-lg shadow-sm"
            layoutId="tab-pill"
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
          />
        )}
        <span className="relative z-10 flex items-center gap-2">
          {tab.icon && <span className="text-base">{tab.icon}</span>}
          {tab.label}
          {tab.count !== undefined && (
            <span className={clsx(
              'text-xs font-semibold px-1.5 py-0.5 rounded-full',
              active === tab.value
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                : 'bg-gray-200 text-gray-500 dark:bg-dark-600 dark:text-gray-400'
            )}>
              {tab.count}
            </span>
          )}
        </span>
      </button>
    ))}
  </div>
);

export default Tabs;
