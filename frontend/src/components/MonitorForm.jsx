import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

// Used both to add a monitor and to edit one
export default function MonitorForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: initial?.name || '', url: initial?.url || '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(form);
      if (!initial) setForm({ name: '', url: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card monitor-form" onSubmit={submit}>
      <label>
        Name
        <input name="name" value={form.name} onChange={change} placeholder="My website" maxLength="60" required />
      </label>
      <label className="grow">
        URL
        <input name="url" type="url" value={form.url} onChange={change} placeholder="https://example.com" maxLength="500" required />
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
      {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      <ErrorMessage>{error}</ErrorMessage>
    </form>
  );
}
