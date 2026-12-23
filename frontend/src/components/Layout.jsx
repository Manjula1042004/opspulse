import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLive } from '../context/LiveContext.jsx';
import CommandPalette from './CommandPalette.jsx';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';

export default function Layout({ theme, onToggleTheme }) {
  const { user, signOut } = useAuth();
  const { online } = useLive();
  const [searching, setSearching] = useState(false);

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to="/" className="brand"><Logo /> OpsPulse</Link>
        <button type="button" className="search-button" onClick={() => setSearching(true)}>Search <kbd>Ctrl K</kbd></button>
        <nav>
          <NavLink to="/" end><Icon name="dashboard" /> Dashboard</NavLink>
          <NavLink to="/incidents"><Icon name="alert" /> Incidents</NavLink>
          <NavLink to="/settings"><Icon name="settings" /> Settings</NavLink>
          <a href={`/status/${user.statusSlug}`} target="_blank" rel="noreferrer"><Icon name="globe" /> Status page ↗</a>
        </nav>
        <div className="account">
          <span className={`live ${online ? 'on' : ''}`}>{online ? 'Live updates on' : 'Reconnecting…'}</span>
          <div className="profile">
            <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
            <strong>{user.name}</strong>
          </div>
          <div className="row">
            <button className="btn ghost icon" onClick={onToggleTheme} aria-label="Toggle light or dark mode" title="Light or dark mode">
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
            <button className="btn ghost grow" onClick={signOut}><Icon name="logout" size={16} /> Log out</button>
          </div>
        </div>
      </aside>
      <main className="container">
        <Outlet />
      </main>
      <CommandPalette open={searching} setOpen={setSearching} />
    </div>
  );
}
