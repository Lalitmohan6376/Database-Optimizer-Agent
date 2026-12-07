const ENV_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const RENDER_BACKEND_URL = 'https://database-optimizer-agent.onrender.com';

function isLocalhost() {
  if (typeof window === 'undefined') return false;
  return ['localhost', '127.0.0.1'].includes(window.location.hostname);
}

function buildCandidateUrls(endpoint) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const cleanPath = path.replace(/^\/api/, '');

  if (ENV_API_URL) {
    return [`${ENV_API_URL}${cleanPath}`];
  }

  if (isLocalhost()) {
    return [`/api${cleanPath}`, `http://127.0.0.1:8000${cleanPath}`];
  }

  // In deployed production (e.g. Vercel), call Render directly to avoid Vercel's 10s proxy timeout
  return [`${RENDER_BACKEND_URL}${cleanPath}`];
}

export async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { _rawText: text };
  }
}

export async function apiFetch(endpoint, options = {}) {
  const { timeoutMs = 70000, retries = 1, onRetry, ...fetchOptions } = options;
  const urls = buildCandidateUrls(endpoint);
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    for (const url of urls) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal,
        });
        clearTimeout(timer);

        // If local proxy isn't active, try fallback candidate
        if (!res.ok && urls.length > 1 && url.startsWith('/api') && (res.status === 404 || res.status >= 500)) {
          continue;
        }

        // Handle Render cold-start 502/503/504 by retrying once automatically
        if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
          onRetry?.('Backend server is waking up from sleep, retrying...');
          await new Promise((r) => setTimeout(r, 2500));
          break;
        }

        return res;
      } catch (err) {
        clearTimeout(timer);
        if (err.name === 'AbortError') {
          lastError = new Error('Request timed out. The server may be waking up—please try again.');
        } else {
          lastError = err;
        }
      }
    }

    if (attempt < retries && lastError) {
      onRetry?.('Reconnecting to backend server...');
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  throw lastError || new Error('Unable to connect to the backend server.');
}

export async function apiJson(endpoint, options = {}) {
  const res = await apiFetch(endpoint, options);
  const data = await parseJsonSafe(res);

  if (!res.ok) {
    const serverMsg =
      data?.error ||
      data?.detail ||
      (data?._rawText && data._rawText.length < 180 ? data._rawText : null) ||
      `Server returned HTTP ${res.status}`;
    throw new Error(serverMsg);
  }

  if (data?._rawText !== undefined) {
    throw new Error('Server returned an unexpected non-JSON response. Please retry in a few seconds.');
  }

  return data;
}

export function getApiDownloadUrl(type) {
  const endpoint = type === 'sql' ? '/download-sql' : '/download-db';
  return buildCandidateUrls(endpoint)[0];
}
