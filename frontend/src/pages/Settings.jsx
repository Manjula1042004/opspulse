import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import GoogleButton, { googleEnabled } from '../components/GoogleButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const SECTIONS = [['profile', 'Profile'], ['alerts', 'Alerts'], ['status', 'Status page'], ['appearance', 'Appearance']];

export default function Settings({ theme, onToggleTheme }) {
  const { user, rename } = useAuth();
  const [section, setSection] = useState('profile');
  const [copied, setCopied] = useState(false);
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

  const statusUrl = `${window.location.origin}/status/${user.statusSlug}`;
  const copy = () => navigator.clipboard.writeText(statusUrl).then(() => setCopied(true));
  const choose = (id) => {
    setSection(id);
    setMessage('');
    setError('');
  };
  const feedback = (
    <>
      {message && <p className="success" role="status">{message}</p>}
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );

  return (
    <>
      <header className="page-head">
        <h1>Settings</h1>
        <p className="muted">Manage your account, alerts and appearance.</p>
      </header>
      <div className="settings">
        <nav className="card settings-menu">
          {SECTIONS.map(([id, label]) => (
            <button key={id} type="button" className={id === section ? 'active' : ''} onClick={() => choose(id)}>
              {label} <span>→</span>
            </button>
          ))}
        </nav>

        {section === 'profile' && (
          <form className="card stack" onSubmit={save}>
            <h3>Profile</h3>
            <p className="muted">Signed in as {form.email}</p>
            <label>Name<input name="name" value={form.name} onChange={change} maxLength="60" required /></label>
            <button className="btn">Save</button>
            {googleEnabled && (form.hasGoogle
              ? <p className="muted">Your Google account is connected.</p>
              : <GoogleButton onCredential={link} />)}
            {feedback}
          </form>
        )}

        {section === 'alerts' && (
          <form className="card stack" onSubmit={save}>
            <h3>Alerts</h3>
            <p className="muted">Website goes down → OpsPulse opens an incident → your channel gets a message.</p>
            <label>
              Discord or Slack webhook URL (optional)
              <input name="webhookUrl" type="url" value={form.webhookUrl} onChange={change} placeholder="https://discord.com/api/webhooks/…" />
            </label>
            <p className="muted">Keep this URL private. Save it before sending a test.</p>
            <div className="row wrap">
              <button className="btn">Save</button>
              <button type="button" className="btn ghost" onClick={test}>Send test alert</button>
            </div>
            {feedback}
          </form>
        )}

        {section === 'status' && (
          <div className="card stack">
            <h3>Public status page</h3>
            <p className="muted">Anyone with this link can see service names and states, but not URLs or notes.</p>
            <input readOnly value={statusUrl} aria-label="Status page link" />
            <div className="row wrap">
              <button type="button" className="btn" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button>
              <a className="btn ghost" href={statusUrl} target="_blank" rel="noreferrer">Open page ↗</a>
            </div>
          </div>
        )}

        {section === 'appearance' && (
          <div className="card stack">
            <h3>Appearance</h3>
            <div className="row">
              {['light', 'dark'].map((name) => (
                <button key={name} type="button" className={`theme-choice ${name} ${theme === name ? 'active' : ''}`} onClick={() => theme !== name && onToggleTheme()}>
                  {name === 'light' ? 'Light' : 'Dark'} {theme === name && '✓'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
