import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import HealthSummary from '../components/HealthSummary.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import MonitorForm from '../components/MonitorForm.jsx';
import TrendChart from '../components/TrendChart.jsx';
import UptimeBars from '../components/UptimeBars.jsx';
import { useLiveData } from '../hooks/useLiveData.js';
import { duration, formatDate } from '../utils/format.js';

const stateOf = (m) => (m.isPaused ? 'PAUSED' : m.status);

export default function Dashboard() {
  const monitors = useLiveData('/monitors');
  const incidents = useLiveData('/incidents');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [adding, setAdding] = useState(false);

  async function add(form) {
    await api('/monitors', { method: 'POST', body: form });
    setAdding(false);
    monitors.reload();
  }

  const list = monitors.data || [];
  const activity = (incidents.data || []).slice(0, 5);
  const checks = list.flatMap((m) => m.history);
  const average = checks.length ? Math.round(checks.reduce((sum, c) => sum + c.responseTime, 0) / checks.length) : 0;
  const success = checks.length ? `${Math.round((checks.filter((c) => c.isUp).length / checks.length) * 100)}%` : '—';
  const shown = list.filter(
    (m) => (filter === 'ALL' || stateOf(m) === filter) &&
      `${m.name} ${m.url}`.toLowerCase().includes(search.toLowerCase())
  );
  const stats = [
    ['Monitors', list.length, '', 'monitor'],
    ['Open incidents', (incidents.data || []).filter((i) => i.status !== 'RESOLVED').length, 'warn', 'alert'],
    ['Recent success rate', success, 'good', 'up'],
    ['Avg response (ms)', average, '', 'bolt'],
  ];

  return (
    <>
      <header className="page-head row between wrap">
        <div>
          <h1>Overview</h1>
          <p className="muted">Your services, updated as checks finish.</p>
        </div>
        <button className="btn" onClick={() => setAdding(true)}>+ Add monitor</button>
      </header>
      <ErrorMessage>{monitors.error || incidents.error}</ErrorMessage>

      <div className="bento">
        <div className="span-4"><HealthSummary monitors={list} /></div>
        {stats.map(([label, value, tone, icon]) => (
          <div key={label} className={`card stat ${value ? tone : ''}`}>
            <i className="stat-icon"><Icon name={icon} /></i>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <section className="card span-3">
          <h3>Response time</h3>
          <TrendChart monitors={list} />
        </section>
        <section className="card">
          <h3>Recent activity</h3>
          {!activity.length && <p className="empty muted">No incidents yet.</p>}
          <ul className="timeline">
            {activity.map((i) => (
              <li key={i._id} className={i.status.toLowerCase()}>
                <strong>{i.monitor?.name || 'Deleted monitor'}</strong>
                <span className="muted">{i.status.toLowerCase()} · {duration(i.createdAt, i.resolvedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="row between wrap section-head">
        <h2>Services</h2>
        <div className="row wrap">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services" aria-label="Search monitors" />
          <div className="chips">
            {['ALL', 'UP', 'DOWN', 'PENDING', 'PAUSED'].map((s) => (
              <button key={s} className={s === filter ? 'active' : ''} onClick={() => setFilter(s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      {!monitors.data && !monitors.error && <div className="card skeleton" aria-label="Loading" />}
      {monitors.data && !list.length && <p className="card empty muted">No monitors yet. Click “Add monitor” to start.</p>}
      {list.length > 0 && !shown.length && <p className="card empty muted">No monitors match.</p>}
      <div className="services">
        {shown.map((m) => (
          <Link key={m._id} to={`/monitors/${m._id}`} className={`card service monitor ${stateOf(m).toLowerCase()}`}>
            <div className="service-name">
              <i className="dot" />
              <div>
                <h3>{m.name}</h3>
                <p className="url">{m.url}</p>
              </div>
            </div>
            <UptimeBars history={m.history} />
            <p className="muted">{m.lastCheckedAt ? <><b>{m.lastResponseTime} ms</b><br />{formatDate(m.lastCheckedAt)}</> : 'Waiting for first check'}</p>
            <Badge status={stateOf(m)} />
            <span className="more">→</span>
          </Link>
        ))}
      </div>

      {adding && (
        <Modal title="Add a monitor" onClose={() => setAdding(false)}>
          <MonitorForm submitLabel="Add monitor" onSubmit={add} />
        </Modal>
      )}
    </>
  );
}
