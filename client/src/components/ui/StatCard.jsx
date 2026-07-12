import { motion } from 'framer-motion';
import clsx from 'clsx';

const StatCard = ({ label, value, icon: Icon, color = 'indigo', change, suffix = '', index = 0 }) => {
  const colorMap = {
    indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/30',   text: 'text-indigo-600 dark:text-indigo-400', value: 'text-indigo-700 dark:text-indigo-300' },
    green:  { bg: 'bg-green-100 dark:bg-green-900/30',     text: 'text-green-600 dark:text-green-400',   value: 'text-green-700 dark:text-green-300' },
    purple: { bg: 'bg-purple-100 dark:bg-purple-900/30',   text: 'text-purple-600 dark:text-purple-400', value: 'text-purple-700 dark:text-purple-300' },
    blue:   { bg: 'bg-blue-100 dark:bg-blue-900/30',       text: 'text-blue-600 dark:text-blue-400',     value: 'text-blue-700 dark:text-blue-300' },
    orange: { bg: 'bg-orange-100 dark:bg-orange-900/30',   text: 'text-orange-600 dark:text-orange-400', value: 'text-orange-700 dark:text-orange-300' },
    red:    { bg: 'bg-red-100 dark:bg-red-900/30',         text: 'text-red-600 dark:text-red-400',       value: 'text-red-700 dark:text-red-300' },
    pink:   { bg: 'bg-pink-100 dark:bg-pink-900/30',       text: 'text-pink-600 dark:text-pink-400',     value: 'text-pink-700 dark:text-pink-300' },
    teal:   { bg: 'bg-teal-100 dark:bg-teal-900/30',       text: 'text-teal-600 dark:text-teal-400',     value: 'text-teal-700 dark:text-teal-300' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <motion.div
      className="card p-5 hover:shadow-card-lg transition-shadow duration-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.3 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
          <p className={clsx('text-3xl font-bold mt-1', c.value)}>
            {value}<span className="text-lg">{suffix}</span>
          </p>
          {change !== undefined && (
            <p className={clsx('text-xs mt-1 font-medium', change >= 0 ? 'text-green-600' : 'text-red-500')}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this month
            </p>
          )}
        </div>
        {Icon && (
          <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0', c.bg, c.text)}>
            <Icon />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
