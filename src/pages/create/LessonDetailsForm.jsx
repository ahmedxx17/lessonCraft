import { useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ChevronDown, Sparkles } from 'lucide-react';

import { curriculum } from '../../data/curriculum';
import { useWorkspace } from '../../context/useWorkspace';
import Button from '../../components/ui/Button';

import styles from './CreateOutlinePage.module.css';

export default function LessonDetailsForm() {
  const { profile, generateOutline } = useWorkspace();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [selection, setSelection] = useState(() => {
    if (state && state.selection) return state.selection;
    return {
      grade: profile.grade,
      subject: profile.subject,
      topic: '',
      subtopics: [],
      duration: profile.duration,
      instructions: '',
    };
  });
  const gradeSubjects = curriculum[selection.grade] || {};
  const availableSubjects = Object.keys(gradeSubjects);
  const subjectTopics = gradeSubjects[selection.subject] || {};
  const availableTopics = Object.keys(subjectTopics);
  const availableSubtopics = subjectTopics[selection.topic] || [];
  const allSelected = selection.subtopics.length === availableSubtopics.length;

  function updateSelection(key, value) {
    // Copy the form state, update one field, and clear choices that depend on it.
    setSelection((current) => {
      const next = { ...current, [key]: value };
      if (key === 'grade') next.subject = '';
      if (key === 'grade' || key === 'subject') next.topic = '';
      if (key === 'grade' || key === 'subject' || key === 'topic') next.subtopics = [];
      return next;
    });
  }

  function toggleSubtopic(subtopic) {
    if (selection.subtopics.includes(subtopic)) {
      const remainingSubtopics = selection.subtopics.filter((item) => item !== subtopic);
      updateSelection('subtopics', remainingSubtopics);
    } else {
      updateSelection('subtopics', [...selection.subtopics, subtopic]);
    }
  }

  function toggleAllSubtopics() {
    if (allSelected) {
      updateSelection('subtopics', []);
    } else {
      updateSelection('subtopics', [...availableSubtopics]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!selection.grade || !selection.subject || !selection.topic ||
      !selection.subtopics.length || !selection.duration) return;

    setGenerating(true);
    const outline = await generateOutline(selection);
    setGenerating(false);
    if (outline) navigate(`/outlines/${outline.id}`);
  }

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
        <fieldset className={styles.gradeGroup}>
          <legend>
            <span className={styles.step}>01</span>Choose your class
          </legend>
          <div className={styles.grades}>
            {['9', '10'].map((grade) => (
              <label
                className={`${styles.grade} ${selection.grade === grade ? styles.gradeSelected : ''}`}
                key={grade}
              >
                <input
                  type="radio"
                  name="grade"
                  value={grade}
                  checked={selection.grade === grade}
                  onChange={() => updateSelection('grade', grade)}
                />
                <span>
                  Grade <strong>{grade}</strong>
                </span>
                {selection.grade === grade && <Check size={15} />}
              </label>
            ))}
          </div>
        </fieldset>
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
        <fieldset className={styles.subtopics}>
          <legend>
            <span className={styles.step}>04</span>Choose your subtopics
            {selection.subtopics.length > 0 && (
              <span className={styles.selectedCount}>{selection.subtopics.length}</span>
            )}
          </legend>
          {availableSubtopics.length ? (
            <>
              <div className={styles.selectAll}>
                <span>What would you like to cover?</span>
                <button type="button" onClick={toggleAllSubtopics}>
                  {allSelected ? 'Clear all' : 'Select all'}
                </button>
              </div>
              <div className={styles.checkboxes}>
                {availableSubtopics.map((subtopic) => (
                  <label
                    key={subtopic}
                    className={
                      selection.subtopics.includes(subtopic)
                        ? styles.selectedSubtopic
                        : ''
                    }
                  >
                    <input
                      type="checkbox"
                      checked={selection.subtopics.includes(subtopic)}
                      onChange={() => toggleSubtopic(subtopic)}
                    />
                    <span>{subtopic}</span>
                  </label>
                ))}
              </div>
            </>
          ) : (
            <p className={styles.subtopicPlaceholder}>
              Choose a topic to see its subtopics.
            </p>
          )}
        </fieldset>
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
              {['30', '40', '45', '60'].map((duration) => (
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
          disabled={generating || !selection.grade || !selection.subject ||
            !selection.topic || !selection.subtopics.length || !selection.duration}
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
