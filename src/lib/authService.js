import { api } from './api';

export const authService = {
  authenticate(action, credentials) {
    return api.request(`/api/auth/${action}`, { method: 'POST', body: credentials });
  },

  async logout() {
    await api.request('/api/auth/logout', { method: 'POST' });
    api.clearCsrf();
  },
};
