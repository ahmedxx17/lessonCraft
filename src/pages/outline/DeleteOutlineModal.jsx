import { Trash2 } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import styles from './OutlinePage.module.css';

export default function DeleteOutlineModal({ outline, setConfirmDelete, handleDelete }) {
  return (
    <Modal title="Remove this outline?" onClose={() => setConfirmDelete(false)}>
      <p className={styles.confirmText}>
        “{outline.title}” will be removed from your saved outlines in this browser.
      </p>
      <div className={styles.confirmActions}>
        <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
          Keep outline
        </Button>
        <Button variant="danger" onClick={handleDelete}>
          <Trash2 size={14} />
          Delete outline
        </Button>
      </div>
    </Modal>
  );
}
