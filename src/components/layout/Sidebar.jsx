import { Link, NavLink } from 'react-router-dom';
import {
  ArrowUpRight, BookOpen, ChevronRight, CircleHelp, Files, LayoutDashboard, Leaf, LogOut, Plus, Settings,
} from 'lucide-react';

import styles from './AppLayout.module.css';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/create', label: 'Create outline', icon: Plus },
  { to: '/outlines', label: 'My Outlines', icon: Files },
];

function navigationClass({ isActive }) {
  return `${styles.navLink} ${isActive ? styles.active : ''}`;
}

function SidebarNavigation({ closeMenu }) {
  return (
    <nav aria-label="Main navigation" className={styles.navigation}>
      {navigation.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={closeMenu}
          className={navigationClass}
        >
          <Icon size={18} strokeWidth={1.7} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function SidebarNote() {
  return (
    <div className={styles.note}>
      <Leaf size={23} strokeWidth={1.4} />
      <p>
        A little more time
        <br />
        <strong>for what matters.</strong>
      </p>
      <span>Thoughtful lessons. Inspired minds.</span>
    </div>
  );
}

function SidebarAccount({ closeMenu, setGuideOpen, initials, profile, logout }) {
  return (
    <div className={styles.sidebarBottom}>
      <SidebarNote />
      <NavLink
        to="/settings"
        onClick={closeMenu}
        className={navigationClass}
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
  );
}

export default function Sidebar({ menuOpen, closeMenu, setGuideOpen, initials, profile, logout }) {
  return (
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
      <SidebarNavigation closeMenu={closeMenu} />
      <SidebarAccount
        closeMenu={closeMenu}
        setGuideOpen={setGuideOpen}
        initials={initials}
        profile={profile}
        logout={logout}
      />
    </aside>
  );
}
