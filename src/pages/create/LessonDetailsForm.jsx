import { ArrowRight, BookOpen, ChevronDown, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui';
import { durations, isLessonComplete } from '@/lib/lesson';
import { useLessonForm } from './useLessonForm';
import GradeSelector from './GradeSelector';
import SubtopicSelector from './SubtopicSelector';

import styles from './CreateOutlinePage.module.css';

export default function LessonDetailsForm() {
  const {
    selection,
    generating,
    availableSubjects,
    availableTopics,
    availableSubtopics,
    allSelected,
    updateSelection,
    toggleSubtopic,
    toggleAllSubtopics,
    handleSubmit,
  } = useLessonForm();

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.formHeader}>
        <span className={styles.formHeaderIcon}>
          <BookOpen size={19} strokeWidth={1.5} />
        </span>
        <div>
          <h2>The lesson details</h2>
          <p>Every great lesson starts somewhere.</p>
        </div>
      </div>
      <fieldset className={styles.fields}>
        <legend className={styles.srOnly}>Lesson details</legend>
        <GradeSelector selection={selection} updateSelection={updateSelection} />
        <div className={styles.field}>
          <label htmlFor="subject">
            <span className={styles.step}>02</span>Select a subject
          </label>
          <div className={styles.selectWrap}>
            <select
              id="subject"
              value={selection.subject}
              disabled={!selection.grade}
              onChange={(event) => updateSelection('subject', event.target.value)}
              required
            >
              <option value="" disabled>
                Select a subject
              </option>
              {availableSubjects.map((subject) => (
                <option key={subject}>{subject}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="topic">
            <span className={styles.step}>03</span>Pick your topic
          </label>
          <div className={styles.selectWrap}>
            <select
              id="topic"
              value={selection.topic}
              disabled={!selection.subject}
              onChange={(event) => updateSelection('topic', event.target.value)}
              required
            >
              <option value="" disabled>
                What are we teaching?
              </option>
              {availableTopics.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>
        <SubtopicSelector
          selection={selection}
          availableSubtopics={availableSubtopics}
          allSelected={allSelected}
          toggleSubtopic={toggleSubtopic}
          toggleAllSubtopics={toggleAllSubtopics}
        />
        <div className={styles.field}>
          <label htmlFor="duration">Lesson duration</label>
          <div className={styles.selectWrap}>
            <select
              id="duration"
              value={selection.duration}
              onChange={(event) => updateSelection('duration', event.target.value)}
            >
              <option value="" disabled>
                Select a duration
              </option>
              {durations.map((duration) => (
                <option value={duration} key={duration}>
                  {duration} minutes
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="instructions">
            Teaching notes<span className={styles.optional}>optional</span>
          </label>
          <textarea
            id="instructions"
            placeholder="Anything to keep in mind? Add a note for your lesson…"
            maxLength={1000}
            value={selection.instructions}
            onChange={(event) => updateSelection('instructions', event.target.value)}
          />
          <p className={styles.fieldHint}>
            Included with your outline for easy reference.
          </p>
        </div>
      </fieldset>
      <div className={styles.formFooter}>
        <Button
          type="submit"
          className={styles.generateButton}
          disabled={generating || !isLessonComplete(selection)}
          descriptionId="generation-note"
        >
          <Sparkles size={16} />
          {generating ? 'Generating outline…' : 'Generate outline'}
          <ArrowRight size={16} />
        </Button>
        <p id="generation-note">Review the generated draft before teaching.</p>
      </div>
    </form>
  );
}
