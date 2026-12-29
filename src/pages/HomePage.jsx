import { ArrowRight, BookMarked, BookOpen, ListChecks, PencilLine, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

const planningSteps = [
  { icon: BookOpen, title: 'Choose a topic', detail: 'Pick a grade, subject, and chapter from your textbook.' },
  { icon: PencilLine, title: 'Shape your lesson', detail: 'Set your class time and add your teaching notes.' },
  { icon: BookMarked, title: 'Keep your outlines', detail: 'Revisit saved lessons in your personal library.' },
];

function LessonPreview() {
  return (
    <aside className={styles.board} aria-label="Example biology lesson">
      <div className={styles.paper}>
        <div className={styles.paperHeader}><span>Sample outline</span><BookOpen size={17} /></div>
        <Sprout size={40} strokeWidth={1.35} aria-hidden="true" />
        <h2>Photosynthesis</h2>
        <p className={styles.meta}>Biology <span>·</span> Grade 9 <span>·</span> 40 min</p>
        <div className={styles.notes}>
          <h3>Learning objective</h3>
          <p>Explain how plants use sunlight to make their own food.</p>
          <h3><ListChecks size={16} /> Class activity</h3>
          <p>Sketch a leaf and label what goes in and what comes out.</p>
        </div>
      </div>
    </aside>
  );
}

function PlanningSteps() {
  return (
    <section id="how-it-works" aria-labelledby="steps-title" className={styles.steps}>
      <h2 id="steps-title">How it works</h2>
      <div className={styles.stepGrid}>
        {planningSteps.map(({ icon: Icon, title, detail }) => (
          <div className={styles.step} key={title}>
            <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
            <div><h3>{title}</h3><p>{detail}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}><BookOpen size={31} strokeWidth={1.7} />LessonCraft</span>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <Link className={styles.signIn} to="/login">Sign in <ArrowRight size={15} /></Link>
        </nav>
      </header>
      <main>
        <section className={styles.hero} aria-labelledby="home-title">
          <div>
            <p className={styles.kicker}>Lesson planning for grades 9 &amp; 10</p>
            <h1 id="home-title">Less planning.<br /><em>More teaching.</em></h1>
            <p className={styles.intro}>Turn a textbook chapter into a lesson outline with clear objectives, classroom activities, and time for each step.</p>
            <Link className={styles.action} to="/login">Start planning <ArrowRight size={18} /></Link>
          </div>
          <LessonPreview />
        </section>
        <PlanningSteps />
      </main>
    </div>
  );
}
