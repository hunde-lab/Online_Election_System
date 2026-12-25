import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IdentificationIcon,
  CalendarIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { resultsAPI } from '../services/api';
import { Alert, Badge, Button, Card, Input, Modal } from '../components/ui';

const VoterLoginPage = () => {
  const navigate = useNavigate();
  const { voter, voterLogin, verifyVoterOtp, resendVoterOtp } = useAuth();

  const [formData, setFormData] = useState({ fayda_id: '', date_of_birth: '' });
  const [electionInfo, setElectionInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // OTP Modal state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [voterPreview, setVoterPreview] = useState(null);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (voter) {
      navigate('/dashboard', { replace: true });
    }
  }, [voter, navigate]);

  useEffect(() => {
    resultsAPI
      .getStatus()
      .then((res) => setElectionInfo(res.data.data?.election || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedId = formData.fayda_id.trim();

    if (trimmedId.length < 5) {
      setError('Fayda ID must be at least 5 characters.');
      return;
    }
    if (!formData.date_of_birth) {
      setError('Please enter your date of birth.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await voterLogin({
      fayda_id: trimmedId,
      date_of_birth: formData.date_of_birth,
    });

    if (result.success) {
      setSimulatedOtp(result.data.simulated_otp || '');
      setVoterPreview(result.data.voter_preview || null);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError('');
      setResendCooldown(30);
      setShowOtpModal(true);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
      toast.success('Credentials verified. Enter the 6-digit code to continue.');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handleOtpChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    setOtpError('');

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);
    setOtpError('');
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setOtpError('Please enter all 6 digits of your verification code.');
      return;
    }

    setOtpLoading(true);
    setOtpError('');

    const result = await verifyVoterOtp(code);
    if (result.success) {
      toast.success('Identity verified successfully!');
      setShowOtpModal(false);
      navigate('/dashboard', { replace: true });
    } else {
      setOtpError(result.error);
    }
    setOtpLoading(false);
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    setOtpError('');
    const result = await resendVoterOtp();
    if (result.success) {
      setSimulatedOtp(result.data?.simulated_otp || '');
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(30);
      toast.success(result.message || 'New code issued.');
      otpRefs.current[0]?.focus();
    } else {
      setOtpError(result.error);
    }
    setResendLoading(false);
  };

  const closeOtpModal = () => {
    if (otpLoading) return;
    sessionStorage.removeItem('voterOtpToken');
    setShowOtpModal(false);
    setSimulatedOtp('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Info Panel */}
        <div className="lg:col-span-5 rounded-2xl bg-navy-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="h-12 w-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-6">
              <ShieldCheckIcon className="h-6 w-6 text-gold-400" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Voter Verification Portal
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Sign in with your registered Fayda National ID and date of birth. After credential verification, a one-time 6-digit code completes sign-in.
            </p>

            {electionInfo && (
              <div className="mt-6 rounded-xl bg-white/10 border border-white/15 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">Election Status</span>
                  <Badge
                    variant={electionInfo.effective_open ? 'teal' : 'warning'}
                    dot
                    className="!bg-white/15 !border-white/20 !text-white"
                  >
                    {electionInfo.effective_open ? 'OPEN' : 'CLOSED'}
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-white">{electionInfo.title}</p>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="h-4 w-4 text-teal-400 shrink-0" />
              <span>Must be 18 years or older to be eligible</span>
            </div>
            <div className="flex items-center gap-2">
              <LockClosedIcon className="h-4 w-4 text-teal-400 shrink-0" />
              <span>Two-step OTP verification before issuing voting session</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <Card className="lg:col-span-7 flex flex-col justify-center" padding="p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-navy-900 dark:text-white">
              Sign in as a Voter
            </h2>
            <p className="text-sm text-muted dark:text-slate-400 mt-1">
              Enter the details matching your voter registration record.
            </p>
          </div>

          {error && (
            <Alert variant="error" className="mb-5">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Fayda National ID"
              id="fayda_id"
              name="fayda_id"
              type="text"
              autoComplete="username"
              placeholder="e.g., FAYDA001"
              icon={IdentificationIcon}
              value={formData.fayda_id}
              onChange={handleChange}
              disabled={loading}
              required
            />

            <Input
              label="Date of Birth"
              id="date_of_birth"
              name="date_of_birth"
              type="date"
              icon={CalendarIcon}
              value={formData.date_of_birth}
              onChange={handleChange}
              disabled={loading}
              required
              helperText="Use the exact date listed on your registration record."
            />

            <Button type="submit" fullWidth size="lg" loading={loading}>
              Continue to Verification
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
              className="font-medium hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
            >
              Public Results →
            </Link>
          </div>
        </Card>
      </div>

      {/* Real 2-Step OTP Verification Modal */}
      <Modal
        open={showOtpModal}
        onClose={closeOtpModal}
        title="Verify Your Identity"
        description={
          voterPreview
            ? `Enter the 6-digit verification code for ${voterPreview.name} (${voterPreview.fayda_id}).`
            : 'Enter the 6-digit verification code issued for this session.'
        }
        size="sm"
        hideCloseButton={otpLoading}
      >
        {simulatedOtp && (
          <Alert variant="warning" title="Development Demo Code" className="mb-5">
            <div className="flex items-center justify-between gap-3">
              <span>Use this code to complete verification:</span>
              <span className="font-mono text-base font-extrabold tracking-widest text-amber-950 dark:text-amber-200 bg-white/70 dark:bg-amber-900/40 px-2.5 py-0.5 rounded-md">
                {simulatedOtp}
              </span>
            </div>
          </Alert>
        )}

        {otpError && (
          <Alert variant="error" className="mb-4">
            {otpError}
          </Alert>
        )}

        <form onSubmit={handleOtpSubmit} className="space-y-5">
          <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  otpRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                disabled={otpLoading}
                aria-label={`Verification digit ${index + 1}`}
                className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-navy-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600 transition-all tabular-nums"
              />
            ))}
          </div>

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={otpLoading}
            disabled={otpDigits.join('').length !== 6}
          >
            Verify &amp; Enter Portal
          </Button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || resendLoading || otpLoading}
              className="font-semibold text-brand-600 dark:text-brand-400 hover:underline disabled:text-slate-400 disabled:no-underline"
            >
              {resendLoading
                ? 'Sending…'
                : resendCooldown > 0
                  ? `Resend code in ${resendCooldown}s`
                  : 'Resend code'}
            </button>
            <button
              type="button"
              onClick={closeOtpModal}
              disabled={otpLoading}
              className="text-muted dark:text-slate-400 hover:text-ink dark:hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VoterLoginPage;
