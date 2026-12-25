import React from 'react';

const variantStyles = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  primary: 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border-brand-200 dark:border-brand-800',
  navy: 'bg-navy-50 text-navy-900 dark:bg-navy-900/60 dark:text-navy-100 border-navy-200 dark:border-navy-700',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warning: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  gold: 'bg-gold-50 text-gold-800 dark:bg-gold-950/60 dark:text-gold-300 border-gold-200 dark:border-gold-800',
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800',
};

const Badge = ({ children, variant = 'neutral', dot = false, className = '' }) => {
  const dotColors = {
    neutral: 'bg-slate-500',
    primary: 'bg-brand-600',
    navy: 'bg-navy-900 dark:bg-navy-200',
    teal: 'bg-teal-600',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    gold: 'bg-gold-500',
    danger: 'bg-red-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${variantStyles[variant] || variantStyles.neutral} ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant] || dotColors.neutral}`} />
      )}
      {children}
    </span>
  );
};

export default Badge;
