import { useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import { lessonLimits } from '../../../shared/fieldLimits.js';
import { useWorkspace } from '@/context/useWorkspace';
import { isLessonComplete } from '@/lib/lesson';
import { changeSelection, initialSelection, lessonOptions } from './lessonSelection';

export function useLessonForm() {
  const { profile, generateOutline } = useWorkspace();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [selection, setSelection] = useState(() => initialSelection(profile, state?.selection));
  const options = lessonOptions(selection);
  const allSelected = selection.subtopics.length === options.availableSubtopics.length;

  function updateSelection(key, value) {
    setSelection((current) => changeSelection(current, key, value));
  }

  function toggleSubtopic(subtopic) {
    if (selection.subtopics.includes(subtopic)) {
      const remainingSubtopics = selection.subtopics.filter((item) => item !== subtopic);
      updateSelection('subtopics', remainingSubtopics);
    } else if (selection.subtopics.length < lessonLimits.subtopicCount) {
      updateSelection('subtopics', [...selection.subtopics, subtopic]);
    }
  }

  function toggleAllSubtopics() {
    if (allSelected || options.availableSubtopics.length > lessonLimits.subtopicCount) {
      updateSelection('subtopics', []);
    } else {
      updateSelection('subtopics', [...options.availableSubtopics]);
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
    ...options,
    allSelected,
    updateSelection,
    toggleSubtopic,
    toggleAllSubtopics,
    handleSubmit,
  };
}
