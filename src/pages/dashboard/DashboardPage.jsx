import {
  ArrowUpRight,
  CalendarDays,
  Lightbulb,
  Plus,
  Sprout,
} from 'lucide-react';

import { useWorkspace } from '@/context/useWorkspace';
import { Button, EmptyState, PageHeading } from '@/components/ui';
import OutlineTable from '@/components/outlines/OutlineTable';
import LessonIllustration from './LessonIllustration';
import DashboardStats from './DashboardStats';

import styles from './DashboardPage.module.css';

const recentOutlineLimit = 4;

function getGreeting(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatDashboardDate(date) {
  return date.toLocaleDateString('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function DashboardHero() {
  return (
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
  );
}

function DashboardTips() {
  return (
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
  );
}

function RecentOutlines({ outlines }) {
  return (
    <section className={styles.recent} aria-labelledby="recent-title">
      <div className={styles.sectionHeader}>
        <div>
          <h2 id="recent-title">
            Your recent outlines<span>{outlines.length}</span>
          </h2>
          <p>A few good ideas to pick up where you left off.</p>
        </div>
        {outlines.length > 0 && (
          <Button to="/outlines" size="small" variant="secondary">
            View all outlines
          </Button>
        )}
      </div>
      {outlines.length ? (
        <OutlineTable outlines={outlines.slice(0, recentOutlineLimit)} />
      ) : (
        <EmptyState
          title="Your next great lesson starts here"
          description="Create and save your first outline to start building your personal library."
          actionTo="/create"
          actionLabel="Create an outline"
        />
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { outlines, profile } = useWorkspace();
  const firstName = profile.name.trim().split(/\s+/)[0] || 'teacher';
  const today = new Date();
  const greeting = getGreeting(today.getHours());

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
            {formatDashboardDate(today)}
          </time>
        </div>
      </PageHeading>

      <DashboardHero />
      <DashboardStats outlines={outlines} />

      <RecentOutlines outlines={outlines} />
      <DashboardTips />
    </>
  );
}
