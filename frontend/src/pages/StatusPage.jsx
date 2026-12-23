import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Badge from '../components/Badge.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Logo from '../components/Logo.jsx';
import { formatDate } from '../utils/format.js';

// Public page: no login needed
export default function StatusPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    const load = () => api(`/status/${slug}`)
      .then((result) => {
        setData(result);
        setError('');
        setUpdatedAt(new Date());
      })
      .catch((err) => setError(err.message));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [slug]);

  if (!data) return <main className="container narrow"><ErrorMessage>{error}</ErrorMessage></main>;

  const downCount = data.monitors.filter((m) => m.status === 'DOWN').length;

  return (
    <main className="container narrow">
      <div className="brand"><Logo /> {data.owner}’s status</div>
      {error && <ErrorMessage>Could not update. Showing results from {formatDate(updatedAt)}.</ErrorMessage>}
      <p className={`banner ${downCount ? 'bad' : 'good'}`}>
        {downCount ? `${downCount} service(s) are down` : 'No outages reported'}
      </p>
      {data.monitors.map((m, index) => (
        <div key={index} className="card row between">
          <div>
            <h3>{m.name}</h3>
            <p className="muted">Checked {formatDate(m.lastCheckedAt)}</p>
          </div>
          <Badge status={m.status} />
        </div>
      ))}
      {!data.monitors.length && <p className="muted">No services listed yet.</p>}
    </main>
  );
}
