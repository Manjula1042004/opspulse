// One bar for each recent check: green is up, red is down
export default function UptimeBars({ history }) {
  const empty = Array.from({ length: Math.max(0, 30 - history.length) });

  return (
    <div className="bars" aria-label={`Last ${history.length} checks`}>
      {empty.map((_, i) => <i key={i} />)}
      {history.map((c) => (
        <i key={c._id} className={c.isUp ? 'up' : 'down'} title={`${new Date(c.createdAt).toLocaleTimeString()} – ${c.responseTime} ms`} />
      ))}
    </div>
  );
}
