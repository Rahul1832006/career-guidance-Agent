import clsx from 'clsx';

const Select = ({ label, error, options = [], className = '', placeholder = 'Select...', ...props }) => (
  <div className={clsx('flex flex-col gap-1', className)}>
    {label && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <select
      className={clsx('input', error && 'input-error')}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value ?? opt} value={opt.value ?? opt}>
          {opt.label ?? opt}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

export default Select;
