// Average response time across all services, grouped by minute
export default function TrendChart({ monitors }) {
  const minutes = new Map();
  monitors.flatMap((m) => m.history).forEach((check) => {
    const minute = Math.floor(new Date(check.createdAt).getTime() / 60000);
    const group = minutes.get(minute) || { total: 0, count: 0 };
    minutes.set(minute, { total: group.total + check.responseTime, count: group.count + 1 });
  });
  const points = [...minutes].sort((a, b) => a[0] - b[0]).slice(-30)
    .map(([minute, g]) => ({ minute, ms: Math.round(g.total / g.count) }));

  if (points.length < 2) return <p className="empty muted">The chart appears after two minutes of checks.</p>;

  const max = Math.max(...points.map((p) => p.ms), 100) * 1.15;
  const x = (i) => (i / (points.length - 1)) * 600;
  const y = (ms) => 200 - (ms / max) * 190;
  // Smooth curve: each segment bends halfway between two points
  const line = points.reduce((path, p, i) => {
    if (!i) return `M0 ${y(p.ms)}`;
    const middle = (x(i - 1) + x(i)) / 2;
    return `${path} C${middle} ${y(points[i - 1].ms)} ${middle} ${y(p.ms)} ${x(i)} ${y(p.ms)}`;
  }, '');

  return (
    <figure className="trend">
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Average response time">
        <defs>
          <linearGradient id="trend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.4" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[50, 100, 150].map((g) => <line key={g} x1="0" y1={g} x2="600" y2={g} />)}
        <path d={`${line} L600 200 L0 200 Z`} fill="url(#trend)" />
        <path d={line} className="stroke" />
      </svg>
      <figcaption className="row between muted">
        <span>{new Date(points[0].minute * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        <span>Latest: {points.at(-1).ms} ms</span>
        <span>{new Date(points.at(-1).minute * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </figcaption>
    </figure>
  );
}
