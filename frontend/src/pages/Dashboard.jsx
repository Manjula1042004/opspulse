import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MonitorForm from '../components/MonitorForm.jsx';
import { useLiveData } from '../hooks/useLiveData.js';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const monitors = useLiveData('/monitors');
  const incidents = useLiveData('/incidents');

  async function add(form) {
    await api('/monitors', { method: 'POST', body: form });
    monitors.reload();
  }

  const list = monitors.data || [];
  const stats = [
    ['Monitors', list.length, ''],
    ['Up', list.filter((m) => m.status === 'UP').length, 'good'],
    ['Down', list.filter((m) => m.status === 'DOWN').length, 'bad'],
    ['Open incidents', (incidents.data || []).filter((i) => i.status !== 'RESOLVED').length, 'warn'],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {stats.map(([label, value, tone]) => (
          <div key={label} className={`card stat ${value ? tone : ''}`}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <h2>Add a monitor</h2>
      <MonitorForm submitLabel="Add monitor" onSubmit={add} />

      <h2>Your monitors</h2>
      <ErrorMessage>{monitors.error}</ErrorMessage>
      {!monitors.data && !monitors.error && <p className="muted">Loading…</p>}
      {monitors.data && !list.length && <p className="card muted">No monitors yet. Add your first website above.</p>}
      <div className="grid">
        {list.map((m) => (
          <Link key={m._id} to={`/monitors/${m._id}`} className="card monitor">
            <div className="row between">
              <h3>{m.name}</h3>
              <Badge status={m.isPaused ? 'PAUSED' : m.status} />
            </div>
            <p className="url">{m.url}</p>
            <p className="muted">
              {m.lastCheckedAt ? `${m.lastResponseTime} ms · checked ${formatDate(m.lastCheckedAt)}` : 'Waiting for first check'}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
