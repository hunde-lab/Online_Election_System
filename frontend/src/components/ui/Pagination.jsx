import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const Pagination = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}) => {
  if (!totalPages || totalPages <= 1) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E8EEF5] dark:border-slate-800 ${className}`}
    >
      <p className="text-xs text-muted dark:text-slate-400">
        Showing <span className="font-semibold text-ink dark:text-slate-200">{startItem}</span>–
        <span className="font-semibold text-ink dark:text-slate-200">{endItem}</span> of{' '}
        <span className="font-semibold text-ink dark:text-slate-200">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8EEF5] dark:border-slate-700 text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeftIcon className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="px-3 py-1.5 text-xs font-semibold text-ink dark:text-slate-200">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8EEF5] dark:border-slate-700 text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
