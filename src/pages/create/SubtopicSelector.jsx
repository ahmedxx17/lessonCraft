import styles from './CreateOutlinePage.module.css';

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
  );
}
