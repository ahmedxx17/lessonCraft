import { BookOpen, Check, Save, UserRound } from 'lucide-react';
import { profileLimits } from '../../../shared/fieldLimits.js';

import { durations, grades } from '@/lib/lesson';
import { useProfileForm } from './useProfileForm';
import { subjects } from '@/data/curriculum';
import { getInitials } from '@/lib/format';
import { Button, PageHeading } from '@/components/ui';

import styles from './SettingsPage.module.css';

function SchoolField({ value, onChange }) {
  return (
    <div className={`${styles.field} ${styles.fullWidth}`}>
      <label htmlFor="school">
        School or institution<span>optional</span>
      </label>
      <input
        id="school"
        name="school"
        autoComplete="organization"
        maxLength={profileLimits.school}
        placeholder="Where do you inspire young minds?"
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

function ProfileFields({ values, handleChange }) {
  return (
    <div className={styles.fieldGrid}>
      <div className={styles.field}>
        <label htmlFor="name">Full name</label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          maxLength={profileLimits.name}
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
      <SchoolField value={values.school} onChange={handleChange} />
    </div>
  );
}

function ProfileSection({ values, handleChange }) {
  return (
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
      <ProfileFields values={values} handleChange={handleChange} />
    </section>
  );
}

function PreferenceSelect({ name, label, value, placeholder, onChange, children }) {
  const id = `default-${name}`;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} value={value} onChange={onChange}>
        <option value="">{placeholder}</option>
        {children}
      </select>
    </div>
  );
}

function PreferenceFields({ values, handleChange }) {
  return (
    <section className={styles.section} aria-labelledby="preferences-heading">
      <div className={styles.sectionHeading}>
        <BookOpen size={18} strokeWidth={1.6} />
        <div>
          <h2 id="preferences-heading">A head start on your next lesson</h2>
          <p>These selections will be ready when you open the outline builder.</p>
        </div>
      </div>
      <div className={styles.fieldGrid}>
        <PreferenceSelect name="subject" label="Default subject" value={values.subject}
          placeholder="Select a subject" onChange={handleChange}>
          {subjects.map((subject) => <option key={subject}>{subject}</option>)}
        </PreferenceSelect>
        <PreferenceSelect name="grade" label="Default class" value={values.grade}
          placeholder="Select a class" onChange={handleChange}>
          {grades.map((grade) => <option value={grade} key={grade}>Grade {grade}</option>)}
        </PreferenceSelect>
        <PreferenceSelect name="duration" label="Default lesson duration" value={values.duration}
          placeholder="Select a duration" onChange={handleChange}>
          {durations.map((duration) => (
            <option value={duration} key={duration}>{duration} minutes</option>
          ))}
        </PreferenceSelect>
      </div>
    </section>
  );
}

function SaveControls({ hasChanges, saving }) {
  return (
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
  );
}

export default function SettingsPage() {
  const { values, saving, hasChanges, handleChange, handleSubmit } = useProfileForm();

  return (
    <>
      <PageHeading
        eyebrow="A WORKSPACE THAT FEELS LIKE YOU"
        title="The little details."
        description="Your profile, your preferences, and a good place to start each lesson."
      />
      <div className={styles.layout}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <ProfileSection values={values} handleChange={handleChange} />
          <PreferenceFields values={values} handleChange={handleChange} />
          <SaveControls hasChanges={hasChanges} saving={saving} />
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
