import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  ChartBarIcon,
  Squares2X2Icon,
  CheckBadgeIcon,
  ShieldCheckIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ui/ThemeToggle';

export const BrandLogo = ({ darkText = true }) => (
  <span className="inline-flex items-center gap-2.5 select-none">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 dark:bg-brand-600 text-white shadow-sm shrink-0">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          d="M5 10.5L9.5 15L19 6"
          stroke="#D6A84F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="3.5"
          y="16.5"
          width="17"
          height="4"
          rx="1.5"
          fill="currentColor"
          opacity="0.9"
        />
      </svg>
    </span>
    <span className="flex flex-col leading-none">
      <span
        className={`text-base font-extrabold tracking-tight ${
          darkText ? 'text-navy-900 dark:text-white' : 'text-white'
        }`}
      >
        Civic<span className="text-brand-600 dark:text-brand-400">Vote</span>
      </span>
      <span
        className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${
          darkText ? 'text-muted dark:text-slate-400' : 'text-slate-300'
        }`}
      >
        Election Portal
      </span>
    </span>
  </span>
);

const Navbar = () => {
  const { voter, admin, voterLogout, adminLogout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'nav-link-active' : ''}`;

  const closeMobile = () => setMobileOpen(false);

  const handleVoterLogout = () => {
    voterLogout();
    closeMobile();
    navigate('/');
  };

  const handleAdminLogout = () => {
    adminLogout();
    closeMobile();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E8EEF5] dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" onClick={closeMobile} className="shrink-0">
            <BrandLogo />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
            <NavLink to="/" end className={linkClass}>
              <HomeIcon className="h-4 w-4" />
              Home
            </NavLink>
            <NavLink to="/results" className={linkClass}>
              <ChartBarIcon className="h-4 w-4" />
              Results
            </NavLink>
            {voter && (
              <>
                <NavLink to="/dashboard" className={linkClass}>
                  <Squares2X2Icon className="h-4 w-4" />
                  Dashboard
                </NavLink>
                {!voter.has_voted && (
                  <NavLink to="/vote" className={linkClass}>
                    <CheckBadgeIcon className="h-4 w-4" />
                    Cast Vote
                  </NavLink>
                )}
              </>
            )}
            {admin && (
              <NavLink to="/admin/dashboard" className={linkClass}>
                <ShieldCheckIcon className="h-4 w-4" />
                Admin Console
              </NavLink>
            )}
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <ThemeToggle />

            {!admin && (
              <Link
                to="/admin/login"
                className="text-xs font-semibold text-muted dark:text-slate-400 hover:text-navy-900 dark:hover:text-white px-2.5 py-2 rounded-lg transition-colors"
              >
                Admin
              </Link>
            )}

            {voter ? (
              <button
                type="button"
                onClick={handleVoterLogout}
                className="btn-secondary !py-2 !px-3.5 !text-xs"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                Sign Out
              </button>
            ) : admin ? (
              <button
                type="button"
                onClick={handleAdminLogout}
                className="btn-secondary !py-2 !px-3.5 !text-xs"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                Sign Out
              </button>
            ) : (
              <Link to="/voter/login" className="btn-primary !py-2 !px-4 !text-xs">
                Voter Login
              </Link>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[#E8EEF5] dark:border-slate-700 text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800"
            >
              {mobileOpen ? (
                <XMarkIcon className="h-5 w-5" />
              ) : (
                <Bars3Icon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E8EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            <NavLink to="/" end onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
              <HomeIcon className="h-4 w-4" />
              Home
            </NavLink>
            <NavLink to="/results" onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
              <ChartBarIcon className="h-4 w-4" />
              Election Results
            </NavLink>
            {voter && (
              <>
                <NavLink to="/dashboard" onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
                  <Squares2X2Icon className="h-4 w-4" />
                  Voter Dashboard
                </NavLink>
                {!voter.has_voted && (
                  <NavLink to="/vote" onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
                    <CheckBadgeIcon className="h-4 w-4" />
                    Cast Vote
                  </NavLink>
                )}
              </>
            )}
            {admin ? (
              <NavLink to="/admin/dashboard" onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
                <ShieldCheckIcon className="h-4 w-4" />
                Admin Console
              </NavLink>
            ) : (
              <NavLink to="/admin/login" onClick={closeMobile} className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300' : 'text-ink dark:text-slate-200 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'}`}>
                <ShieldCheckIcon className="h-4 w-4" />
                Admin Portal
              </NavLink>
            )}

            <div className="pt-2 mt-2 border-t border-[#E8EEF5] dark:border-slate-800">
              {voter ? (
                <button
                  type="button"
                  onClick={handleVoterLogout}
                  className="w-full btn-secondary"
                >
                  Sign Out ({voter.name || voter.full_name})
                </button>
              ) : admin ? (
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="w-full btn-secondary"
                >
                  Sign Out ({admin.username})
                </button>
              ) : (
                <Link
                  to="/voter/login"
                  onClick={closeMobile}
                  className="w-full btn-primary"
                >
                  Voter Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
