import { Check } from 'lucide-react';

import { grades } from '@/lib/lesson';

import styles from './CreateOutlinePage.module.css';

export default function GradeSelector({ selection, updateSelection }) {
  return (
    <fieldset className={styles.gradeGroup}>
      <legend>
        <span className={styles.step}>01</span>Choose your class
      </legend>
      <div className={styles.grades}>
        {grades.map((grade) => (
          <label
            className={`${styles.grade} ${selection.grade === grade ? styles.gradeSelected : ''}`}
            key={grade}
          >
            <input
              type="radio"
              name="grade"
              value={grade}
              checked={selection.grade === grade}
              onChange={() => updateSelection('grade', grade)}
            />
            <span>
              Grade <strong>{grade}</strong>
            </span>
            {selection.grade === grade && <Check size={15} />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
