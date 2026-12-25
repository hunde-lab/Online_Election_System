import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
  LockClosedIcon,
  CalendarDaysIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { resultsAPI, voterAPI, extractApiError } from '../services/api';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardSkeleton,
  ConfirmDialog,
  CountdownTimer,
  EmptyState,
  SearchBar,
  Select,
} from '../components/ui';

const VotingPage = () => {
  const navigate = useNavigate();
  const { voter, refreshVoterProfile } = useAuth();

  const [election, setElection] = useState(null);
  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    let active = true;

    const loadBallot = async () => {
      setLoading(true);
      setError('');
      setBlockedReason('');
      try {
        const statusRes = await resultsAPI.getStatus();
        if (!active) return;
        const electionData = statusRes.data.data?.election;
        setElection(electionData);

        if (voter?.has_voted) {
          setBlockedReason('already_voted');
          return;
        }

        if (!electionData?.effective_open) {
          setBlockedReason('closed');
          return;
        }

        const partiesRes = await voterAPI.getParties();
        if (!active) return;
        setParties(partiesRes.data.data || []);
      } catch (err) {
        if (!active) return;
        const msg = extractApiError(err, 'Failed to load ballot parties.');
        if (err.response?.status === 403) {
          if (msg.toLowerCase().includes('already')) {
            setBlockedReason('already_voted');
          } else {
            setBlockedReason('closed');
          }
          setError(msg);
        } else {
          setError(msg);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBallot();
    return () => {
      active = false;
    };
  }, [voter?.has_voted]);

  const filteredAndSortedParties = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = parties.filter(
      (party) =>
        party.name.toLowerCase().includes(q) ||
        party.leader.toLowerCase().includes(q) ||
        (party.symbol || '').toLowerCase().includes(q)
    );

    return [...filtered].sort((a, b) => {
      if (sortBy === 'leader') return a.leader.localeCompare(b.leader);
      if (sortBy === 'founded') return (a.founded_year || 9999) - (b.founded_year || 9999);
      return a.name.localeCompare(b.name);
    });
  }, [parties, searchTerm, sortBy]);

  const handleConfirmVote = async () => {
    if (!selectedParty || submitting) return;
    setSubmitting(true);
    setError('');

    try {
      const response = await voterAPI.castVote(selectedParty.id);
      const receipt = response.data.data;
      setShowConfirmModal(false);
      await refreshVoterProfile();
      toast.success('Your vote has been recorded!');
      navigate('/vote/success', {
        replace: true,
        state: {
          vote_hash: receipt.vote_hash,
          voted_at: receipt.voted_at,
          election_title: receipt.election_title || election?.title,
        },
      });
    } catch (err) {
      const msg = extractApiError(err, 'Could not submit your vote. Please try again.');
      setError(msg);
      setShowConfirmModal(false);
      toast.error(msg);
      if (err.response?.status === 409) {
        await refreshVoterProfile();
        setBlockedReason('already_voted');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <CardSkeleton lines={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </div>
      </div>
    );
  }

  if (blockedReason === 'already_voted') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <Card className="text-center space-y-4 p-8">
          <div className="mx-auto h-14 w-14 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <CheckCircleIcon className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            You Have Already Voted
          </h1>
          <p className="text-sm text-muted dark:text-slate-400">
            Your participation is already recorded for this election. Under the one-person, one-vote policy, you cannot submit another ballot.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link to="/vote/success">
              <Button variant="primary">View Receipt</Button>
            </Link>
            <Link to="/results">
              <Button variant="secondary">View Results</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (blockedReason === 'closed') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <Card className="text-center space-y-4 p-8">
          <div className="mx-auto h-14 w-14 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <LockClosedIcon className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Ballot Is Currently Closed
          </h1>
          <p className="text-sm text-muted dark:text-slate-400">
            {error || 'Voting is not currently open. Return to your dashboard or view election results.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link to="/dashboard">
              <Button variant="primary">Voter Dashboard</Button>
            </Link>
            <Link to="/results">
              <Button variant="secondary">View Results</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
        {/* Ballot Header */}
        <Card className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="teal" dot>
                Official Simulation Ballot
              </Badge>
              <span className="text-xs font-medium text-muted dark:text-slate-400">
                Voter: {voter?.full_name || voter?.name}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
              {election?.title || 'Cast Your Vote'}
            </h1>
            <p className="text-sm text-muted dark:text-slate-400">
              Select <strong className="text-ink dark:text-slate-200">one</strong> registered party below, then review and confirm your ballot before submission.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            {election?.end_at && (
              <CountdownTimer targetDate={election.end_at} label="Closes in" compact />
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
              <ShieldCheckIcon className="h-4 w-4" />
              One person, one ballot enforced on server
            </span>
          </div>
        </Card>

        {error && (
          <Alert variant="error" title="Ballot Error">
            {error}
          </Alert>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by party name, leader, or symbol…"
            />
          </div>
          <div className="sm:w-52">
            <Select
              aria-label="Sort parties"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { value: 'name', label: 'Sort: Party Name (A–Z)' },
                { value: 'leader', label: 'Sort: Leader Name' },
                { value: 'founded', label: 'Sort: Founded Year' },
              ]}
            />
          </div>
        </div>

        {/* Party Ballot Grid */}
        {filteredAndSortedParties.length === 0 ? (
          <EmptyState
            title="No matching parties found"
            description="Try clearing your search term to see all contesting parties on the ballot."
            action={
              searchTerm ? (
                <Button variant="secondary" onClick={() => setSearchTerm('')}>
                  Clear Search
                </Button>
              ) : null
            }
          />
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
            role="radiogroup"
            aria-label="Contesting political parties"
          >
            {filteredAndSortedParties.map((party) => {
              const isSelected = selectedParty?.id === party.id;
              const accentColor = party.color_code || '#2563EB';
              const badgeText =
                party.symbol && party.symbol.length <= 4
                  ? party.symbol
                  : party.name.slice(0, 2).toUpperCase();

              return (
                <button
                  key={party.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedParty(party)}
                  className={`text-left w-full rounded-xl bg-white dark:bg-slate-900 border-2 transition-all duration-200 overflow-hidden shadow-card hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                    isSelected
                      ? 'border-brand-600 ring-4 ring-brand-600/10'
                      : 'border-[#E8EEF5] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="h-1.5 w-full" style={{ backgroundColor: accentColor }} />
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-sm shrink-0"
                          style={{ backgroundColor: accentColor }}
                          aria-hidden="true"
                        >
                          {badgeText}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-lg font-bold text-navy-900 dark:text-white leading-snug">
                            {party.name}
                          </h2>
                          <p className="mt-1 text-sm text-muted dark:text-slate-400 flex items-center gap-1.5">
                            <UserIcon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{party.leader}</span>
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 mt-0.5">
                        {isSelected ? (
                          <CheckCircleSolid className="h-7 w-7 text-brand-600" />
                        ) : (
                          <span className="block h-6 w-6 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                      {party.symbol && (
                        <span className="px-2.5 py-1 rounded-md bg-[#F5F7FB] dark:bg-slate-800 text-ink dark:text-slate-200 font-medium border border-[#E8EEF5] dark:border-slate-700">
                          Symbol: {party.symbol}
                        </span>
                      )}
                      {party.founded_year && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F7FB] dark:bg-slate-800 text-muted dark:text-slate-300 font-medium border border-[#E8EEF5] dark:border-slate-700">
                          <CalendarDaysIcon className="h-3.5 w-3.5" />
                          Est. {party.founded_year}
                        </span>
                      )}
                    </div>

                    {party.description && (
                      <p className="mt-3 text-sm text-muted dark:text-slate-400 leading-relaxed line-clamp-3">
                        {party.description}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-[#E8EEF5] dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                      <span className={isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-muted dark:text-slate-400'}>
                        {isSelected ? 'Selected on your ballot' : 'Click to select'}
                      </span>
                      {isSelected && (
                        <Badge variant="primary">Ready to Review</Badge>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Voting Instructions */}
        <Alert variant="info" title="Before you submit">
          Selecting a party above does not cast your vote yet. Click <strong>Review &amp; Submit Ballot</strong> in the bottom bar to double-check your choice before final confirmation.
        </Alert>
      </div>

      {/* Sticky Bottom Review Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-[#E8EEF5] dark:border-slate-800 shadow-[0_-4px_20px_rgba(16,42,67,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {selectedParty ? (
              <>
                <span
                  className="h-4 w-4 rounded-full shrink-0"
                  style={{ backgroundColor: selectedParty.color_code || '#2563EB' }}
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                    Selected Choice
                  </p>
                  <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
                    {selectedParty.name} — {selectedParty.leader}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted dark:text-slate-400">
                Select one party above to continue.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {selectedParty && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedParty(null)}
                disabled={submitting}
              >
                Clear
              </Button>
            )}
            <Button
              variant="teal"
              size="md"
              disabled={!selectedParty || submitting}
              onClick={() => setShowConfirmModal(true)}
              rightIcon={ArrowRightIcon}
              className="flex-1 sm:flex-none"
            >
              Review &amp; Submit Ballot
            </Button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmVote}
        title="Confirm Your Final Vote"
        message="Please verify your selection carefully. Once submitted, your vote cannot be changed or removed."
        confirmText="Submit Final Vote"
        cancelText="Go Back & Review"
        variant="teal"
        loading={submitting}
      >
        {selectedParty && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#E8EEF5] dark:border-slate-700 bg-[#F5F7FB] dark:bg-slate-800 p-4 flex items-center gap-3.5">
              <div
                className="h-11 w-11 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: selectedParty.color_code || '#2563EB' }}
              >
                {selectedParty.symbol && selectedParty.symbol.length <= 4
                  ? selectedParty.symbol
                  : selectedParty.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted dark:text-slate-400">
                  Voting for
                </p>
                <p className="text-base font-bold text-navy-900 dark:text-white truncate">
                  {selectedParty.name}
                </p>
                <p className="text-xs text-muted dark:text-slate-400 truncate">
                  Leader: {selectedParty.leader}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-200">
              <ExclamationTriangleIcon className="h-4 w-4 shrink-0 mt-0.5" />
              <span>This action is final and irreversible for this election.</span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
};

export default VotingPage;
