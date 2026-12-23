import { useEffect, useState } from 'react';

// Light or dark, remembered in the browser
export function useTheme() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('opspulse_theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('opspulse_theme', theme);
  }, [theme]);

  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}
