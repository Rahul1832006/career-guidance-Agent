import clsx from 'clsx';

const sizes = { xs: 'w-4 h-4 border-2', sm: 'w-6 h-6 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-4', xl: 'w-16 h-16 border-4' };

export const Spinner = ({ size = 'md', className = '' }) => (
  <div className={clsx('border-primary-200 border-t-primary-600 rounded-full animate-spin', sizes[size], className)} />
);

const LoadingSpinner = ({ fullPage = false, text = 'Loading...', size = 'lg' }) => {
  if (fullPage) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 dark:bg-dark-950">
        <Spinner size={size} />
        {text && <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{text}</p>}
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <Spinner size={size} />
      {text && <p className="text-gray-500 dark:text-gray-400 text-sm">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
