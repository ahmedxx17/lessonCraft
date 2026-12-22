import { useState } from 'react';

import { useWorkspace } from '@/context/useWorkspace';

function profileHasChanges(values, profile) {
  return Object.keys(values).some((field) => values[field] !== profile[field]);
}

function normalizeProfile(values) {
  return {
    ...values,
    name: values.name.trim(),
    email: values.email.trim(),
    school: values.school.trim(),
  };
}

export function useProfileForm() {
  const { profile, updateProfile } = useWorkspace();
  const [values, setValues] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const hasChanges = profileHasChanges(values, profile);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name.trim()) return;
    setSaving(true);
    const updatedProfile = normalizeProfile(values);
    const saved = await updateProfile(updatedProfile);
    if (saved) setValues(updatedProfile);
    setSaving(false);
  }

  return { values, saving, hasChanges, handleChange, handleSubmit };
}
