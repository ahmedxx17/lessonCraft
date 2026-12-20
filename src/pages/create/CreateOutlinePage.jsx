import { ArrowRight, BookOpen, FileText, Sparkles } from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading';
import LessonDetailsForm from './LessonDetailsForm';
import styles from './CreateOutlinePage.module.css';

export default function CreateOutlinePage() {
  return (
    <>
      <PageHeading
        eyebrow="MAKE ROOM FOR A GOOD IDEA"
        title="Let’s plan your next lesson."
        description="Choose your class, subject, and the topics you want to cover."
      />
      <div className={styles.builder}>
        <LessonDetailsForm />
        <section aria-label="Lesson outline preview">
          <div className={styles.previewHeader}>
            <div>
              <FileText size={17} strokeWidth={1.5} />
              <h2>Your outline preview</h2>
            </div>
            <span className={styles.previewLabel}>DRAFT SAVES TO YOUR ACCOUNT</span>
          </div>
          <div className={styles.blankPreview}>
            <div className={styles.blankPaper} aria-hidden="true">
              <BookOpen size={30} strokeWidth={1.2} />
              <div />
              <div />
              <div />
              <span>
                <Sparkles size={17} strokeWidth={1.4} />
              </span>
            </div>
            <h3>Your next lesson starts here.</h3>
            <p>
              Explore the lesson form, then generate a draft to review and adapt for your
              classroom.
            </p>
            <div className={styles.blankSteps}>
              <span>Class</span>
              <ArrowRight size={12} />
              <span>Subject</span>
              <ArrowRight size={12} />
              <span>Topics</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
