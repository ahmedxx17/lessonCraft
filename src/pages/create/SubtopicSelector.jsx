import styles from './CreateOutlinePage.module.css';

function SubtopicCheckbox({ subtopic, selected, toggleSubtopic }) {
  return (
    <label className={selected ? styles.selectedSubtopic : ''}>
      <input
        type="checkbox"
        checked={selected}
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
            <span>What would you like to cover?</span>
            <button type="button" onClick={toggleAllSubtopics}>
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className={styles.checkboxes}>
            {availableSubtopics.map((subtopic) => (
              <SubtopicCheckbox
                key={subtopic}
                subtopic={subtopic}
                selected={selection.subtopics.includes(subtopic)}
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
