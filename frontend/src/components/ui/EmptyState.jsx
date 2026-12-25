import React from 'react';
import { InboxIcon } from '@heroicons/react/24/outline';

const EmptyState = ({
  icon: Icon = InboxIcon,
  title = 'Nothing to show',
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 ${className}`}
    >
      <div className="h-12 w-12 rounded-xl bg-[#F5F7FB] dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-navy-900 dark:text-white mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted dark:text-slate-400 max-w-md mb-5">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
