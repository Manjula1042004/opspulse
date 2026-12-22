import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Incidents from './pages/Incidents.jsx';
import MonitorDetails from './pages/MonitorDetails.jsx';
import StatusPage from './pages/StatusPage.jsx';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/status/:slug" element={<StatusPage />} />
      <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage />} />
      <Route element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/monitors/:id" element={<MonitorDetails />} />
        <Route path="/incidents" element={<Incidents />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
