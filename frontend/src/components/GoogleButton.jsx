import { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
export const googleEnabled = Boolean(CLIENT_ID);

// Draws Google's official button and passes back the signed token
export default function GoogleButton({ onCredential, text = 'continue_with' }) {
  const box = useRef(null);
  const handler = useRef(onCredential);
  handler.current = onCredential;

  useEffect(() => {
    if (!googleEnabled) return undefined;
    const render = () => {
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => handler.current(response.credential),
      });
      window.google.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', width: 300, text });
    };
    if (window.google?.accounts) {
      render();
      return undefined;
    }
    let script = document.getElementById('google-script');
    if (!script) {
      script = document.createElement('script');
      script.id = 'google-script';
      script.src = 'https://accounts.google.com/gsi/client';
      document.head.appendChild(script);
    }
    script.addEventListener('load', render);
    return () => script.removeEventListener('load', render);
  }, [text]);

  return googleEnabled ? <div className="google" ref={box} /> : null;
}
