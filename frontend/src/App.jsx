
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// Pages

import TestLogin from '../TestLogin';
import HomePage from './pages/HomePage';
import VoterLoginPage from './pages/VoterLoginPage';
import VotingPage from './pages/VotingPage';
import ResultsPage from './pages/ResultsPage';
import VoteSuccessPage from './pages/VoteSuccessPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
// Protected Route Component
const ProtectedRoute = ({ children, type = 'voter' }) => {
  const { voter, admin } = useAuth();
  
  console.log('ProtectedRoute - voter:', voter);
  console.log('ProtectedRoute - type:', type);
  
  if (type === 'voter' && !voter) {
    console.log('No voter, redirecting to login');
    return <Navigate to="/voter/login" replace />;
  }
  
  if (type === 'admin' && !admin) {
    console.log('No admin, redirecting to admin login');
    return <Navigate to="/admin/login" replace />;
  }
  
  console.log('Access granted to protected route');
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/voter/login" element={<VoterLoginPage />} />
            <Route 
              path="/vote" 
              element={
                <ProtectedRoute type="voter">
                  <VotingPage />
                </ProtectedRoute>
              } 
            />
            <Route path="/results" element={<ResultsPage />} />
            
            {/* <Route path="/test" element={<TestLogin />} /> */}

            <Route path="/vote/success" element={
              <ProtectedRoute type="voter">
                <VoteSuccessPage />
              </ProtectedRoute>
            } />

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute type="admin">
                  <AdminDashboardPage />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <Toaster position="top-right" />
      </AuthProvider>
    </Router>
  );
}

export default App;