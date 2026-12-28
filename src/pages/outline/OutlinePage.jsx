import { useState } from 'react';

import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Printer, Trash2 } from 'lucide-react';

import { selectionFromOutline } from '@/lib/lesson';
import { useWorkspace } from '@/context/useWorkspace';
import { formatDate } from '@/lib/format';
import OutlineDocument from '@/components/outlines/OutlineDocument';
import { Button, EmptyState, PageHeading } from '@/components/ui';
import DeleteOutlineModal from './DeleteOutlineModal';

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
        description="It may have been deleted or saved to a different account. Return to the overview to explore recent outlines."
        actionTo="/"
        actionLabel="Back to overview"
      />
    );

  async function handleDelete() {
    const deleted = await deleteOutline(outline.id);
    if (deleted) navigate('/');
    else setConfirmDelete(false);
  }

  const selection = selectionFromOutline(outline);

  return (
    <>
      <div className={styles.pageHeader}>
        <Button to="/" variant="ghost" size="small" className={styles.back}>
          <ArrowLeft size={14} />
          Back to overview
        </Button>
        <PageHeading
          eyebrow="ONE GOOD IDEA, READY TO TEACH"
          title="Your lesson, all laid out."
          description={`Saved to your account on ${formatDate(outline.createdAt)}`}
        >
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
            Print / Save as PDF
          </Button>
        </PageHeading>
      </div>
      <div className={styles.layout} data-print-outline>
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
        <DeleteOutlineModal
          outline={outline}
          setConfirmDelete={setConfirmDelete}
          handleDelete={handleDelete}
        />
      )}
    </>
  );
}
