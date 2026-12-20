import { useEffect, useState } from 'react';

import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from 'lucide-react';

import { useWorkspace } from '../../context/useWorkspace';
import { getInitials } from '../../lib/format';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

import styles from './AppLayout.module.css';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/create', label: 'Create outline', icon: Plus },
];

function getPageLabel(pathname) {
  if (pathname === '/') return 'Overview';
  if (pathname === '/create') return 'Create outline';
  if (pathname === '/settings') return 'Settings';
  if (pathname.startsWith('/outlines/')) return 'Outline details';
  return 'Page not found';
}

export default function AppLayout() {
  const { profile, toast, clearToast, logout } = useWorkspace();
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
      <aside
        id="workspace-navigation"
        className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}
      >
        <Link
          to="/"
          className={styles.brand}
          onClick={closeMenu}
          aria-label="LessonCraft home"
        >
          <span className={styles.brandIcon}>
            <BookOpen size={22} strokeWidth={1.6} />
          </span>
          <span>
            LessonCraft<span className={styles.brandDot}>.</span>
          </span>
        </Link>
        <p className={styles.workspaceLabel}>TEACHER WORKSPACE</p>
        <nav aria-label="Main navigation" className={styles.navigation}>
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`
              }
            >
              <Icon size={18} strokeWidth={1.7} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.note}>
            <Leaf size={23} strokeWidth={1.4} />
            <p>
              A little more time
              <br />
              <strong>for what matters.</strong>
            </p>
            <span>Thoughtful lessons. Inspired minds.</span>
          </div>
          <NavLink
            to="/settings"
            onClick={closeMenu}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <Settings size={18} strokeWidth={1.7} />
            Settings
          </NavLink>
          <button
            className={styles.helpLink}
            onClick={() => {
              closeMenu();
              setGuideOpen(true);
            }}
          >
            <CircleHelp size={18} strokeWidth={1.7} />
            Help & getting started
            <ArrowUpRight size={14} />
          </button>
          <Link className={styles.profile} to="/settings" onClick={closeMenu}>
            <span className={styles.avatar}>{initials}</span>
            <span className={styles.profileText}>
              <strong>{profile.name || 'Your profile'}</strong>
              <span>Your personal workspace</span>
            </span>
            <ChevronRight size={15} />
          </Link>
          <button className={styles.helpLink} onClick={() => void logout()}>
            <LogOut size={18} strokeWidth={1.7} />
            Sign out
          </button>
        </div>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button
              className={styles.menuButton}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="workspace-navigation"
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <span>Workspace</span>
            <ChevronRight size={12} />
            <strong>{pageLabel}</strong>
          </div>
          <div className={styles.topbarActions}>
            <span className={styles.demoLabel}>
              <span />
              Private workspace
            </span>
            <button
              className={styles.iconButton}
              onClick={() => setGuideOpen(true)}
              aria-label="Open getting started guide"
            >
              <CircleHelp size={18} strokeWidth={1.7} />
            </button>
            <Link
              to="/settings"
              className={styles.smallAvatar}
              aria-label="Open profile settings"
            >
              {initials}
            </Link>
          </div>
        </header>
        <main id="main-content" className={styles.main} tabIndex={-1}>
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <span>Made for the people who shape tomorrow.</span>
          <span>LessonCraft © {new Date().getFullYear()}</span>
        </footer>
      </div>
      <div className={styles.toastRegion} role="status" aria-live="polite">
        {toast && (
          <div className={styles.toast}>
            <Check size={18} />
            {toast}
            <button type="button" onClick={clearToast} aria-label="Dismiss notification">
              <X size={16} />
            </button>
          </div>
        )}
      </div>
      {guideOpen && (
        <Modal title="A good place to begin" onClose={() => setGuideOpen(false)}>
          <ol className={styles.guide}>
            <li>
              <strong>Choose your lesson.</strong>
              <span>
                Select Grade 9 or 10, a subject, a topic, and the subtopics you want to
                cover.
              </span>
            </li>
            <li>
              <strong>Explore the form.</strong>
              <span>
                Choose a duration, add teaching notes, and generate a draft for review.
              </span>
            </li>
            <li>
              <strong>Set your preferences.</strong>
              <span>
                Open Settings to add your profile and choose your preferred class,
                subject, and lesson duration.
              </span>
            </li>
          </ol>
          <p className={styles.guideNote}>
            This frontend uses sample lesson content. Your preferences are stored in this
            browser, ready for your next visit.
          </p>
          <Button to="/create" onClick={() => setGuideOpen(false)}>
            Create an outline
            <ArrowUpRight size={16} />
          </Button>
        </Modal>
      )}
    </div>
  );
}
