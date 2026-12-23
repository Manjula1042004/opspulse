// The headline card: how many services are healthy right now
export default function HealthSummary({ monitors }) {
  const active = monitors.filter((m) => !m.isPaused && m.status !== 'PENDING');
  const up = active.filter((m) => m.status === 'UP').length;
  const down = active.length - up;
  const percent = active.length ? Math.round((up / active.length) * 100) : 0;

  let title = 'Waiting for data';
  if (active.length) title = down ? `${down} service${down > 1 ? 's need' : ' needs'} attention` : 'All systems operational';

  return (
    <section className={`health ${down ? 'bad' : active.length ? 'good' : ''}`}>
      <div className="ring" style={{ '--percent': percent }}>
        <span>{active.length ? `${percent}%` : '—'}</span>
      </div>
      <div>
        <h2>{title}</h2>
        <p>{up} of {active.length} checked services are up</p>
      </div>
    </section>
  );
}
