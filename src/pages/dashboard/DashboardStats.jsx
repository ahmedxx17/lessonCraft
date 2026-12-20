import { BookOpen, Clock3, Files } from 'lucide-react';

import styles from './DashboardPage.module.css';

function summarizeOutlines(outlines) {
  const exploredSubjects = [];
  let totalMinutes = 0;

  // Count each subject once and add up the planned lesson time.
  for (const outline of outlines) {
    totalMinutes += outline.duration;
    if (!exploredSubjects.includes(outline.subject)) {
      exploredSubjects.push(outline.subject);
    }
  }

  const subjectCount = exploredSubjects.length;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { subjectCount, hours, minutes };
}

export default function DashboardStats({ outlines }) {
  const { subjectCount, hours, minutes } = summarizeOutlines(outlines);
  const stats = [
    {
      label: 'Saved outlines',
      value: String(outlines.length).padStart(2, '0'),
      note: 'Good ideas, all in one place',
      icon: Files,
      color: 'green',
    },
    {
      label: 'Subjects explored',
      value: String(subjectCount).padStart(2, '0'),
      note: 'A little curiosity goes a long way',
      icon: BookOpen,
      color: 'amber',
    },
    {
      label: 'Teaching time planned',
      value: `${hours}h ${minutes}m`,
      note: 'Ready for the classroom',
      icon: Clock3,
      color: 'blue',
    },
  ];

  return (
    <section className={styles.stats} aria-label="Your workspace at a glance">
      {stats.map(({ label, value, note, icon: Icon, color }) => (
        <div className={styles.stat} key={label}>
          <div className={styles.statTop}>
            <span>{label}</span>
            <span className={`${styles.statIcon} ${styles[color]}`}>
              <Icon size={18} strokeWidth={1.5} />
            </span>
          </div>
          <strong>{value}</strong>
          <p>
            <span className={styles.statDot} />
            {note}
          </p>
        </div>
      ))}
    </section>
  );
}
