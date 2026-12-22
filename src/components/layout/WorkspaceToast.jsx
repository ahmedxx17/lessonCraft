import { Check, CircleAlert, X } from 'lucide-react';

import styles from './AppLayout.module.css';

export default function WorkspaceToast({ toast, type = 'success', clearToast }) {
  const Icon = type === 'error' ? CircleAlert : Check;

  return (
    <div className={styles.toastRegion} role="status" aria-live="polite">
      {toast && (
        <div className={styles.toast}>
          <Icon size={18} />
          {toast}
          <button type="button" onClick={clearToast} aria-label="Dismiss notification">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
