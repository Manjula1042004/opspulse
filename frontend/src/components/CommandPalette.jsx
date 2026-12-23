import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import Modal from './Modal.jsx';

const PAGES = [['Dashboard', '/'], ['Incidents', '/incidents'], ['Settings', '/settings']];

// Press Ctrl+K to jump to any page or monitor
export default function CommandPalette({ open, setOpen }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [monitors, setMonitors] = useState([]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    api('/monitors').then(setMonitors).catch(() => setMonitors([]));
  }, [open]);

  if (!open) return null;

  const items = [...PAGES, ...monitors.map((m) => [m.name, `/monitors/${m._id}`])]
    .filter(([label]) => label.toLowerCase().includes(query.toLowerCase()));
  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <Modal title="Quick search" onClose={() => setOpen(false)}>
      <form onSubmit={(e) => { e.preventDefault(); if (items[0]) go(items[0][1]); }}>
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a page or monitor name" aria-label="Search" />
      </form>
      <div className="palette">
        {items.map(([label, path]) => <button key={path} type="button" onClick={() => go(path)}>{label}<span>→</span></button>)}
        {!items.length && <p className="muted">Nothing found.</p>}
      </div>
    </Modal>
  );
}
