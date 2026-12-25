import React from 'react';

const Select = ({
  label,
  id,
  name,
  error,
  helperText,
  options = [],
  className = '',
  children,
  ...props
}) => {
  const selectId = id || name;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-ink dark:text-slate-200 mb-1.5"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        className={`w-full rounded-lg border bg-white dark:bg-slate-900 text-ink dark:text-slate-100 text-sm px-3.5 py-2.5 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
            : 'border-slate-300 dark:border-slate-700 focus:border-brand-600 focus:ring-brand-600/20'
        } ${className}`}
        {...props}
      >
        {children
          ? children
          : options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
      </select>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-muted dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
};

export default Select;
