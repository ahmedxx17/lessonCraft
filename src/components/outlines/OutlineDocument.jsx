import { Clock3, GraduationCap } from 'lucide-react';

import { SubjectBadge } from '@/components/ui';

import styles from './OutlineDocument.module.css';

function OutlineSection({ number, title, children }) {
  return (
    <section className={styles.section}>
      <h3>
        <span>{number}</span>{title}
      </h3>
      {children}
    </section>
  );
}

function LessonTimeline({ sections }) {
  return (
    <div className={styles.timeline}>
      {sections.map((section, index) => (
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
  );
}

function OutlineHeader({ outline }) {
  return (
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
  );
}

export default function OutlineDocument({ outline }) {
  return (
    <article className={styles.document}>
      <OutlineHeader outline={outline} />
      <OutlineSection number="01" title="Learning objectives">
        <p className={styles.intro}>
          By the end of this lesson, students will be able to:
        </p>
        <ul>
          {outline.objectives.map((objective) => (
            <li key={objective}>{objective}</li>
          ))}
        </ul>
      </OutlineSection>
      <OutlineSection number="02" title="What you’ll need">
        <div className={styles.materials}>
          {outline.materials.map((material) => (
            <span key={material}>{material}</span>
          ))}
        </div>
      </OutlineSection>
      <OutlineSection number="03" title="The lesson, step by step">
        <LessonTimeline sections={outline.sections} />
      </OutlineSection>
      <OutlineSection number="04" title="Check for understanding">
        <ol>
          {outline.assessment.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
      </OutlineSection>
      <OutlineSection number="05" title="Take it a little further">
        <p>{outline.homework}</p>
      </OutlineSection>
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
