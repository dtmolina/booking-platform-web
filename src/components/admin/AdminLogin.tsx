'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { DEMO_ADMIN, signIn } from '@/lib/demo/store';
import { site } from '@/lib/site';
import styles from './AdminLogin.module.css';

export function AdminLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!signIn(email, password)) {
      setError('That email and password do not match.');
      return;
    }
    const next = params.get('next');
    router.push(next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin');
  }

  return (
    <main id="main" className={styles.page}>
      <form
        className={`vb-panel vb-panel--lg vb-stack ${styles.card}`}
        onSubmit={submit}
        noValidate
      >
        <Link href="/" className={styles.brand}>
          {site.name}
        </Link>
        <h1 className="vb-title2">Staff sign in</h1>
        <Field id="email" label="Email">
          <input
            id="email"
            className="vb-input"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field id="password" label="Password">
          <input
            id="password"
            className="vb-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && (
          <p className="vb-alert vb-alert--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="vb-btn vb-btn--lg vb-btn--block">
          Sign in
        </button>
        <div className="vb-alert">
          <div className="vb-small">
            <strong>Demo account.</strong> Email {DEMO_ADMIN.email}, password {DEMO_ADMIN.password}.{' '}
            <button
              type="button"
              className="vb-link"
              onClick={() => {
                setEmail(DEMO_ADMIN.email);
                setPassword(DEMO_ADMIN.password);
                setError('');
              }}
            >
              Fill in for me
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
