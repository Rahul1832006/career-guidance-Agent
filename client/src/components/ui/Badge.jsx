import clsx from 'clsx';

const variantMap = {
  primary:  'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
  success:  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  warning:  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  danger:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  info:     'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  purple:   'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  gray:     'bg-gray-100 text-gray-700 dark:bg-dark-700 dark:text-gray-300',
  orange:   'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
};

const Badge = ({ children, variant = 'gray', className = '', dot = false }) => (
  <span className={clsx('badge', variantMap[variant], className)}>
    {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

export default Badge;
