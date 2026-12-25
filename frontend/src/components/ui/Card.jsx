import React from 'react';

const Card = ({
  children,
  className = '',
  padding = 'p-6',
  hover = false,
  ...props
}) => {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-xl border border-[#E8EEF5] dark:border-slate-800 shadow-card ${
        hover ? 'hover:shadow-card-hover hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
