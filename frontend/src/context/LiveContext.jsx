import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL, getSession } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const LiveContext = createContext({ socket: null, online: false });
export const useLive = () => useContext(LiveContext);

// One shared real-time connection, plus the pop-up alerts
export function LiveProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [online, setOnline] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (!user) return undefined;
    const connection = io(API_URL, { auth: { token: getSession()?.token } });
    connection.on('connect', () => setOnline(true));
    connection.on('disconnect', () => setOnline(false));
    connection.on('alert', (alert) => {
      const id = crypto.randomUUID();
      setToasts((list) => [...list, { ...alert, id }]);
      setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 6000);
    });
    setSocket(connection);
    return () => {
      connection.disconnect();
      setSocket(null);
      setOnline(false);
      setToasts([]);
    };
  }, [user?.token]);

  return (
    <LiveContext.Provider value={{ socket, online }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>)}
      </div>
    </LiveContext.Provider>
  );
}
