import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage.jsx';
import GoogleButton, { googleEnabled } from '../components/GoogleButton.jsx';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { signIn, signInWithGoogle } = useAuth();
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(mode, form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const google = (credential) => {
    setError('');
    signInWithGoogle(credential).catch((err) => setError(err.message));
  };

  return (
    <div className="auth">
      <section className="hero">
        <Link to="/" className="brand"><Logo /> OpsPulse ← Home</Link>
        <h1>Know your site is down before your users tell you.</h1>
        <p>Automatic checks every minute, incident tracking and a public status page.</p>
        <ul className="features">
          <li><Icon name="bolt" /> Live alerts the moment a site fails</li>
          <li><Icon name="alert" /> Incidents with notes and a clear workflow</li>
          <li><Icon name="globe" /> A status page you can share</li>
        </ul>
      </section>
      <section className="auth-panel">
        <form className="card" onSubmit={submit}>
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          {googleEnabled && (
            <>
              <GoogleButton onCredential={google} />
              <div className="divider">or use email</div>
            </>
          )}
          {isRegister && (
            <label>Name<input name="name" value={form.name} onChange={change} required /></label>
          )}
          <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
          <label>
            Password
            <input name="password" type="password" value={form.password} onChange={change} minLength={isRegister ? 8 : undefined} required />
          </label>
          <ErrorMessage>{error}</ErrorMessage>
          <button className="btn" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
          </button>
          <button type="button" className="link" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
            {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
          </button>
        </form>
      </section>
    </div>
  );
}
