import { useState } from 'react';

import { useWorkspace } from '@/context/useWorkspace';

export function useProfileForm() {
  const { profile, updateProfile } = useWorkspace();
  const [values, setValues] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  let hasChanges = false;
  for (const field in values) {
    if (values[field] !== profile[field]) {
      hasChanges = true;
      break;
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    // Keep the other fields and replace the field that changed.
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name.trim()) return;
    setSaving(true);
    const updatedProfile = {
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      school: values.school.trim(),
    };
    const saved = await updateProfile(updatedProfile);
    if (saved) setValues(updatedProfile);
    setSaving(false);
  }

  return { values, saving, hasChanges, handleChange, handleSubmit };
}
