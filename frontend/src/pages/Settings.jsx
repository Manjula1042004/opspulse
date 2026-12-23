import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import GoogleButton, { googleEnabled } from '../components/GoogleButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { rename } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function run(action, success) {
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(success);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    api('/auth/me').then(setForm).catch((err) => setError(err.message));
  }, []);

  if (!form) return error ? <ErrorMessage>{error}</ErrorMessage> : <p className="muted">Loading…</p>;

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const saved = await api('/auth/me', { method: 'PATCH', body: { name: form.name, webhookUrl: form.webhookUrl } });
      setForm(saved);
      rename(saved.name);
    }, 'Settings saved');
  };
  const test = () => run(() => api('/auth/webhook/test', { method: 'POST' }), 'Test alert sent');
  const link = (credential) => run(async () => {
    setForm(await api('/auth/google/link', { method: 'POST', body: { credential } }));
  }, 'Google connected');

  return (
    <>
      <h1>Settings</h1>
      <form className="card stack" onSubmit={save}>
        <p className="muted">Signed in as {form.email}</p>
        <label>Name<input name="name" value={form.name} onChange={change} maxLength="60" required /></label>
        <label>
          Discord or Slack webhook URL (optional)
          <input name="webhookUrl" type="url" value={form.webhookUrl} onChange={change} placeholder="https://discord.com/api/webhooks/…" />
        </label>
        <p className="muted">You get a message when a site goes down and when it recovers. Keep this URL private.</p>
        <div className="row wrap">
          <button className="btn">Save</button>
          <button type="button" className="btn ghost" onClick={test}>Send test alert</button>
        </div>
        {message && <p className="success" role="status">{message}</p>}
        <ErrorMessage>{error}</ErrorMessage>
      </form>

      {googleEnabled && (
        <>
          <h2>Google sign-in</h2>
          <div className="card">
            {form.hasGoogle ? <p>Your Google account is connected.</p> : <GoogleButton onCredential={link} />}
          </div>
        </>
      )}
    </>
  );
}
