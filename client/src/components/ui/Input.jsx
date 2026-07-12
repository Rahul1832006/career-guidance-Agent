import clsx from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, helper, leftIcon: Left, rightIcon: Right, className = '', wrapperClass = '', ...props }, ref) => (
  <div className={clsx('flex flex-col gap-1', wrapperClass)}>
    {label && (
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
    )}
    <div className="relative">
      {Left && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none">{Left}</span>}
      <input
        ref={ref}
        className={clsx('input', Left && 'pl-10', Right && 'pr-10', error && 'input-error', className)}
        {...props}
      />
      {Right && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">{Right}</span>}
    </div>
    {error  && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    {helper && !error && <p className="text-xs text-gray-400 mt-0.5">{helper}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
