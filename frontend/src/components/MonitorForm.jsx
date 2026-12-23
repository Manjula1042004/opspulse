import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

// Used both to add a monitor and to edit one
export default function MonitorForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: initial?.name || '', url: initial?.url || '', interval: initial?.interval || 1 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit({ ...form, interval: Number(form.interval) });
      if (!initial) setForm({ name: '', url: '', interval: 1 });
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
      <label>
        Check every
        <select name="interval" value={form.interval} onChange={change}>
          <option value="1">1 minute</option>
          <option value="5">5 minutes</option>
          <option value="15">15 minutes</option>
        </select>
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
      {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      <ErrorMessage>{error}</ErrorMessage>
    </form>
  );
}
