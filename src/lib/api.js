let csrfToken = '';

async function readResponse(response) {
  if (response.status === 204) return null;
  if (response.ok) return response.json();

  const text = (await response.text()).trim();
  try {
    return JSON.parse(text);
  } catch {
    const plainText = response.headers.get('content-type')?.includes('text/plain');
    if (plainText && text && !text.startsWith('<')) return { error: text };
    return { error: response.statusText || 'The request could not be completed.' };
  }
}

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
  const data = await readResponse(response);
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
  request,
  clearCsrf() {
    csrfToken = '';
  },
};