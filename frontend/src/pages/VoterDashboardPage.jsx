import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckBadgeIcon,
  ClockIcon,
  ChartBarIcon,
  IdentificationIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  DocumentDuplicateIcon,
  ClipboardDocumentCheckIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { resultsAPI, voterAPI } from '../services/api';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardSkeleton,
  CountdownTimer,
} from '../components/ui';

const VoterDashboardPage = () => {
  const { voter, refreshVoterProfile } = useAuth();
  const [electionInfo, setElectionInfo] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [, statusRes, receiptRes] = await Promise.all([
          refreshVoterProfile(),
          resultsAPI.getStatus(),
          voterAPI.getReceipt(),
        ]);
        if (!active) return;
        setElectionInfo(statusRes.data.data);
        setReceipt(receiptRes.data.data);
      } catch {
        if (active) {
          toast.error('Some dashboard details could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [refreshVoterProfile]);

  const handleCopyHash = async () => {
    if (!receipt?.vote_hash) return;
    try {
      await navigator.clipboard.writeText(receipt.vote_hash);
      setCopied(true);
      toast.success('Receipt reference copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy reference');
    }
  };

  const election = electionInfo?.election;
  const hasVoted = Boolean(voter?.has_voted || receipt?.has_voted);
  const canVote = Boolean(election?.effective_open && !hasVoted && voter?.eligible !== false);

  const countdownTarget =
    election?.schedule_state === 'upcoming'
      ? election?.start_at
      : election?.status === 'OPEN'
        ? election?.end_at
        : null;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <CardSkeleton lines={2} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl bg-navy-900 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={hasVoted ? 'teal' : canVote ? 'primary' : 'warning'}
              dot
              className="!bg-white/10 !border-white/20 !text-white"
            >
              {hasVoted ? 'Ballot Submitted' : canVote ? 'Eligible to Vote' : 'Voting Unavailable'}
            </Badge>
            {election && (
              <Badge
                variant={election.effective_open ? 'success' : 'neutral'}
                className="!bg-white/10 !border-white/20 !text-white"
              >
                Election: {election.effective_open ? 'OPEN' : 'CLOSED'}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome, {voter?.name || voter?.full_name}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            {election?.title || 'Online Election'} — Review your voting status, election schedule, and participation confirmation below.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          {canVote && (
            <Link to="/vote">
              <Button variant="primary" size="lg" rightIcon={ArrowRightIcon}>
                Cast Your Vote
              </Button>
            </Link>
          )}
          <Link
            to="/results"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors"
          >
            <ChartBarIcon className="h-4 w-4" />
            View Results
          </Link>
        </div>
      </div>

      {/* Status Alert */}
      {hasVoted ? (
        <Alert variant="success" title="Thank you for participating!">
          Your ballot has been recorded for this election. Under the one-person, one-vote rule, duplicate submissions are disabled. Your selected party is never displayed here.
        </Alert>
      ) : !election?.effective_open ? (
        <Alert variant="warning" title="Voting is currently closed">
          {election?.schedule_state === 'upcoming'
            ? 'The voting window has not started yet. Check the countdown below.'
            : election?.schedule_state === 'ended'
              ? 'The scheduled voting period has ended. You can review the results dashboard.'
              : 'Administrators have not opened voting yet. Check back soon or explore public results.'}
        </Alert>
      ) : null}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Election Details & Countdown */}
        <Card className="lg:col-span-2 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                Current Election
              </p>
              <h2 className="text-xl font-bold text-navy-900 dark:text-white mt-0.5">
                {election?.title || 'General Election'}
              </h2>
            </div>
            <div className="h-10 w-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
              <ClockIcon className="h-5 w-5" />
            </div>
          </div>

          <p className="text-sm text-muted dark:text-slate-400 leading-relaxed">
            {election?.description || 'Cast your ballot for one registered party during the active voting period.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-4">
              <p className="text-xs font-medium text-muted dark:text-slate-400">Registered Parties</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-white mt-1 tabular-nums">
                {electionInfo?.total_parties ?? '—'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-4">
              <p className="text-xs font-medium text-muted dark:text-slate-400">Voter Turnout</p>
              <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1 tabular-nums">
                {electionInfo?.turnout ?? 0}%
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EEF5] dark:border-slate-700 p-4">
              <p className="text-xs font-medium text-muted dark:text-slate-400">Results Status</p>
              <p className="text-sm font-bold text-navy-900 dark:text-white mt-2">
                {election?.result_type === 'HIDDEN'
                  ? 'Withheld'
                  : election?.result_type === 'PRELIMINARY'
                    ? 'Preliminary (Live)'
                    : 'Final'}
              </p>
            </div>
          </div>

          {countdownTarget && (
            <div className="pt-2">
              <CountdownTimer
                targetDate={countdownTarget}
                label={election?.schedule_state === 'upcoming' ? 'Voting opens in' : 'Voting closes in'}
              />
            </div>
          )}

          {hasVoted && receipt?.vote_hash && (
            <div className="rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/60 dark:bg-teal-950/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-sm font-bold text-teal-800 dark:text-teal-200">
                  <CheckBadgeIcon className="h-5 w-5" />
                  Participation Receipt Reference
                </div>
                {receipt.voted_at && (
                  <span className="text-xs text-teal-700 dark:text-teal-300">
                    Recorded {new Date(receipt.voted_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800 rounded-lg px-3 py-2 text-ink dark:text-slate-200 truncate">
                  {receipt.vote_hash}
                </code>
                <Button variant="secondary" size="sm" onClick={handleCopyHash}>
                  {copied ? (
                    <ClipboardDocumentCheckIcon className="h-4 w-4 text-teal-600" />
                  ) : (
                    <DocumentDuplicateIcon className="h-4 w-4" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <p className="text-[11px] text-teal-800/80 dark:text-teal-300/80">
                This SHA-256 reference confirms participation only and does not reveal your selected party.
              </p>
            </div>
          )}
        </Card>

        {/* Voter Profile & Instructions */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-navy-900 dark:bg-brand-600 text-white flex items-center justify-center">
                <IdentificationIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900 dark:text-white">
                  Voter Profile
                </h2>
                <p className="text-xs text-muted dark:text-slate-400">
                  Verified registration details
                </p>
              </div>
            </div>

            <dl className="divide-y divide-[#E8EEF5] dark:divide-slate-800 text-sm">
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-muted dark:text-slate-400">Full Name</dt>
                <dd className="font-semibold text-ink dark:text-white text-right">
                  {voter?.full_name || voter?.name}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-muted dark:text-slate-400">Fayda ID</dt>
                <dd className="font-mono font-semibold text-ink dark:text-white">
                  {voter?.fayda_id}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-muted dark:text-slate-400">Age Eligibility</dt>
                <dd>
                  <Badge variant={voter?.eligible === false ? 'danger' : 'success'}>
                    {voter?.eligible === false ? 'Ineligible' : 'Eligible (18+)'}
                  </Badge>
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-muted dark:text-slate-400">Ballot Status</dt>
                <dd>
                  <Badge variant={hasVoted ? 'teal' : 'warning'}>
                    {hasVoted ? 'Voted' : 'Not Voted'}
                  </Badge>
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
              <ShieldCheckIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Voting Guidelines
            </div>
            <ul className="space-y-2 text-xs text-muted dark:text-slate-400 leading-relaxed list-disc pl-4">
              <li>You may cast exactly one ballot per election.</li>
              <li>Review your selected party carefully before final confirmation.</li>
              <li>Submitted votes cannot be altered or revoked once recorded.</li>
              <li>Results remain accessible anytime permitted by election rules.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VoterDashboardPage;
