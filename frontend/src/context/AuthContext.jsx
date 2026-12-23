import { createContext, useContext, useEffect, useState } from 'react';
import { api, getSession } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSession);

  const save = (session) => {
    if (session) localStorage.setItem('opspulse_session', JSON.stringify(session));
    else localStorage.removeItem('opspulse_session');
    setUser(session);
  };

  // mode is "login" or "register"
  const signIn = async (mode, form) => save(await api(`/auth/${mode}`, { method: 'POST', body: form }));
  const signInWithGoogle = async (credential) =>
    save(await api('/auth/google', { method: 'POST', body: { credential } }));
  const rename = (name) => save({ ...user, name });
  const signOut = () => save(null);

  useEffect(() => {
    window.addEventListener('session-expired', signOut);
    return () => window.removeEventListener('session-expired', signOut);
  }, []);

  return <AuthContext.Provider value={{ user, signIn, signInWithGoogle, rename, signOut }}>{children}</AuthContext.Provider>;
}
