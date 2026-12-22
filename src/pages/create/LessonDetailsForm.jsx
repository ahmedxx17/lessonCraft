import { ArrowRight, BookOpen, ChevronDown, Sparkles } from 'lucide-react';

import { lessonLimits } from '../../../shared/fieldLimits.js';
import { Button } from '@/components/ui';
import { durations, isLessonComplete } from '@/lib/lesson';
import { useLessonForm } from './useLessonForm';
import GradeSelector from './GradeSelector';
import SubtopicSelector from './SubtopicSelector';

import styles from './CreateOutlinePage.module.css';

function formatDuration(duration) {
  return `${duration} minutes`;
}

function LessonSelect({
  id, label, step, placeholder, options, value, disabled, required, formatOption, updateSelection,
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>
        {step && <span className={styles.step}>{step}</span>}{label}
      </label>
      <div className={styles.selectWrap}>
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => updateSelection(id, event.target.value)}
          required={required}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((option) => formatOption ? (
            <option value={option} key={option}>{formatOption(option)}</option>
          ) : (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown size={15} />
      </div>
    </div>
  );
}

function TeachingNotes({ value, updateSelection }) {
  return (
    <div className={styles.field}>
      <label htmlFor="instructions">
        Teaching notes<span className={styles.optional}>optional</span>
      </label>
      <textarea
        id="instructions"
        placeholder="Anything to keep in mind? Add a note for your lesson…"
        maxLength={lessonLimits.instructions}
        value={value}
        onChange={(event) => updateSelection('instructions', event.target.value)}
      />
      <p className={styles.fieldHint}>
        Included with your outline for easy reference.
      </p>
    </div>
  );
}

function GenerationControls({ generating, selection }) {
  return (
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
  );
}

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
        <LessonSelect
          id="subject"
          label="Select a subject"
          step="02"
          placeholder="Select a subject"
          options={availableSubjects}
          value={selection.subject}
          disabled={!selection.grade}
          required
          updateSelection={updateSelection}
        />
        <LessonSelect
          id="topic"
          label="Pick your topic"
          step="03"
          placeholder="What are we teaching?"
          options={availableTopics}
          value={selection.topic}
          disabled={!selection.subject}
          required
          updateSelection={updateSelection}
        />
        <SubtopicSelector
          selection={selection}
          availableSubtopics={availableSubtopics}
          allSelected={allSelected}
          toggleSubtopic={toggleSubtopic}
          toggleAllSubtopics={toggleAllSubtopics}
        />
        <LessonSelect
          id="duration"
          label="Lesson duration"
          placeholder="Select a duration"
          options={durations}
          value={selection.duration}
          formatOption={formatDuration}
          updateSelection={updateSelection}
        />
        <TeachingNotes value={selection.instructions} updateSelection={updateSelection} />
      </fieldset>
      <GenerationControls generating={generating} selection={selection} />
    </form>
  );
}
