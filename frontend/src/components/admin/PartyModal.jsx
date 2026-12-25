import React, { useEffect, useState } from 'react';
import { Alert, Button, Input, Modal } from '../ui';

const EMPTY_FORM = {
  name: '',
  symbol: '',
  leader: '',
  founded_year: '',
  description: '',
  color_code: '#2563EB',
};

const PartyModal = ({ open, onClose, party, onSave, loading }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      if (party) {
        setForm({
          name: party.name || '',
          symbol: party.symbol || '',
          leader: party.leader || '',
          founded_year: party.founded_year ? String(party.founded_year) : '',
          description: party.description || '',
          color_code: party.color_code || '#2563EB',
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [open, party]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Party name must be at least 2 characters.');
      return;
    }
    if (!form.symbol.trim()) {
      setError('Party symbol is required.');
      return;
    }
    if (form.leader.trim().length < 2) {
      setError('Leader name must be at least 2 characters.');
      return;
    }
    if (form.founded_year !== '') {
      const year = Number(form.founded_year);
      const currentYear = new Date().getFullYear();
      if (!Number.isInteger(year) || year < 1800 || year > currentYear) {
        setError(`Founded year must be between 1800 and ${currentYear}.`);
        return;
      }
    }
    if (!/^#[0-9A-F]{6}$/i.test(form.color_code)) {
      setError('Color code must be a valid 6-digit hex color (e.g., #2563EB).');
      return;
    }

    setError('');
    onSave({
      name: form.name.trim(),
      symbol: form.symbol.trim(),
      leader: form.leader.trim(),
      founded_year: form.founded_year === '' ? undefined : Number(form.founded_year),
      description: form.description.trim(),
      color_code: form.color_code,
    });
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={party ? 'Edit Political Party' : 'Add Political Party'}
      description="Party details appear on the voter ballot and public results dashboard."
      size="md"
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Party Name"
          name="name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g., Unity & Progress Party"
          disabled={loading}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Short Symbol / Code"
            name="symbol"
            required
            value={form.symbol}
            onChange={(e) => setForm({ ...form, symbol: e.target.value })}
            placeholder="e.g., UPP"
            disabled={loading}
          />
          <Input
            label="Founded Year"
            name="founded_year"
            type="number"
            min={1800}
            max={new Date().getFullYear()}
            value={form.founded_year}
            onChange={(e) => setForm({ ...form, founded_year: e.target.value })}
            placeholder="Optional (e.g., 2012)"
            disabled={loading}
          />
        </div>

        <Input
          label="Party Leader"
          name="leader"
          required
          value={form.leader}
          onChange={(e) => setForm({ ...form, leader: e.target.value })}
          placeholder="Full name of party leader"
          disabled={loading}
        />

        <div>
          <label className="block text-sm font-medium text-ink dark:text-slate-200 mb-1.5">
            Brand Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={/^#[0-9A-F]{6}$/i.test(form.color_code) ? form.color_code : '#2563EB'}
              onChange={(e) => setForm({ ...form, color_code: e.target.value })}
              className="h-10 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
              disabled={loading}
              aria-label="Pick party color"
            />
            <input
              type="text"
              value={form.color_code}
              onChange={(e) => setForm({ ...form, color_code: e.target.value })}
              placeholder="#2563EB"
              className="input-field font-mono"
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="party-description"
            className="block text-sm font-medium text-ink dark:text-slate-200 mb-1.5"
          >
            Platform Description
          </label>
          <textarea
            id="party-description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief neutral overview of the party's platform…"
            className="input-field resize-none"
            disabled={loading}
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            className="sm:flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading} className="sm:flex-1">
            {party ? 'Save Changes' : 'Create Party'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default PartyModal;
