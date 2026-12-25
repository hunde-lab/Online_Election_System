import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import {
  CheckCircleIcon,
  DocumentDuplicateIcon,
  ClipboardDocumentCheckIcon,
  ChartBarIcon,
  Squares2X2Icon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { voterAPI } from '../services/api';
import { Alert, Badge, Button, Card, CardSkeleton } from '../components/ui';

const VoteSuccessPage = () => {
  const location = useLocation();
  const [receipt, setReceipt] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state?.vote_hash);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    const loadReceipt = async () => {
      if (location.state?.vote_hash) {
        setLoading(false);
        return;
      }
      try {
        const res = await voterAPI.getReceipt();
        if (active && res.data.data?.has_voted) {
          setReceipt(res.data.data);
        }
      } catch {
        // Leave receipt empty if fetch fails
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReceipt();
    return () => {
      active = false;
    };
  }, [location.state]);

  useEffect(() => {
    if (!receipt?.vote_hash) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.55 },
        colors: ['#2563EB', '#0D9488', '#D6A84F', '#102A43'],
      });
    } catch {
      // Ignore canvas errors in unsupported environments
    }
  }, [receipt?.vote_hash]);

  const handleCopy = async () => {
    if (!receipt?.vote_hash) return;
    try {
      await navigator.clipboard.writeText(receipt.vote_hash);
      setCopied(true);
      toast.success('Confirmation hash copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy confirmation hash');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <CardSkeleton lines={5} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-slide-up">
      <Card padding="p-0" className="overflow-hidden">
        {/* Top confirmation banner */}
        <div className="bg-navy-900 text-white px-6 py-10 text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-teal-500/20 border border-teal-400/40 flex items-center justify-center">
            <CheckCircleIcon className="h-10 w-10 text-teal-400" />
          </div>
          <Badge
            variant="teal"
            className="!bg-teal-500/20 !border-teal-400/30 !text-teal-200 mb-3"
          >
            Submission Confirmed
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Your Vote Has Been Recorded
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
            {receipt?.election_title
              ? `Thank you for participating in ${receipt.election_title}.`
              : 'Thank you for participating in this election.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {receipt?.vote_hash ? (
            <div className="rounded-xl border border-[#E8EEF5] dark:border-slate-800 bg-[#F5F7FB] dark:bg-slate-800/60 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-slate-200">
                  Confirmation Reference Hash (SHA-256)
                </span>
                {receipt.voted_at && (
                  <span className="text-xs text-muted dark:text-slate-400">
                    {new Date(receipt.voted_at).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="bg-navy-950 rounded-lg px-4 py-3 font-mono text-xs text-teal-300 break-all leading-relaxed">
                {receipt.vote_hash}
              </div>

              <div className="flex items-center justify-between gap-3 flex-wrap">
                <p className="text-xs text-muted dark:text-slate-400">
                  Save this reference to confirm your participation record.
                </p>
                <Button variant="secondary" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <ClipboardDocumentCheckIcon className="h-4 w-4 text-teal-600" />
                  ) : (
                    <DocumentDuplicateIcon className="h-4 w-4" />
                  )}
                  {copied ? 'Copied' : 'Copy Reference'}
                </Button>
              </div>
            </div>
          ) : (
            <Alert variant="info" title="No ballot receipt found yet">
              If you have not submitted a ballot yet, return to your dashboard to check your eligibility and voting window.
            </Alert>
          )}

          <div className="rounded-xl border border-[#E8EEF5] dark:border-slate-800 p-4 flex items-start gap-3">
            <ShieldCheckIcon className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
            <div className="text-xs text-muted dark:text-slate-400 leading-relaxed">
              <strong className="text-ink dark:text-slate-200 block mb-0.5">
                Ballot Privacy Notice
              </strong>
              For privacy, your selected party is intentionally excluded from this confirmation screen and from your receipt hash.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Link to="/dashboard">
              <Button variant="primary" fullWidth size="lg" leftIcon={Squares2X2Icon}>
                Return to Dashboard
              </Button>
            </Link>
            <Link to="/results">
              <Button variant="secondary" fullWidth size="lg" leftIcon={ChartBarIcon}>
                View Election Results
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VoteSuccessPage;
