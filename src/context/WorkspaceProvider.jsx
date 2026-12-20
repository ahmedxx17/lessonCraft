import { useEffect, useState } from 'react';

import { authService } from '@/lib/authService';
import { workspaceService } from '@/lib/workspaceService';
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

  function resetWorkspace() {
    setOutlines([]);
    setUser(null);
    setProfile(defaultProfile);
  }

  async function loadWorkspace() {
    setStatus('loading');
    setConnectionError('');
    try {
      const workspace = await workspaceService.initialize();
      setWorkspace(workspace);
      setStatus('authenticated');
    } catch (error) {
      resetWorkspace();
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
      await authService.authenticate(action, credentials);
      const workspace = await workspaceService.load();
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
      await authService.logout();
      resetWorkspace();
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
      await workspaceService.deleteOutline(id);
      setOutlines((current) => current.filter((outline) => outline.id !== id));
      setToast('Outline removed from your library.');
      return true;
    } catch {
      setToast('Could not remove this outline. Check your connection and try again.');
      return false;
    }
  }

  async function updateProfile(next) {
    try {
      const result = await workspaceService.updateProfile(next);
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
      const result = await workspaceService.generateOutline(selection);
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
