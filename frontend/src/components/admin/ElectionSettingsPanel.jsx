import React, { useEffect, useState } from 'react';
import { PowerIcon, CalendarDaysIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Alert, Badge, Button, Card, Input } from '../ui';

const toLocalDateTimeInput = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const ElectionSettingsPanel = ({
  electionStatus,
  onRequestToggleStatus,
  onSaveSettings,
  saving,
}) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    start_at: '',
    end_at: '',
    results_published: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!electionStatus) return;
    setForm({
      title: electionStatus.title || 'General Election',
      description: electionStatus.description || '',
      start_at: toLocalDateTimeInput(electionStatus.start_at),
      end_at: toLocalDateTimeInput(electionStatus.end_at),
      results_published:
        electionStatus.results_published !== undefined
          ? Boolean(electionStatus.results_published)
          : true,
    });
  }, [electionStatus]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      setError('Election title must be at least 3 characters.');
      return;
    }
    if (form.start_at && form.end_at && new Date(form.end_at) <= new Date(form.start_at)) {
      setError('End date/time must be after start date/time.');
      return;
    }
    setError('');
    onSaveSettings({
      title: form.title.trim(),
      description: form.description.trim(),
      start_at: form.start_at ? new Date(form.start_at).toISOString() : '',
      end_at: form.end_at ? new Date(form.end_at).toISOString() : '',
      results_published: form.results_published,
    });
  };

  const isOpen = electionStatus?.status === 'OPEN';

  return (
    <div className="space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant={isOpen ? 'teal' : 'warning'} dot>
              Status: {electionStatus?.status || 'CLOSED'}
            </Badge>
            {electionStatus?.schedule_state && electionStatus.schedule_state !== 'unscheduled' && (
              <Badge variant="neutral">Schedule: {electionStatus.schedule_state}</Badge>
            )}
          </div>
          <h3 className="text-lg font-bold text-navy-900 dark:text-white">
            Election Gate Control
          </h3>
          <p className="text-sm text-muted dark:text-slate-400">
            {isOpen
              ? 'Voters can currently submit ballots within the configured schedule.'
              : 'Voting is paused. No new ballots can be submitted until reopened.'}
          </p>
        </div>

        <Button
          variant={isOpen ? 'danger' : 'teal'}
          leftIcon={PowerIcon}
          onClick={onRequestToggleStatus}
        >
          {isOpen ? 'Close Election' : 'Open Election'}
        </Button>
      </Card>

      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <CalendarDaysIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-navy-900 dark:text-white">
              Election Details, Schedule &amp; Results Visibility
            </h3>
            <p className="text-xs text-muted dark:text-slate-400">
              Powers the landing page summary, countdown timers, and public results policy.
            </p>
          </div>
        </div>

        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Election Title"
            name="title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., 2026 General Election Simulation"
            disabled={saving}
          />

          <div>
            <label
              htmlFor="election-desc"
              className="block text-sm font-medium text-ink dark:text-slate-200 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="election-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              placeholder="Short public description shown to voters…"
              disabled={saving}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Voting Start (Optional)"
              name="start_at"
              type="datetime-local"
              value={form.start_at}
              onChange={(e) => setForm({ ...form, start_at: e.target.value })}
              disabled={saving}
            />
            <Input
              label="Voting End (Optional)"
              name="end_at"
              type="datetime-local"
              value={form.end_at}
              onChange={(e) => setForm({ ...form, end_at: e.target.value })}
              disabled={saving}
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-[#E8EEF5] dark:border-slate-800 bg-[#F5F7FB] dark:bg-slate-800/50 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.results_published}
              onChange={(e) => setForm({ ...form, results_published: e.target.checked })}
              disabled={saving}
              className="mt-1 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <div className="text-sm">
              <span className="font-semibold text-navy-900 dark:text-white flex items-center gap-1.5">
                <EyeIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Publish results on public dashboard
              </span>
              <span className="block text-xs text-muted dark:text-slate-400 mt-0.5">
                When disabled, party counts and percentages are withheld on `/results` until you enable publication.
              </span>
            </div>
          </label>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" loading={saving}>
              Save Election Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ElectionSettingsPanel;
