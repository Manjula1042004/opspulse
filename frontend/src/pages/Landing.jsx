import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';

const STEPS = [
  ['globe', 'Add a website', 'Enter a name and URL, and choose how often to check it.'],
  ['bolt', 'We check it', 'OpsPulse visits the site and records the status and response time.'],
  ['alert', 'Incident opens', 'After 3 failures in a row, you see an alert and an incident.'],
  ['up', 'Fix and recover', 'Acknowledge it, add notes, and it resolves when the site returns.'],
];

const FEATURES = [
  ['bolt', 'Live updates', 'The dashboard changes without refreshing the page.'],
  ['monitor', 'Uptime history', 'Coloured bars, uptime percentage and response-time charts.'],
  ['alert', 'Team alerts', 'Send messages to Discord or Slack with a webhook.'],
  ['globe', 'Status page', 'Share service health without exposing your URLs.'],
];

// The frames of the sample demo: [label, state, message]
const DEMO = [
  ['UP', 'up', 'shop.example.com responded in 182 ms'],
  ['1 of 3', 'paused', 'First failure: HTTP 500. Checking again.'],
  ['2 of 3', 'paused', 'Second failure. Still confirming.'],
  ['DOWN', 'down', 'Third failure: incident opened and alert sent'],
  ['UP', 'up', 'Site recovered: incident resolved automatically'],
];

function Demo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % DEMO.length), 2000);
    return () => clearInterval(timer);
  }, []);

  const [label, state, message] = DEMO[step];

  return (
    <div className="demo card">
      <p className="muted">Sample demo, not live data</p>
      <div className="row between">
        <h3>My shop</h3>
        <span className={`badge ${state}`}>{label}</span>
      </div>
      <div className="bars">
        {Array.from({ length: 24 }, (_, i) => <i key={i} className="up" />)}
        {DEMO.map(([name, kind], i) => <i key={`${name}-${i}`} className={i > step ? '' : kind === 'up' ? 'up' : 'down'} />)}
      </div>
      <p className={`demo-message ${state}`} key={step}>{message}</p>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <span className="brand"><Logo /> OpsPulse</span>
        <nav className="row">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <Link to="/login" className="btn ghost">Log in</Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div>
          <h1>Know your site is down <em>before your users do.</em></h1>
          <p>Uptime monitoring and incident management in one simple dashboard.</p>
          <div className="row wrap">
            <Link to="/login?mode=register" className="btn big">Start monitoring →</Link>
            <a href="#how" className="btn ghost big">See how it works ↓</a>
          </div>
        </div>
        <Demo />
      </section>

      <section id="how" className="landing-section">
        <h2>How it works</h2>
        <ol className="flow">
          {STEPS.map(([icon, title, text]) => (
            <li key={title} className="card">
              <i className="stat-icon"><Icon name={icon} /></i>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="features" className="landing-section">
        <h2>Features</h2>
        <div className="grid feature-grid">
          {FEATURES.map(([icon, title, text]) => (
            <article key={title} className="card">
              <i className="stat-icon"><Icon name={icon} /></i>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-cta">
        <h2>Add your first website in a minute</h2>
        <Link to="/login?mode=register" className="btn big">Create an account →</Link>
      </footer>
    </div>
  );
}
