import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheckIcon,
  IdentificationIcon,
  CheckCircleIcon,
  ChartBarIcon,
  LockClosedIcon,
  ClockIcon,
  ArrowRightIcon,
  ScaleIcon,
  EyeIcon,
  DocumentCheckIcon,
} from '@heroicons/react/24/outline';
import { resultsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Card, CountdownTimer } from '../components/ui';

const HomePage = () => {
  const { voter, admin } = useAuth();
  const [statusData, setStatusData] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    let active = true;
    resultsAPI
      .getStatus()
      .then((res) => {
        if (active) setStatusData(res.data.data);
      })
      .catch(() => {
        if (active) setStatusData(null);
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const election = statusData?.election;
  const isOpen = election?.effective_open;
  const countdownTarget =
    election?.schedule_state === 'upcoming'
      ? election?.start_at
      : election?.status === 'OPEN'
        ? election?.end_at
        : null;
  const countdownLabel =
    election?.schedule_state === 'upcoming' ? 'Voting opens in' : 'Voting closes in';

  const steps = [
    {
      num: '01',
      title: 'Verify Your Identity',
      description:
        'Sign in with your registered Fayda ID and date of birth, then complete the 6-digit one-time verification code step.',
      icon: IdentificationIcon,
    },
    {
      num: '02',
      title: 'Review & Cast One Ballot',
      description:
        'Browse registered parties and leaders, select your choice, review your selection, and confirm submission.',
      icon: CheckCircleIcon,
    },
    {
      num: '03',
      title: 'Receive Confirmation & Track Results',
      description:
        'Get a participation receipt reference hash and monitor database-backed turnout and results on the public dashboard.',
      icon: ChartBarIcon,
    },
  ];

  const pillars = [
    {
      title: 'One Person, One Vote',
      description:
        'Enforced server-side inside atomic database transactions with row locking and unique voter constraints.',
      icon: ScaleIcon,
    },
    {
      title: 'Role-Based Access Control',
      description:
        'Strict separation between voter verification tokens, voter sessions, and authenticated administrator endpoints.',
      icon: LockClosedIcon,
    },
    {
      title: 'Transparent Tallying',
      description:
        'Public charts pull directly from MySQL aggregations, clearly distinguishing preliminary from final results.',
      icon: EyeIcon,
    },
    {
      title: 'Participation Receipts',
      description:
        'Every submitted ballot generates a random SHA-256 confirmation hash without encoding your selected party.',
      icon: DocumentCheckIcon,
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative bg-navy-900 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                {loadingStatus ? (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-200">
                    Checking election status…
                  </span>
                ) : election ? (
                  <Badge
                    variant={isOpen ? 'teal' : 'warning'}
                    dot
                    className="!bg-white/10 !border-white/20 !text-white"
                  >
                    {isOpen
                      ? 'Election Open — Voting Active'
                      : election.status === 'CLOSED'
                        ? 'Election Currently Closed'
                        : 'Scheduled Window Inactive'}
                  </Badge>
                ) : null}
                <span className="text-xs font-medium text-slate-300">
                  Educational Civic-Tech Simulation
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                {election?.title || 'Modern Digital Voting Built for Trust & Clarity'}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {election?.description ||
                  'CivicVote is a transparent online election simulation featuring two-step voter verification, atomic single-ballot submission, and real-time database-driven results.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {voter ? (
                  <Link
                    to={voter.has_voted ? '/dashboard' : '/vote'}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm sm:text-base shadow-sm transition-colors"
                  >
                    {voter.has_voted ? 'Open Voter Dashboard' : 'Proceed to Ballot'}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    to="/voter/login"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm sm:text-base shadow-sm transition-colors"
                  >
                    Sign In to Vote
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                )}

                <Link
                  to="/results"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm sm:text-base transition-colors"
                >
                  <ChartBarIcon className="h-5 w-5" />
                  View Election Results
                </Link>
              </div>

              {admin && (
                <div className="pt-1">
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-300 hover:text-gold-200 transition-colors"
                  >
                    <ShieldCheckIcon className="h-4 w-4" />
                    Return to Admin Console →
                  </Link>
                </div>
              )}
            </div>

            {/* Live Election Summary Card */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-slate-900 text-ink dark:text-slate-100 rounded-2xl border border-white/20 dark:border-slate-700 p-6 sm:p-7 shadow-modal space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                      Live Platform Snapshot
                    </p>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white mt-0.5">
                      Election Overview
                    </h2>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                    <ClockIcon className="h-5 w-5" />
                  </div>
                </div>

                {statusData ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-3.5">
                        <p className="text-xs font-medium text-muted dark:text-slate-400">
                          Registered Voters
                        </p>
                        <p className="text-2xl font-bold text-navy-900 dark:text-white mt-1 tabular-nums">
                          {statusData.total_voters}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-3.5">
                        <p className="text-xs font-medium text-muted dark:text-slate-400">
                          Contesting Parties
                        </p>
                        <p className="text-2xl font-bold text-navy-900 dark:text-white mt-1 tabular-nums">
                          {statusData.total_parties}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-3.5">
                        <p className="text-xs font-medium text-muted dark:text-slate-400">
                          Ballots Cast
                        </p>
                        <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1 tabular-nums">
                          {statusData.total_votes}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-3.5">
                        <p className="text-xs font-medium text-muted dark:text-slate-400">
                          Turnout
                        </p>
                        <p className="text-2xl font-bold text-brand-600 dark:text-brand-400 mt-1 tabular-nums">
                          {statusData.turnout}%
                        </p>
                      </div>
                    </div>

                    {countdownTarget && (
                      <div className="pt-1">
                        <CountdownTimer targetDate={countdownTarget} label={countdownLabel} />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-muted dark:text-slate-400 pt-2 border-t border-[#E8EEF5] dark:border-slate-800">
                      <span>
                        Results status:{' '}
                        <strong className="text-ink dark:text-slate-200">
                          {election?.result_type === 'HIDDEN'
                            ? 'Withheld until closed'
                            : election?.result_type === 'PRELIMINARY'
                              ? 'Preliminary (Live)'
                              : 'Final'}
                        </strong>
                      </span>
                      <Link
                        to="/results"
                        className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Details →
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-5 text-center space-y-2">
                    <p className="text-sm font-medium text-navy-900 dark:text-white">
                      {loadingStatus ? 'Loading live statistics…' : 'Live statistics unavailable'}
                    </p>
                    <p className="text-xs text-muted dark:text-slate-400">
                      {loadingStatus
                        ? 'Connecting to the election API.'
                        : 'Start the backend server and MySQL database to view real-time counts.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Voting Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">
            Simple &amp; Structured Process
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            How the voting process works
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted dark:text-slate-400">
            Designed so first-time voters can verify eligibility, review choices carefully, and submit a single ballot in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <Card key={step.num} hover className="flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <div className="h-11 w-11 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="text-2xl font-extrabold text-[#E8EEF5] dark:text-slate-800 select-none">
                  {step.num}
                </span>
              </div>
              <h3 className="text-lg font-bold text-navy-900 dark:text-white mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-muted dark:text-slate-400 leading-relaxed">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Transparency & Security Architecture */}
      <section className="bg-white dark:bg-slate-900 border-y border-[#E8EEF5] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
                Design Principles
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
                Built around integrity and transparency
              </h2>
              <p className="text-sm text-muted dark:text-slate-400 leading-relaxed">
                Every core rule — eligibility checks, single-vote enforcement, and role permissions — is validated on the Express API and MySQL database rather than trusted from the browser.
              </p>
              <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800/70 border border-[#E8EEF5] dark:border-slate-700 p-4 text-xs text-muted dark:text-slate-400 leading-relaxed">
                <strong className="text-navy-900 dark:text-slate-200 block mb-1">
                  Simulation Notice
                </strong>
                CivicVote is an educational and portfolio project. Ballot choices are never exposed in API responses or admin views, though the current relational schema stores participation metadata alongside vote rows.
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {pillars.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E8EEF5] dark:border-slate-800 bg-[#F5F7FB]/60 dark:bg-slate-950/50 p-5"
                >
                  <div className="h-10 w-10 rounded-lg bg-navy-900 dark:bg-brand-600 text-white flex items-center justify-center mb-4">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-2xl bg-navy-900 dark:bg-slate-900 border border-navy-800 dark:border-slate-800 px-6 py-10 sm:px-12 sm:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Ready to participate or inspect live results?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300">
              Sign in with your voter credentials to access your dashboard and ballot, or view public results anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/voter/login">
              <Button variant="primary" size="lg">
                Voter Login
              </Button>
            </Link>
            <Link
              to="/results"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-white/25 text-white hover:bg-white/10 font-semibold text-sm sm:text-base transition-colors"
            >
              View Results
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
