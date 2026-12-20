import { BookOpen } from 'lucide-react';

import Button from './Button';

import styles from './EmptyState.module.css';

export default function EmptyState({ title, description, actionLabel, actionTo }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>
        <BookOpen size={25} strokeWidth={1.5} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {actionTo && <Button to={actionTo}>{actionLabel}</Button>}
    </div>
  );
}
