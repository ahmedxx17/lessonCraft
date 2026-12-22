import { curriculum } from '../../data/curriculum.js';

export function initialSelection(profile, copiedSelection) {
  if (copiedSelection) return copiedSelection;
  return {
    grade: profile.grade,
    subject: profile.subject,
    topic: '',
    subtopics: [],
    duration: profile.duration,
    instructions: '',
  };
}

export function lessonOptions({ grade, subject, topic }) {
  const gradeSubjects = curriculum[grade] || {};
  const subjectTopics = gradeSubjects[subject] || {};
  return {
    availableSubjects: Object.keys(gradeSubjects),
    availableTopics: Object.keys(subjectTopics),
    availableSubtopics: subjectTopics[topic] || [],
  };
}

export function changeSelection(current, key, value) {
  const next = { ...current, [key]: value };
  if (key === 'grade') next.subject = '';
  if (key === 'grade' || key === 'subject') next.topic = '';
  if (key === 'grade' || key === 'subject' || key === 'topic') next.subtopics = [];
  return next;
}
