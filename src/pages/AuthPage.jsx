import { useState } from 'react';

import { registrationPasswordMinLength } from '../../shared/fieldLimits.js';

import { BookOpen, LogIn, UserPlus } from 'lucide-react';

import { Button } from '@/components/ui';
import { useWorkspace } from '@/context/useWorkspace';

import styles from './AuthPage.module.css';

export default function AuthPage({ connectionError = '', onRetry, initializing = false }) {
  const { authenticate } = useWorkspace();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const isRegistering = mode === 'register';

  if (initializing) {
    return <main className={styles.loading}>Connecting to your workspace…</main>;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    const message = await authenticate(mode, { email, password });
    setError(message);
    setPending(false);
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <main className={styles.page}>
      <section className={styles.panel} aria-labelledby="auth-title">
        <div className={styles.brand}>
          <span><BookOpen size={20} strokeWidth={1.6} /></span>
          LessonCraft
        </div>
        <p className={styles.eyebrow}>YOUR TEACHER WORKSPACE</p>
        <h1 id="auth-title">{isRegistering ? 'Create your account.' : 'Welcome back.'}</h1>
        <p className={styles.description}>
          Sign in to keep your profile and lesson outlines private to your account.
        </p>

        {connectionError && (
          <div className={styles.alert} role="alert">
            <p>{connectionError}</p>
            <button type="button" onClick={onRetry}>Retry connection</button>
          </div>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            minLength={isRegistering ? registrationPasswordMinLength : 1}
            maxLength={72}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {isRegistering && <p className={styles.hint}>Use at least {registrationPasswordMinLength} characters.</p>}
          <Button type="submit" disabled={pending} className={styles.submit}>
            {isRegistering ? <UserPlus size={16} /> : <LogIn size={16} />}
            {pending ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <p className={styles.switchMode}>
          {isRegistering ? 'Already have an account?' : 'New to LessonCraft?'}{' '}
          <button type="button" onClick={() => changeMode(isRegistering ? 'login' : 'register')}>
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  );
}