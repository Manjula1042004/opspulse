import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import MonitorForm from '../components/MonitorForm.jsx';
import UptimeBars from '../components/UptimeBars.jsx';
import { useLiveData } from '../hooks/useLiveData.js';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const monitors = useLiveData('/monitors');
  const incidents = useLiveData('/incidents');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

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

  const stateOf = (m) => (m.isPaused ? 'PAUSED' : m.status);
  const shown = list.filter(
    (m) => (filter === 'ALL' || stateOf(m) === filter) &&
      `${m.name} ${m.url}`.toLowerCase().includes(search.toLowerCase())
  );
  const times = list.flatMap((m) => m.history.map((c) => c.responseTime));
  const average = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  stats.push(['Average response (ms)', average, '']);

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
      {list.length > 0 && (
        <div className="row wrap toolbar">
          <input className="grow" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or URL" aria-label="Search monitors" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
            {['ALL', 'UP', 'DOWN', 'PENDING', 'PAUSED'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      )}
      {list.length > 0 && !shown.length && <p className="card muted">No monitors match.</p>}
      <div className="grid">
        {shown.map((m) => (
          <Link key={m._id} to={`/monitors/${m._id}`} className="card monitor">
            <div className="row between">
              <h3>{m.name}</h3>
              <Badge status={m.isPaused ? 'PAUSED' : m.status} />
            </div>
            <p className="url">{m.url}</p>
            <UptimeBars history={m.history} />
            <p className="muted">
              {m.lastCheckedAt ? `${m.lastResponseTime} ms · checked ${formatDate(m.lastCheckedAt)}` : 'Waiting for first check'}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
