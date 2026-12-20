import { useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import { useWorkspace } from '@/context/useWorkspace';
import { curriculum } from '@/data/curriculum';
import { isLessonComplete } from '@/lib/lesson';

export function useLessonForm() {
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
    if (!isLessonComplete(selection)) return;

    setGenerating(true);
    const outline = await generateOutline(selection);
    setGenerating(false);
    if (outline) navigate(`/outlines/${outline.id}`);
  }

  return {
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
  };
}
