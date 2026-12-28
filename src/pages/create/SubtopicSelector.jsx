import { lessonLimits } from '../../../shared/fieldLimits.js';

import styles from './CreateOutlinePage.module.css';

function SubtopicCheckbox({ subtopic, selected, limitReached, toggleSubtopic }) {
  return (
    <label className={selected ? styles.selectedSubtopic : ''}>
      <input
        type="checkbox"
        checked={selected}
        disabled={limitReached && !selected}
        onChange={() => toggleSubtopic(subtopic)}
      />
      <span>{subtopic}</span>
    </label>
  );
}

export default function SubtopicSelector({
  selection,
  availableSubtopics,
  allSelected,
  toggleSubtopic,
  toggleAllSubtopics,
}) {
  const canSelectAll = availableSubtopics.length <= lessonLimits.subtopicCount;
  const limitReached = selection.subtopics.length >= lessonLimits.subtopicCount;

  return (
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
            <span>
              {canSelectAll ? 'What would you like to cover?' : `Choose up to ${lessonLimits.subtopicCount} subtopics.`}
            </span>
            {(canSelectAll || selection.subtopics.length > 0) && (
              <button type="button" onClick={toggleAllSubtopics}>
                {allSelected || !canSelectAll ? 'Clear all' : 'Select all'}
              </button>
            )}
          </div>
          <div className={styles.checkboxes}>
            {availableSubtopics.map((subtopic) => (
              <SubtopicCheckbox
                key={subtopic}
                subtopic={subtopic}
                selected={selection.subtopics.includes(subtopic)}
                limitReached={limitReached}
                toggleSubtopic={toggleSubtopic}
              />
            ))}
          </div>
        </>
      ) : (
        <p className={styles.subtopicPlaceholder}>
          Choose a topic to see its subtopics.
        </p>
      )}
    </fieldset>
  );
}
