import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

export default function Layout() {
  const { user, signOut } = useAuth();

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand"><Logo /> OpsPulse</Link>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/incidents">Incidents</NavLink>
          <a href={`/status/${user.statusSlug}`} target="_blank" rel="noreferrer">Status page ↗</a>
        </nav>
        <div className="account">
          <span>{user.name}</span>
          <button className="btn ghost" onClick={signOut}>Log out</button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
