import { api } from './api';

function load() {
  return api.request('/api/workspace');
}

export const workspaceService = {
  initialize() {
    return api.request('/api/auth/csrf').then(load);
  },

  load,

  deleteOutline(id) {
    return api.request(`/api/outlines/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  updateProfile({ name, school, subject, grade, duration }) {
    return api.request('/api/profile', {
      method: 'PUT',
      body: { name, school, subject, grade, duration },
    });
  },

  generateOutline(selection) {
    return api.request('/api/generate', { method: 'POST', body: selection });
  },
};
