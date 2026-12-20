import { useEffect, useState } from 'react';

import { api } from '../lib/api';
import { WorkspaceContext } from './WorkspaceContext';

const defaultProfile = {
  name: '',
  email: '',
  school: '',
  subject: '',
  grade: '',
  duration: '',
};

export function WorkspaceProvider({ children }) {
  const [outlines, setOutlines] = useState([]);
  const [profile, setProfile] = useState(defaultProfile);
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [connectionError, setConnectionError] = useState('');
  const [toast, setToast] = useState('');

  function setWorkspace(workspace) {
    setUser(workspace.user);
    setProfile(workspace.user.profile);
    setOutlines(workspace.outlines);
  }

  async function loadWorkspace() {
    setStatus('loading');
    setConnectionError('');
    try {
      const workspace = await api.initialize();
      setWorkspace(workspace);
      setStatus('authenticated');
    } catch (error) {
      setOutlines([]);
      setUser(null);
      setProfile(defaultProfile);
      if (error.status === 401) {
        setStatus('unauthenticated');
      } else {
        setConnectionError('The workspace service is unavailable. Check the server and try again.');
        setStatus('error');
      }
    }
  }

  useEffect(() => {
    loadWorkspace();
  }, []);

  async function authenticate(action, credentials) {
    try {
      await api.request(`/api/auth/${action}`, { method: 'POST', body: credentials });
      const workspace = await api.request('/api/workspace');
      setWorkspace(workspace);
      setStatus('authenticated');
      setConnectionError('');
      return '';
    } catch (error) {
      return error.status ? error.message : 'Could not connect to the workspace service.';
    }
  }

  async function logout() {
    try {
      await api.request('/api/auth/logout', { method: 'POST' });
      api.clearCsrf();
      setOutlines([]);
      setProfile(defaultProfile);
      setUser(null);
      setStatus('unauthenticated');
      setToast('You have signed out.');
      return true;
    } catch {
      setToast('Could not sign out. Check your connection and try again.');
      return false;
    }
  }

  function clearToast() {
    setToast('');
  }

  async function deleteOutline(id) {
    try {
      await api.request(`/api/outlines/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setOutlines((current) => current.filter((outline) => outline.id !== id));
      setToast('Outline removed from your library.');
      return true;
    } catch {
      setToast('Could not remove this outline. Check your connection and try again.');
      return false;
    }
  }

  async function updateProfile(next) {
    const body = {
      name: next.name,
      school: next.school,
      subject: next.subject,
      grade: next.grade,
      duration: next.duration,
    };
    try {
      const result = await api.request('/api/profile', { method: 'PUT', body });
      setProfile((current) => ({ ...current, ...result.profile }));
      setToast('Your preferences have been saved.');
      return true;
    } catch {
      setToast('Could not save your preferences. Check your connection and try again.');
      return false;
    }
  }

  async function generateOutline(selection) {
    try {
      const result = await api.request('/api/generate', { method: 'POST', body: selection });
      setOutlines((current) => [result.outline, ...current]);
      return result.outline;
    } catch (error) {
      setToast(error.status ? error.message : 'Could not generate the outline. Try again.');
      return null;
    }
  }

  return (
    <WorkspaceContext.Provider
      value={{
        outlines,
        profile,
        user,
        status,
        connectionError,
        toast,
        loadWorkspace,
        authenticate,
        logout,
        clearToast,
        deleteOutline,
        updateProfile,
        generateOutline,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
