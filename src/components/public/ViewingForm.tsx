'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Field, described } from '@/components/ui/Field';
import { OCCASIONS } from '@/lib/demo/catalogue';
import { addDays, formatLong, todayIso, weekday } from '@/lib/demo/dates';
import { addViewing, useHydrated } from '@/lib/demo/store';
import type { Occasion, Viewing } from '@/lib/demo/types';

const TIMES = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ViewingForm() {
  const hydrated = useHydrated();
  const today = todayIso();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:00');
  const [occasion, setOccasion] = useState<Occasion>('WEDDING');
  const [guests, setGuests] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Viewing | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Enter your name';
    if (!EMAIL.test(email.trim())) errs.email = 'Enter an email address like name@example.com';
    if (!date) errs.date = 'Choose a date';
    else if (date <= today) errs.date = 'Choose a date from tomorrow';
    else if ([0, 1].includes(weekday(date))) errs.date = 'Viewings run Tuesday to Saturday';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`v-${first}`)?.focus();
      return;
    }
    setDone(
      addViewing({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        date,
        time,
        occasion,
        guests: Number(guests) || undefined,
      }),
    );
  }

  if (done) {
    return (
      <div className="vb-stack" style={{ maxWidth: 720, marginInline: 'auto' }} role="status">
        <p className="vb-eyebrow">Viewing requested</p>
        <h1 className="vb-title1">See you soon, {done.name.split(' ')[0]}.</h1>
        <p className="vb-lead">
          We&apos;ll confirm your visit on {formatLong(done.date)} at {done.time} by email within
          one working day.
        </p>
        <div className="vb-btn-row">
          <Link href="/availability" className="vb-btn">
            Check availability
          </Link>
          <Link href="/" className="vb-btn vb-btn--secondary">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className="vb-stack"
      style={{ maxWidth: 720, marginInline: 'auto' }}
      onSubmit={submit}
      noValidate
    >
      <p className="vb-eyebrow">Visit the estate</p>
      <h1 className="vb-title1">Book a viewing</h1>
      <p className="vb-muted">
        Walk the spaces with a coordinator. Viewings run Tuesday to Saturday, 10:00–16:00, and take
        about an hour.
      </p>
      <div className="vb-form-grid vb-form-grid--3" style={{ paddingTop: 8 }}>
        <Field id="v-name" label="Full name" required error={errors.name}>
          <input
            className="vb-input"
            autoComplete="name"
            value={name}
            maxLength={120}
            onChange={(e) => setName(e.target.value)}
            {...described('v-name', errors.name)}
          />
        </Field>
        <Field id="v-email" label="Email" required error={errors.email}>
          <input
            className="vb-input"
            type="email"
            autoComplete="email"
            value={email}
            maxLength={254}
            onChange={(e) => setEmail(e.target.value)}
            {...described('v-email', errors.email)}
          />
        </Field>
        <Field id="v-date" label="Preferred date" required error={errors.date}>
          <input
            className="vb-input"
            type="date"
            value={date}
            min={hydrated ? addDays(today, 1) : undefined}
            onChange={(e) => setDate(e.target.value)}
            {...described('v-date', errors.date)}
          />
        </Field>
        <Field id="v-time" label="Preferred time" required>
          <select
            id="v-time"
            className="vb-select"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          >
            {TIMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field id="v-occasion" label="Occasion">
          <select
            id="v-occasion"
            className="vb-select"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value as Occasion)}
          >
            {OCCASIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="v-guests" label="Estimated guests">
          <input
            id="v-guests"
            className="vb-input tabular"
            inputMode="numeric"
            value={guests}
            onChange={(e) => setGuests(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
        </Field>
      </div>
      <div>
        <button type="submit" className="vb-btn vb-btn--lg">
          Request viewing
        </button>
      </div>
    </form>
  );
}
