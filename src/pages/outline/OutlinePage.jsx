import { useState } from 'react';

import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Trash2 } from 'lucide-react';

import { useWorkspace } from '../../context/useWorkspace';
import { formatDate } from '../../lib/format';
import OutlineDocument from '../../components/outlines/OutlineDocument';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import PageHeading from '../../components/ui/PageHeading';

import styles from './OutlinePage.module.css';

export default function OutlinePage() {
  const { outlineId } = useParams();
  const navigate = useNavigate();
  const { outlines, deleteOutline } = useWorkspace();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const outline = outlines.find((item) => item.id === outlineId);

  if (!outline)
    return (
      <EmptyState
        title="This outline isn’t in your library."
        description="It may have been removed or saved in another browser. Return to the overview to explore recent outlines."
        actionTo="/"
        actionLabel="Back to overview"
      />
    );

  async function handleDelete() {
    const deleted = await deleteOutline(outline.id);
    if (deleted) navigate('/');
    else setConfirmDelete(false);
  }

  const selection = {
    grade: outline.grade,
    subject: outline.subject,
    topic: outline.title,
    subtopics: outline.subtopics,
    duration: String(outline.duration),
    instructions: outline.instructions || '',
  };

  return (
    <>
      <div>
        <Button to="/" variant="ghost" size="small" className={styles.back}>
          <ArrowLeft size={14} />
          Back to overview
        </Button>
        <PageHeading
          eyebrow="ONE GOOD IDEA, READY TO TEACH"
          title="Your lesson, all laid out."
          description={`Saved ${formatDate(outline.createdAt)} · Available in this browser`}
        />
      </div>
      <div className={styles.layout}>
        <OutlineDocument outline={outline} />
        <aside className={styles.sidebar}>
          <div className={styles.actions}>
            <h2>Make it classroom ready</h2>
            <p>Take a moment to review your outline and add your own teaching touch.</p>
            <Button to="/create" state={{ selection }} variant="secondary">
              <Copy size={15} />
              Create a similar outline
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirmDelete(true)}
              className={styles.deleteButton}
            >
              <Trash2 size={14} />
              Delete outline
            </Button>
          </div>
          <div className={styles.notes}>
            <h2>A note on this outline</h2>
            <p>
              Review this draft against your curriculum and adapt it to your students
              before teaching.
            </p>
            <span>YOUR CLASSROOM. YOUR EXPERTISE.</span>
          </div>
        </aside>
      </div>
      {confirmDelete && (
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
      )}
    </>
  );
}
