import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
  const navigate = useNavigate();
  const [outlines, setOutlines] = useState([]);
  const [user, setUser] = useState(null);
  const profile = user?.profile ?? defaultProfile;
  const [status, setStatus] = useState('loading');
  const [connectionError, setConnectionError] = useState('');
  const [notification, setNotification] = useState(null);

  function showToast(message, type = 'success') {
    setNotification({ message, type });
  }

  function setWorkspace(workspace) {
    setUser(workspace.user);
    setOutlines(workspace.outlines);
  }

  function resetWorkspace() {
    setOutlines([]);
    setUser(null);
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
      showToast('You have signed out.');
      navigate('/', { replace: true });
      return true;
    } catch {
      showToast('Could not sign out. Check your connection and try again.', 'error');
      return false;
    }
  }

  function clearToast() {
    setNotification(null);
  }

  async function deleteOutline(id) {
    try {
      await workspaceService.deleteOutline(id);
      setOutlines((current) => current.filter((outline) => outline.id !== id));
      showToast('Outline removed from your library.');
      return true;
    } catch {
      showToast('Could not remove this outline. Check your connection and try again.', 'error');
      return false;
    }
  }

  async function updateProfile(next) {
    try {
      const result = await workspaceService.updateProfile(next);
      setUser((current) => current && ({
        ...current,
        profile: { ...current.profile, ...result.profile },
      }));
      showToast('Your preferences have been saved.');
      return true;
    } catch {
      showToast('Could not save your preferences. Check your connection and try again.', 'error');
      return false;
    }
  }

  async function generateOutline(selection) {
    try {
      const result = await workspaceService.generateOutline(selection);
      setOutlines((current) => [result.outline, ...current]);
      return result.outline;
    } catch (error) {
      showToast(error.status ? error.message : 'Could not generate the outline. Try again.', 'error');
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
        toast: notification?.message ?? '',
        toastType: notification?.type,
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
