const { isSafeUrl } = require('../utils/urlSafety');

const TIMEOUT_MS = 10000;
const MAX_REDIRECTS = 3;

// Visits a URL once and reports whether it is working
async function ping(startUrl) {
  const startedAt = Date.now();
  const result = (isUp, extra) => ({ isUp, responseTime: Date.now() - startedAt, ...extra });
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = startUrl;

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      // Checked on every hop, because a public site can redirect to a private one
      if (!(await isSafeUrl(url))) return result(false, { error: 'Address not reachable or not allowed' });

      const response = await fetch(url, { redirect: 'manual', signal });
      await response.body?.cancel(); // only the status is needed

      const location = response.headers.get('location');
      if (response.status >= 300 && response.status < 400 && location) {
        url = new URL(location, url).href;
        continue;
      }
      const isUp = response.status < 400;
      return result(isUp, {
        statusCode: response.status,
        error: isUp ? undefined : `HTTP ${response.status}`,
      });
    }
    return result(false, { error: 'Too many redirects' });
  } catch (error) {
    const timedOut = error.name === 'TimeoutError';
    return result(false, { error: timedOut ? 'Request timed out' : 'Connection failed' });
  }
}

module.exports = { ping };
