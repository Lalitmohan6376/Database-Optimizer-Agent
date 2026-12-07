const ENV_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

function buildCandidateUrls(endpoint) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const cleanPath = path.replace(/^\/api/, '');

  if (ENV_API_URL) {
    return [`${ENV_API_URL}${cleanPath}`];
  }

  const urls = [`/api${cleanPath}`];
  if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    urls.push(`http://127.0.0.1:8000${cleanPath}`);
  }
  return urls;
}

export async function apiFetch(endpoint, options = {}) {
  const urls = buildCandidateUrls(endpoint);
  let lastError = null;

  for (const url of urls) {
    try {
      const res = await fetch(url, options);
      if (!res.ok && urls.length > 1 && url.startsWith('/api') && (res.status === 404 || res.status >= 500)) {
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Failed to reach backend API');
}

export function getApiDownloadUrl(type) {
  const endpoint = type === 'sql' ? '/download-sql' : '/download-db';
  return buildCandidateUrls(endpoint)[0];
}
