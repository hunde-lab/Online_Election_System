import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './Navbar';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-[#E8EEF5] dark:border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm text-muted dark:text-slate-400 max-w-xs leading-relaxed">
              A modern online election simulation designed for transparent civic workflows, role-based access control, and real-time tally visualization.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy-900 dark:text-slate-200 mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-muted dark:text-slate-400">
              <li>
                <Link to="/" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/results" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Election Results
                </Link>
              </li>
              <li>
                <Link to="/voter/login" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Voter Portal
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-navy-900 dark:text-slate-200 mb-3">
              Transparency Notice
            </h4>
            <p className="text-xs text-muted dark:text-slate-400 leading-relaxed">
              Educational and portfolio simulation project. It is not government-certified and is not intended for official public elections without independent security, privacy, and legal audits.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E8EEF5] dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted dark:text-slate-500">
          <p>© {new Date().getFullYear()} CivicVote Online Election System. Demonstration software.</p>
          <p>Built with React, Express.js &amp; MySQL</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
