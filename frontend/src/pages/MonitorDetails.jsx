import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import IncidentCard from '../components/IncidentCard.jsx';
import MonitorForm from '../components/MonitorForm.jsx';
import ResponseChart from '../components/ResponseChart.jsx';
import { useLiveData } from '../hooks/useLiveData.js';
import { formatDate } from '../utils/format.js';

export default function MonitorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useLiveData(`/monitors/${id}`);
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!data) return error ? <ErrorMessage>{error}</ErrorMessage> : <p className="muted">Loading…</p>;
  const { monitor, uptime, uptime7d, checks, incidents } = data;

  async function run(action) {
    setBusy(true);
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const checkNow = () => run(async () => {
    await api(`/monitors/${id}/check`, { method: 'POST' });
    await reload();
  });
  const togglePause = () => run(async () => {
    await api(`/monitors/${id}`, { method: 'PATCH', body: { isPaused: !monitor.isPaused } });
    await reload();
  });
  const remove = () => window.confirm(`Delete "${monitor.name}" and its history?`) && run(async () => {
    await api(`/monitors/${id}`, { method: 'DELETE' });
    navigate('/');
  });
  async function save(form) {
    await api(`/monitors/${id}`, { method: 'PATCH', body: form });
    setEditing(false);
    reload();
  }

  return (
    <>
      <Link to="/">← Back to dashboard</Link>
      <div className="row between wrap">
        <div>
          <h1>{monitor.name} <Badge status={monitor.isPaused ? 'PAUSED' : monitor.status} /></h1>
          <a href={monitor.url} target="_blank" rel="noreferrer">{monitor.url}</a>
        </div>
        <div className="row">
          <button className="btn" onClick={checkNow} disabled={busy || monitor.isPaused}>Check now</button>
          <button className="btn ghost" onClick={togglePause} disabled={busy}>{monitor.isPaused ? 'Resume' : 'Pause'}</button>
          <button className="btn ghost" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn danger" onClick={remove} disabled={busy}>Delete</button>
        </div>
      </div>
      <ErrorMessage>{actionError || error}</ErrorMessage>
      {editing && <MonitorForm initial={monitor} submitLabel="Save" onSubmit={save} onCancel={() => setEditing(false)} />}

      <div className="stats">
        <div className="card stat"><span>Uptime (24h)</span><strong>{uptime === null ? '—' : `${uptime}%`}</strong></div>
        <div className="card stat"><span>Uptime (7 days)</span><strong>{uptime7d === null ? '—' : `${uptime7d}%`}</strong></div>
        <div className="card stat"><span>Last response</span><strong>{monitor.lastResponseTime ?? '—'}<small> ms</small></strong></div>
        <div className="card stat"><span>Failures in a row</span><strong>{monitor.failureCount}</strong></div>
        <div className="card stat"><span>Last checked</span><strong className="small">{formatDate(monitor.lastCheckedAt)}</strong></div>
      </div>

      <h2>Response time</h2>
      <div className="card"><ResponseChart checks={checks} /></div>

      <h2>Recent incidents</h2>
      {!incidents.length && <p className="card muted">No incidents. All good.</p>}
      {incidents.map((i) => <IncidentCard key={i._id} incident={i} title={i.reason} onChange={reload} />)}
    </>
  );
}
