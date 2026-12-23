// A small SVG area chart, so no chart library is needed
export default function ResponseChart({ checks }) {
  if (checks.length < 2) return <p className="muted">The chart appears after two checks.</p>;

  const max = Math.max(...checks.map((c) => c.responseTime), 100);
  const x = (i) => (i / (checks.length - 1)) * 600;
  const y = (ms) => 150 - (ms / max) * 135;
  const points = checks.map((c, i) => `${x(i)},${y(c.responseTime)}`).join(' ');

  return (
    <figure className="chart">
      <svg viewBox="-6 0 612 160" role="img" aria-label="Response time of recent checks">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[15, 60, 105, 150].map((line) => <line key={line} x1="0" y1={line} x2="600" y2={line} className="axis" />)}
        <polygon points={`0,150 ${points} 600,150`} fill="url(#area)" />
        <polyline points={points} className="line" />
        {checks.map((c, i) => (
          <circle key={c._id} cx={x(i)} cy={y(c.responseTime)} r="3.5" className={c.isUp ? 'dot' : 'dot failed'}>
            <title>{`${new Date(c.createdAt).toLocaleTimeString()} – ${c.responseTime} ms${c.error ? ` – ${c.error}` : ''}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption>Last {checks.length} checks · peak {max} ms · red dots are failures</figcaption>
    </figure>
  );
}
