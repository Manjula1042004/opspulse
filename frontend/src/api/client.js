export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem('opspulse_session'));
  } catch {
    return null;
  }
};

// One function for every API call, with consistent error messages
export async function api(path, { method = 'GET', body } = {}) {
  const token = getSession()?.token;
  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  const data = await response.json().catch(() => ({}));

  // An expired token sends the user back to the login page
  if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}
