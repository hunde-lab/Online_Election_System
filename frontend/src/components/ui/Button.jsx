import React from 'react';
import LoadingSpinner from '../LoadingSpinner';

const variants = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 border border-transparent shadow-sm',
  navy:
    'bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950 border border-transparent shadow-sm dark:bg-brand-600 dark:hover:bg-brand-700',
  secondary:
    'bg-white dark:bg-slate-900 text-ink dark:text-slate-100 border border-[#E8EEF5] dark:border-slate-700 hover:bg-[#F5F7FB] dark:hover:bg-slate-800',
  teal:
    'bg-teal-600 text-white hover:bg-teal-700 border border-transparent shadow-sm',
  danger:
    'bg-red-600 text-white hover:bg-red-700 border border-transparent shadow-sm',
  ghost:
    'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-[#E8EEF5]/70 dark:hover:bg-slate-800 border border-transparent',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl gap-2',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className = '',
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/50 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <LoadingSpinner
          size="small"
          color={variant === 'secondary' || variant === 'ghost' ? 'primary' : 'white'}
        />
      ) : (
        <>
          {LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" />}
          {children}
          {RightIcon && <RightIcon className="h-4 w-4 shrink-0" />}
        </>
      )}
    </button>
  );
};

export default Button;
