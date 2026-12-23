import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../context/LiveContext.jsx';
import Logo from './Logo.jsx';

export default function Layout({ theme, onToggleTheme }) {
  const { user, signOut } = useAuth();
  const { online } = useLive();

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to="/" className="brand"><Logo /> OpsPulse</Link>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/incidents">Incidents</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          <a href={`/status/${user.statusSlug}`} target="_blank" rel="noreferrer">Status page ↗</a>
        </nav>
        <div className="account">
          <span className={`live ${online ? 'on' : ''}`}>{online ? 'Live' : 'Reconnecting…'}</span>
          <strong>{user.name}</strong>
          <button className="btn ghost" onClick={onToggleTheme}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
          <button className="btn ghost" onClick={signOut}>Log out</button>
        </div>
      </aside>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
