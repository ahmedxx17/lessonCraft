import { Check, X } from 'lucide-react';

import styles from './AppLayout.module.css';

export default function WorkspaceToast({ toast, clearToast }) {
  return (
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
  );
}
