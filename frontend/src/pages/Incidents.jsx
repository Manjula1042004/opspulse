import { useState } from 'react';
import { download } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import IncidentCard from '../components/IncidentCard.jsx';
import { useLiveData } from '../hooks/useLiveData.js';

const FILTERS = ['ALL', 'OPEN', 'ACKNOWLEDGED', 'RESOLVED'];

export default function Incidents() {
  const { data, error, reload } = useLiveData('/incidents');
  const [filter, setFilter] = useState('ALL');
  const shown = (data || []).filter((i) => filter === 'ALL' || i.status === filter);

  const [exportError, setExportError] = useState('');
  const exportCsv = () => download('/incidents/export', 'incidents.csv').catch((err) => setExportError(err.message));

  return (
    <>
      <div className="row between">
        <h1>Incidents</h1>
        <button className="btn ghost" onClick={exportCsv}>Export CSV</button>
      </div>
      <ErrorMessage>{exportError}</ErrorMessage>
      <div className="row wrap filters">
        {FILTERS.map((f) => (
          <button key={f} className={`btn ${f === filter ? '' : 'ghost'}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      {!data && !error && <p className="muted">Loading…</p>}
      {data && !shown.length && <p className="card muted">No incidents to show.</p>}
      {shown.map((i) => (
        <IncidentCard key={i._id} incident={i} title={i.monitor?.name || 'Deleted monitor'} onChange={reload} />
      ))}
    </>
  );
}
