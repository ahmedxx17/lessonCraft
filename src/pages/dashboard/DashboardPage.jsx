import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Files,
  Lightbulb,
  Plus,
  Sprout,
} from 'lucide-react';

import { useWorkspace } from '../../context/useWorkspace';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import PageHeading from '../../components/ui/PageHeading';
import OutlineTable from '../../components/outlines/OutlineTable';
import LessonIllustration from './LessonIllustration';

import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { outlines, profile } = useWorkspace();
  const firstName = profile.name.trim().split(/\s+/)[0] || 'teacher';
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
  const today = new Date();
  let greeting = 'Good evening';
  if (today.getHours() < 12) {
    greeting = 'Good morning';
  } else if (today.getHours() < 18) {
    greeting = 'Good afternoon';
  }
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
    <>
      <PageHeading
        eyebrow="A FRESH START"
        title={`${greeting}, ${firstName}.`}
        description="Here’s to good lessons and those lightbulb moments."
      >
        <div className={styles.today}>
          <CalendarDays size={15} strokeWidth={1.6} />
          <time dateTime={today.toLocaleDateString('en-CA')}>
            {today.toLocaleDateString('en', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </time>
        </div>
      </PageHeading>

      <section className={styles.hero} aria-labelledby="welcome-title">
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}>
            <span />A LITTLE HELP FOR YOUR NEXT GREAT LESSON
          </div>
          <h2 id="welcome-title">
            Less planning.
            <br />
            More <span>teaching.</span>
          </h2>
          <p>
            Turn a topic into a thoughtful lesson outline.
            <br /> Your ideas, a little inspiration, and a clear place to start.
          </p>
          <Button to="/create">
            <Plus size={16} />
            Create a lesson outline
            <ArrowUpRight size={15} />
          </Button>
          <span className={styles.heroCaption}>
            For Grade 9 & 10 · Made with teachers in mind
          </span>
        </div>
        <div className={styles.heroArt}>
          <LessonIllustration />
        </div>
      </section>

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

      <section className={styles.recent} aria-labelledby="recent-title">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="recent-title">
              Your recent outlines<span>{outlines.length}</span>
            </h2>
            <p>A few good ideas to pick up where you left off.</p>
          </div>
        </div>
        {outlines.length ? (
          <OutlineTable outlines={outlines.slice(0, 4)} />
        ) : (
          <EmptyState
            title="Your next great lesson starts here"
            description="Create and save your first outline to start building your personal library."
            actionTo="/create"
            actionLabel="Create an outline"
          />
        )}
      </section>

      <div className={styles.bottomGrid}>
        <section className={styles.tip}>
          <span className={styles.tipIcon}>
            <Lightbulb size={20} strokeWidth={1.5} />
          </span>
          <div>
            <p className={styles.tipEyebrow}>A THOUGHT FOR YOUR NEXT LESSON</p>
            <h2>Start with a question, not an answer.</h2>
            <p>
              A little curiosity at the beginning can turn a good lesson into a great
              conversation.
            </p>
          </div>
        </section>
        <section className={styles.curriculumNote}>
          <Sprout size={25} strokeWidth={1.3} />
          <div>
            <h2>Small steps. Lasting impact.</h2>
            <p>Every thoughtful lesson makes a difference.</p>
          </div>
        </section>
      </div>
    </>
  );
}
