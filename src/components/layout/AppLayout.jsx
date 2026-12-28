import { useEffect, useState } from 'react';

import { Outlet, useLocation } from 'react-router-dom';

import { useWorkspace } from '@/context/useWorkspace';
import { getInitials } from '@/lib/format';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import WorkspaceToast from './WorkspaceToast';
import GettingStartedModal from './GettingStartedModal';

import styles from './AppLayout.module.css';

function getPageLabel(pathname) {
  if (pathname === '/') return 'Overview';
  if (pathname === '/create') return 'Create outline';
  if (pathname === '/settings') return 'Settings';
  if (pathname === '/outlines' || pathname === '/outlines/') return 'My Outlines';
  if (pathname.startsWith('/outlines/')) return 'Outline details';
  return 'Page not found';
}

export default function AppLayout() {
  const { profile, toast, toastType, clearToast, logout } = useWorkspace();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const pageLabel = getPageLabel(pathname);
  const initials = getInitials(profile.name);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${pageLabel} · LessonCraft`;
  }, [pathname, pageLabel]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className={styles.app}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>
      {menuOpen && (
        <button
          className={styles.backdrop}
          onClick={closeMenu}
          aria-label="Close navigation"
        />
      )}
      <Sidebar
        menuOpen={menuOpen}
        closeMenu={closeMenu}
        setGuideOpen={setGuideOpen}
        initials={initials}
        profile={profile}
        logout={logout}
      />
      <div className={styles.workspace}>
        <Topbar
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          pageLabel={pageLabel}
          setGuideOpen={setGuideOpen}
          initials={initials}
        />
        <main id="main-content" className={styles.main} tabIndex={-1}>
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <span>Made for the people who shape tomorrow.</span>
          <span>LessonCraft © {new Date().getFullYear()}</span>
        </footer>
      </div>
      <WorkspaceToast toast={toast} type={toastType} clearToast={clearToast} />
      {guideOpen && (
        <GettingStartedModal setGuideOpen={setGuideOpen} />
      )}
    </div>
  );
}
