const API_PREFIX = '/api';

async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function apiFetch(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_PREFIX}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // required for HttpOnly cookie auth
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    const message = data?.error || data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

