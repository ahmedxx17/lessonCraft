import { subjectColors } from '../../data/curriculum';

import styles from './SubjectBadge.module.css';

export default function SubjectBadge({ subject }) {
  return (
    <span className={`${styles.badge} ${styles[subjectColors[subject] || 'green']}`}>
      {subject}
    </span>
  );
}
