const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

// Keep JWT solely in JS memory (never in localStorage or sessionStorage)
let inMemoryToken = null;

export const setAccessToken = (token) => {
  inMemoryToken = token || null;
};

export const getAccessToken = () => inMemoryToken;

export const buildUrl = (path) => `${API_BASE}${path}`;

export const apiRequest = async (path, options = {}) => {
  const { method = 'GET', body, isFormData = false } = options;

  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildUrl(path), {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.',
  }));

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return payload;
};
