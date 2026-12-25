import React from 'react';
import {
  InformationCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

const styles = {
  info: {
    wrap: 'bg-brand-50 border-brand-200 text-navy-900 dark:bg-brand-950/40 dark:border-brand-800/70 dark:text-brand-100',
    icon: InformationCircleIcon,
    iconColor: 'text-brand-600 dark:text-brand-400',
  },
  success: {
    wrap: 'bg-teal-50 border-teal-200 text-teal-900 dark:bg-teal-950/40 dark:border-teal-800/70 dark:text-teal-100',
    icon: CheckCircleIcon,
    iconColor: 'text-teal-600 dark:text-teal-400',
  },
  warning: {
    wrap: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/70 dark:text-amber-100',
    icon: ExclamationTriangleIcon,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  error: {
    wrap: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-800/70 dark:text-red-100',
    icon: XCircleIcon,
    iconColor: 'text-red-600 dark:text-red-400',
  },
};

const Alert = ({ variant = 'info', title, children, className = '' }) => {
  const cfg = styles[variant] || styles.info;
  const Icon = cfg.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${cfg.wrap} ${className}`}
    >
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="opacity-90">{children}</div>
      </div>
    </div>
  );
};

export default Alert;
