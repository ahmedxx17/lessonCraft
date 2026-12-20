import { Link } from 'react-router-dom';
import { ChevronRight, CircleHelp, Menu, X } from 'lucide-react';

import styles from './AppLayout.module.css';

export default function Topbar({ menuOpen, setMenuOpen, pageLabel, setGuideOpen, initials }) {
  return (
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
  );
}
