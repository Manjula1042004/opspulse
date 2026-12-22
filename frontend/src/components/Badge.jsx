export default function Badge({ status }) {
  return <span className={`badge ${status.toLowerCase()}`}>{status}</span>;
}
