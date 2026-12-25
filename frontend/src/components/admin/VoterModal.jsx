import React, { useEffect, useState } from 'react';
import { Alert, Button, Input, Modal } from '../ui';

const VoterModal = ({ open, onClose, voter, onSave, loading }) => {
  const [form, setForm] = useState({ fayda_id: '', full_name: '', date_of_birth: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      if (voter) {
        setForm({
          fayda_id: voter.fayda_id || '',
          full_name: voter.full_name || '',
          date_of_birth: String(voter.date_of_birth || '').slice(0, 10),
        });
      } else {
        setForm({ fayda_id: '', full_name: '', date_of_birth: '' });
      }
    }
  }, [open, voter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!voter && form.fayda_id.trim().length < 5) {
      setError('Fayda ID must be at least 5 characters.');
      return;
    }
    if (form.full_name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!form.date_of_birth) {
      setError('Date of birth is required.');
      return;
    }

    setError('');
    onSave(
      voter
        ? { full_name: form.full_name.trim(), date_of_birth: form.date_of_birth }
        : {
            fayda_id: form.fayda_id.trim(),
            full_name: form.full_name.trim(),
            date_of_birth: form.date_of_birth,
          }
    );
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={voter ? 'Edit Voter Record' : 'Register New Voter'}
      description={
        voter
          ? 'Update voter registration details. Voting status cannot be reset.'
          : 'Add a new eligible voter to the election registry.'
      }
      size="sm"
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Fayda National ID"
          name="fayda_id"
          required={!voter}
          disabled={loading || Boolean(voter)}
          value={form.fayda_id}
          onChange={(e) => setForm({ ...form, fayda_id: e.target.value })}
          placeholder="e.g., FAYDA004"
        />

        <Input
          label="Full Name"
          name="full_name"
          required
          disabled={loading}
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          placeholder="Enter voter's full name"
        />

        <Input
          label="Date of Birth"
          name="date_of_birth"
          type="date"
          required
          disabled={loading}
          value={form.date_of_birth}
          onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
        />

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
            {voter ? 'Save Changes' : 'Register Voter'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default VoterModal;
