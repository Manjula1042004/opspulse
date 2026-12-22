import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL, api, getSession } from '../api/client.js';

// Loads data, then reloads whenever the server says something changed
export function useLiveData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setData(await api(path));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [path]);

  useEffect(() => {
    setData(null);
    reload();
    const socket = io(API_URL, { auth: { token: getSession()?.token } });
    socket.on('changed', reload);
    socket.on('connect', reload); // catch up after a lost connection
    return () => socket.disconnect();
  }, [reload]);

  return { data, error, reload };
}
