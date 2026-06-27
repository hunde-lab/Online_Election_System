import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HomeIcon, ChartBarIcon, UserGroupIcon, LockClosedIcon } from '@heroicons/react/24/outline';

const Layout = ({ children }) => {
  const { voter, admin, voterLogout, adminLogout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (voter) voterLogout();
    if (admin) adminLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <ChartBarIcon className="h-8 w-8 text-primary-600" />
                <span className="font-bold text-xl text-gray-900">
                  Online Election System
                </span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link to="/" className="nav-link">
                <HomeIcon className="h-5 w-5 inline-block mr-1" />
                Home
              </Link>

              <Link to="/results" className="nav-link">
                <ChartBarIcon className="h-5 w-5 inline-block mr-1" />
                Results
              </Link>

              {voter && (
                <Link to="/vote" className="nav-link">
                  <UserGroupIcon className="h-5 w-5 inline-block mr-1" />
                  Vote
                </Link>
              )}

              {admin && (
                <Link to="/admin/dashboard" className="nav-link">
                  <LockClosedIcon className="h-5 w-5 inline-block mr-1" />
                  Admin
                </Link>
              )}

              {voter || admin ? (
                <button onClick={handleLogout} className="btn-secondary">
                  Logout
                </button>
              ) : (
                <Link to="/voter/login" className="btn-primary">
                  Voter Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            © {new Date().getFullYear()} Online Election System. For demonstration purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;