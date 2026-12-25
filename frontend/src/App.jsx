import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

// Pages
import HomePage from './pages/HomePage';
import VoterLoginPage from './pages/VoterLoginPage';
import VoterDashboardPage from './pages/VoterDashboardPage';
import VotingPage from './pages/VotingPage';
import VoteSuccessPage from './pages/VoteSuccessPage';
import ResultsPage from './pages/ResultsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

const ProtectedRoute = ({ children, type = 'voter' }) => {
  const { voter, admin, loading } = useAuth();

  // Wait for AuthContext session check before redirecting on page reload
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <LoadingSpinner size="large" />
        <p className="text-sm text-muted dark:text-slate-400">Verifying session…</p>
      </div>
    );
  }

  if (type === 'voter' && !voter) {
    return <Navigate to="/voter/login" replace />;
  }

  if (type === 'admin' && !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/voter/login" element={<VoterLoginPage />} />
              <Route path="/results" element={<ResultsPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute type="voter">
                    <VoterDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/vote"
                element={
                  <ProtectedRoute type="voter">
                    <VotingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/vote/success"
                element={
                  <ProtectedRoute type="voter">
                    <VoteSuccessPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute type="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: '0 10px 25px -5px rgba(16, 42, 67, 0.14)',
              },
            }}
          />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
