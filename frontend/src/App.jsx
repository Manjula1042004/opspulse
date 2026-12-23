import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useTheme } from './hooks/useTheme.js';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Incidents from './pages/Incidents.jsx';
import Landing from './pages/Landing.jsx';
import MonitorDetails from './pages/MonitorDetails.jsx';
import Settings from './pages/Settings.jsx';
import StatusPage from './pages/StatusPage.jsx';

export default function App() {
  const { user } = useAuth();
  const [theme, toggleTheme] = useTheme();

  return (
    <Routes>
      <Route path="/status/:slug" element={<StatusPage />} />
      <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage />} />
      {!user && <Route path="/" element={<Landing />} />}
      <Route element={user ? <Layout theme={theme} onToggleTheme={toggleTheme} /> : <Navigate to="/login" />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/monitors/:id" element={<MonitorDetails />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/settings" element={<Settings theme={theme} onToggleTheme={toggleTheme} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
