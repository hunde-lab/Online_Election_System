import React from 'react';

export const Skeleton = ({ className = 'h-4 w-full rounded' }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

export const CardSkeleton = ({ lines = 3 }) => (
  <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#E8EEF5] dark:border-slate-800 p-6 space-y-3">
    <Skeleton className="h-5 w-1/3 rounded-md" />
    {Array.from({ length: lines }).map((_, idx) => (
      <Skeleton
        key={idx}
        className={`h-3.5 rounded-md ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
      />
    ))}
  </div>
);

export const StatSkeleton = () => (
  <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#E8EEF5] dark:border-slate-800 p-5 space-y-2.5">
    <Skeleton className="h-3.5 w-24 rounded-md" />
    <Skeleton className="h-8 w-20 rounded-md" />
    <Skeleton className="h-3 w-32 rounded-md" />
  </div>
);

export default Skeleton;
