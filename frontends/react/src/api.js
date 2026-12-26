const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'https://oquvchilar-production.up.railway.app/api'
).replace(/\/+$/, '');

function csrfToken() {
  const item = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('csrftoken='));
  return item ? decodeURIComponent(item.slice('csrftoken='.length)) : '';
}

export async function api(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';
  if (!['GET', 'HEAD', 'OPTIONS'].includes(options.method || 'GET')) {
    headers['X-CSRFToken'] = csrfToken();
  }
  const response = await fetch(`${API_BASE}/${String(path).replace(/^\/+/, '')}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.detail
      || (body && typeof body === 'object' ? Object.values(body).flat().join(' ') : '');
    throw new Error(message || `So‘rov bajarilmadi (${response.status})`);
  }
  return body;
}

export function money(value) {
  return `${Number(value).toLocaleString('uz-UZ')} so‘m`;
}
