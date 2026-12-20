let csrfToken = '';

async function request(path, { method = 'GET', body } = {}, refreshCsrf = true) {
  const headers = { Accept: 'application/json' };
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);

  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (mutating) {
    if (!csrfToken) await request('/api/auth/csrf');
    headers['X-CSRF-Token'] = csrfToken;
  }

  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json();
  if (data?.csrfToken) csrfToken = data.csrfToken;

  if (response.status === 403 && mutating && refreshCsrf) {
    csrfToken = '';
    await request('/api/auth/csrf');
    return request(path, { method, body }, false);
  }

  if (!response.ok) {
    const error = new Error(data?.error || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  initialize() {
    return request('/api/auth/csrf').then(() => request('/api/workspace'));
  },
  request,
  clearCsrf() {
    csrfToken = '';
  },
};