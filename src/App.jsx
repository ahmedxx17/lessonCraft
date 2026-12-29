import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import AppLayout from './components/layout/AppLayout';
import { useWorkspace } from './context/useWorkspace';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/dashboard/DashboardPage';
import CreateOutlinePage from './pages/create/CreateOutlinePage';
import LibraryPage from './pages/library/LibraryPage';
import OutlinePage from './pages/outline/OutlinePage';
import SettingsPage from './pages/settings/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const { user, status, connectionError, loadWorkspace } = useWorkspace();
  const { pathname } = useLocation();

  if (!user && pathname === '/') return <HomePage />;
  if (status === 'loading') return <AuthPage initializing />;
  if (status === 'error') {
    return <AuthPage connectionError={connectionError} onRetry={loadWorkspace} />;
  }
  if (!user) return <AuthPage />;

  return (
    <Routes>
      <Route path="login" element={<Navigate to="/" replace />} />
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="create" element={<CreateOutlinePage />} />
        <Route path="outlines" element={<LibraryPage />} />
        <Route path="outlines/:outlineId" element={<OutlinePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
