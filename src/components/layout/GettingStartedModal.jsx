import { ArrowUpRight } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import styles from './AppLayout.module.css';

export default function GettingStartedModal({ setGuideOpen }) {
  return (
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
  );
}
