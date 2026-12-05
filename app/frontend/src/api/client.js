const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    const err = new Error(text || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  health: () => request('/health'),
  authStatus: () => request('/auth/status'),
  login: (code) => request('/auth/login', { method: 'POST', body: JSON.stringify({ code }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  dashboard: () => request('/dashboard'),
  importJson: (data) => request('/import/json', { method: 'POST', body: JSON.stringify(data) }),
  listEntries: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.exercise_id) qs.set('exercise_id', params.exercise_id);
    if (params.chapter_id) qs.set('chapter_id', params.chapter_id);
    if (params.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();
    return request(`/entries${q ? `?${q}` : ''}`);
  },
  getEntry: (id) => request(`/entries/${id}`),
  createEntry: (data) => request('/entries', { method: 'POST', body: JSON.stringify(data) }),
  updateEntry: (id, data) => request(`/entries/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEntry: (id) => request(`/entries/${id}`, { method: 'DELETE' }),
  compareEntries: (a, b) => request(`/entries/compare?a=${a}&b=${b}`),
};
