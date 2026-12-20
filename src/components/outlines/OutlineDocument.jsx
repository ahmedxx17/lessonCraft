import { Clock3, GraduationCap } from 'lucide-react';

import { SubjectBadge } from '@/components/ui';

import styles from './OutlineDocument.module.css';

export default function OutlineDocument({ outline }) {
  return (
    <article className={styles.document}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>LESSONCRAFT / LESSON OUTLINE</p>
        <h2>{outline.title}</h2>
        <div className={styles.meta}>
          <SubjectBadge subject={outline.subject} />
          <span>
            <GraduationCap size={14} />
            Grade {outline.grade}
          </span>
          <span>
            <Clock3 size={14} />
            {outline.duration} minutes
          </span>
        </div>
        <p className={styles.sampleNote}>
          AI-generated draft · Review and adapt for your classroom.
        </p>
      </header>
      <section className={styles.section}>
        <h3>
          <span>01</span>Learning objectives
        </h3>
        <p className={styles.intro}>
          By the end of this lesson, students will be able to:
        </p>
        <ul>
          {outline.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </section>
      <section className={styles.section}>
        <h3>
          <span>02</span>What you’ll need
        </h3>
        <div className={styles.materials}>
          {outline.materials.map((material) => (
            <span key={material}>{material}</span>
          ))}
        </div>
      </section>
      <section className={styles.section}>
        <h3>
          <span>03</span>The lesson, step by step
        </h3>
        <div className={styles.timeline}>
          {outline.sections.map((section, index) => (
            <div className={styles.step} key={section.title}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <div>
                <div className={styles.stepTitle}>
                  <h4>{section.title}</h4>
                  <span>{section.minutes} min</span>
                </div>
                <p>{section.content}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className={styles.section}>
        <h3>
          <span>04</span>Check for understanding
        </h3>
        <ol>
          {outline.assessment.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </section>
      <section className={styles.section}>
        <h3>
          <span>05</span>Take it a little further
        </h3>
        <p>{outline.homework}</p>
      </section>
      {outline.instructions && (
        <section className={styles.teacherNotes}>
          <h3>Your teaching notes</h3>
          <p>{outline.instructions}</p>
        </section>
      )}
      <footer className={styles.footer}>
        <span>Thoughtfully planned. Ready to make your own.</span>
        <span>LessonCraft.</span>
      </footer>
    </article>
  );
}
