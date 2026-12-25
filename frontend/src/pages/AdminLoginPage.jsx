import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EnvelopeIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  ArrowLeftIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Card, Input } from '../components/ui';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { admin, adminLogin } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await adminLogin({
      email: formData.email.trim(),
      password: formData.password,
    });

    if (result.success) {
      toast.success('Signed in to Admin Console');
      navigate('/admin/dashboard', { replace: true });
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-navy-900 dark:bg-brand-600 text-white flex items-center justify-center shadow-card">
            <ShieldCheckIcon className="h-8 w-8 text-gold-400" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            Admin Console
          </h1>
          <p className="text-sm text-muted dark:text-slate-400">
            Authorized election administration sign-in
          </p>
        </div>

        <Card padding="p-6 sm:p-8">
          {error && (
            <Alert variant="error" className="mb-5">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Administrator Email"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@organization.com"
              icon={EnvelopeIcon}
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              required
            />

            <Input
              label="Password"
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              icon={LockClosedIcon}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
            />

            <Button type="submit" variant="navy" fullWidth size="lg" loading={loading}>
              Sign In to Console
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E8EEF5] dark:border-slate-800 flex items-center justify-between text-xs text-muted dark:text-slate-400">
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-medium hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <Link
              to="/results"
              className="inline-flex items-center gap-1 font-medium hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              <ChartBarIcon className="h-3.5 w-3.5" />
              Public Results
            </Link>
          </div>
        </Card>

        <p className="text-center text-xs text-muted dark:text-slate-500">
          All administrative operations are verified server-side with role-based JWT authorization.
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
