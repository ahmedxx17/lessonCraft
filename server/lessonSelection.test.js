import assert from 'node:assert/strict';
import test from 'node:test';
import { durations, grades, subjects } from '../shared/lessonChoices.js';
import { curriculum } from '../src/data/curriculum.js';
import { changeSelection, initialSelection, lessonOptions } from '../src/pages/create/lessonSelection.js';

const profile = { grade: '9', subject: 'Biology', duration: '45' };
const lesson = {
  ...profile, topic: 'Biodiversity', subtopics: ['Conservation'], instructions: 'Pair up.',
};

test('initial selections use only preferences unless copying an outline', () => {
  assert.deepEqual(initialSelection({ ...profile, name: 'Ada' }), {
    ...profile, topic: '', subtopics: [], instructions: '',
  });
  assert.deepEqual(initialSelection({}, lesson), lesson);
});

test('available choices follow the curriculum and tolerate incomplete selections', () => {
  assert.deepEqual(lessonOptions({}), {
    availableSubjects: [], availableTopics: [], availableSubtopics: [],
  });
  assert.deepEqual(lessonOptions(lesson).availableSubtopics, [
    'Classification of organisms', 'The five kingdoms', 'Conservation',
  ]);
});

test('only dependent lesson fields reset when a selection changes', () => {
  assert.deepEqual(changeSelection(lesson, 'grade', '10'), {
    ...lesson, grade: '10', subject: '', topic: '', subtopics: [],
  });
  assert.deepEqual(changeSelection(lesson, 'subject', 'Physics'), {
    ...lesson, subject: 'Physics', topic: '', subtopics: [],
  });
  assert.deepEqual(changeSelection(lesson, 'topic', 'Cell structure and function'), {
    ...lesson, topic: 'Cell structure and function', subtopics: [],
  });
  assert.deepEqual(changeSelection(lesson, 'duration', '60'), { ...lesson, duration: '60' });
  assert.deepEqual(lesson.subtopics, ['Conservation']);
});

test('lesson choices retain their order and match the curriculum', () => {
  assert.deepEqual(grades, ['9', '10']);
  assert.deepEqual(durations, ['30', '40', '45', '60']);
  assert.deepEqual(subjects, ['Biology', 'Chemistry', 'Physics', 'Mathematics', 'English']);
  assert.deepEqual(Object.keys(curriculum), grades);
  for (const grade of grades) assert.deepEqual(Object.keys(curriculum[grade]), subjects);
});
