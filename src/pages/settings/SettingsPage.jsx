import { useState } from 'react';

import { BookOpen, Check, Save, UserRound } from 'lucide-react';

import { durations, grades } from '@/lib/lesson';
import { useWorkspace } from '@/context/useWorkspace';
import { subjects } from '@/data/curriculum';
import { getInitials } from '@/lib/format';
import { Button, PageHeading } from '@/components/ui';

import styles from './SettingsPage.module.css';

export default function SettingsPage() {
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

  return (
    <>
      <PageHeading
        eyebrow="A WORKSPACE THAT FEELS LIKE YOU"
        title="The little details."
        description="Your profile, your preferences, and a good place to start each lesson."
      />
      <div className={styles.layout}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <section className={styles.section} aria-labelledby="profile-heading">
            <div className={styles.sectionHeading}>
              <UserRound size={18} strokeWidth={1.6} />
              <div>
                <h2 id="profile-heading">Your teaching profile</h2>
                <p>How you show up in your personal workspace.</p>
              </div>
            </div>
            <div className={styles.profilePreview}>
              <span className={styles.avatar}>{getInitials(values.name)}</span>
              <div>
                <strong>{values.name || 'Your name'}</strong>
                <span>Teacher · Grade 9 & 10</span>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={80}
                  pattern=".*\S.*"
                  title="Enter your name"
                  value={values.name}
                  onChange={handleChange}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  readOnly
                  value={values.email}
                />
              </div>
              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label htmlFor="school">
                  School or institution<span>optional</span>
                </label>
                <input
                  id="school"
                  name="school"
                  autoComplete="organization"
                  maxLength={120}
                  placeholder="Where do you inspire young minds?"
                  value={values.school}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>
          <section className={styles.section} aria-labelledby="preferences-heading">
            <div className={styles.sectionHeading}>
              <BookOpen size={18} strokeWidth={1.6} />
              <div>
                <h2 id="preferences-heading">A head start on your next lesson</h2>
                <p>These selections will be ready when you open the outline builder.</p>
              </div>
            </div>
            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <label htmlFor="default-subject">Default subject</label>
                <select
                  id="default-subject"
                  name="subject"
                  value={values.subject}
                  onChange={handleChange}
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject}>{subject}</option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="default-grade">Default class</label>
                <select
                  id="default-grade"
                  name="grade"
                  value={values.grade}
                  onChange={handleChange}
                >
                  <option value="">Select a class</option>
                  {grades.map((grade) => (
                    <option value={grade} key={grade}>Grade {grade}</option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="default-duration">Default lesson duration</label>
                <select
                  id="default-duration"
                  name="duration"
                  value={values.duration}
                  onChange={handleChange}
                >
                  <option value="">Select a duration</option>
                  {durations.map((duration) => (
                    <option value={duration} key={duration}>
                      {duration} minutes
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
          <footer className={styles.formFooter}>
            <p>
              {hasChanges
                ? 'You have unsaved changes.'
                : 'Your preferences are up to date.'}
            </p>
            <Button type="submit" disabled={!hasChanges || saving}>
              {hasChanges ? <Save size={15} /> : <Check size={15} />}Save changes
            </Button>
          </footer>
        </form>
        <aside className={styles.aside}>
          <section className={styles.localNote}>
            <span className={styles.localDot} />
            <h2>Your own little corner.</h2>
            <p>
              Your profile and outlines are saved to your account and are available when
              you sign in again.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
