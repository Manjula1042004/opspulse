import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useLive } from '../context/LiveContext.jsx';

// Loads data, then reloads whenever the server says something changed
export function useLiveData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { socket } = useLive();
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    latestRequest.current += 1;
    const requestId = latestRequest.current;
    try {
      const result = await api(path);
      if (requestId !== latestRequest.current) return; // a newer request replaced this one
      setData(result);
      setError('');
    } catch (err) {
      if (requestId === latestRequest.current) setError(err.message);
    }
  }, [path]);

  useEffect(() => {
    setData(null);
    reload();
  }, [reload]);

  useEffect(() => {
    if (!socket) return undefined;
    socket.on('changed', reload);
    socket.on('connect', reload); // catch up after a lost connection
    return () => {
      socket.off('changed', reload);
      socket.off('connect', reload);
    };
  }, [socket, reload]);

  return { data, error, reload };
}