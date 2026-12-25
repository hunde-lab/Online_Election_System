import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui';

const NotFoundPage = () => {
  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md space-y-4">
        <p className="text-6xl font-extrabold text-navy-900/15 dark:text-white/15 select-none">
          404
        </p>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
          Page not found
        </h1>
        <p className="text-sm text-muted dark:text-slate-400">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="primary">Back to Home</Button>
          </Link>
          <Link to="/results">
            <Button variant="secondary">View Results</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
