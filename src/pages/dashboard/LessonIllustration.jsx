import styles from './LessonIllustration.module.css';

export default function LessonIllustration() {
  return (
    <div className={styles.preview} aria-hidden="true">
      <p className={styles.label}>LESSON OUTLINE</p>
      <h3>A lesson at a glance</h3>
      <p className={styles.subject}>Grade 10 · Biology</p>
      <h4>Learning objectives</h4>
      <ul>
        <li>Introduce the key ideas</li>
        <li>Explore through an activity</li>
        <li>Check understanding</li>
      </ul>
      <p className={styles.note}>A clear plan for your classroom.</p>
    </div>
  );
}
