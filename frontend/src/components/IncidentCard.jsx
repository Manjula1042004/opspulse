import { useState } from 'react';
import { api } from '../api/client.js';
import { duration, formatDate } from '../utils/format.js';
import Badge from './Badge.jsx';
import ErrorMessage from './ErrorMessage.jsx';

export default function IncidentCard({ incident, title, onChange }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  async function send(path, method, body) {
    try {
      setError('');
      await api(`/incidents/${incident._id}${path}`, { method, body });
      setNote('');
      onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  const addNote = (e) => {
    e.preventDefault();
    send('/notes', 'POST', { text: note });
  };

  return (
    <article className={`card incident ${incident.status.toLowerCase()}`}>
      <div className="row between">
        <h3>{title}</h3>
        <Badge status={incident.status} />
      </div>
      <p className="muted">
        {incident.reason} · started {formatDate(incident.createdAt)} ·{' '}
        {incident.resolvedAt ? 'lasted' : 'ongoing for'} {duration(incident.createdAt, incident.resolvedAt)}
      </p>

      {incident.notes.length > 0 && (
        <ul className="notes">
          {incident.notes.map((n) => (
            <li key={n._id}>{n.text} <span className="muted">· {formatDate(n.createdAt)}</span></li>
          ))}
        </ul>
      )}

      <form className="row" onSubmit={addNote}>
        <input className="grow" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" maxLength="500" required />
        <button className="btn ghost">Add note</button>
        {incident.status === 'OPEN' && (
          <button type="button" className="btn" onClick={() => send('', 'PATCH', { status: 'ACKNOWLEDGED' })}>Acknowledge</button>
        )}
        {incident.status !== 'RESOLVED' && (
          <button type="button" className="btn ghost" onClick={() => send('', 'PATCH', { status: 'RESOLVED' })}>Resolve</button>
        )}
      </form>
      <ErrorMessage>{error}</ErrorMessage>
    </article>
  );
}
