export const grades = ['9', '10'];
export const durations = ['30', '40', '45', '60'];

export function isLessonComplete(selection) {
  return Boolean(
    selection.grade && selection.subject && selection.topic &&
    selection.subtopics.length && selection.duration
  );
}

export function selectionFromOutline(outline) {
  return {
    grade: outline.grade,
    subject: outline.subject,
    topic: outline.title,
    subtopics: outline.subtopics,
    duration: String(outline.duration),
    instructions: outline.instructions || '',
  };
}
