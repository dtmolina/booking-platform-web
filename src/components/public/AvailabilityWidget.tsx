'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Stepper } from '@/components/ui/Stepper';
import { OCCASIONS } from '@/lib/demo/catalogue';
import { addDays, addMonths, formatMonth, monthOf, todayIso } from '@/lib/demo/dates';
import { useDemo, useHydrated } from '@/lib/demo/store';
import type { Occasion } from '@/lib/demo/types';
import styles from './AvailabilityWidget.module.css';

export interface SearchValues {
  date?: string;
  occasion?: Occasion;
  guests?: number;
  space?: string;
  month?: string;
  mode?: 'date' | 'flexible';
}

/** The "Check availability" form: specific date or flexible month. */
export function AvailabilityWidget({
  initial = {},
  floating = true,
  compact = false,
}: {
  initial?: SearchValues;
  floating?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const { spaces } = useDemo();
  const hydrated = useHydrated();
  const today = todayIso();
  const [mode, setMode] = useState<'date' | 'flexible'>(initial.mode ?? 'date');
  const [date, setDate] = useState(initial.date ?? '');
  const [month, setMonth] = useState(initial.month ?? addMonths(monthOf(today), 6));
  const [occasion, setOccasion] = useState<Occasion>(initial.occasion ?? 'WEDDING');
  const [guests, setGuests] = useState(initial.guests ?? 120);
  const [space, setSpace] = useState(initial.space ?? '');
  const [error, setError] = useState('');

  const months = Array.from({ length: 18 }, (_, i) => addMonths(monthOf(addDays(today, 1)), i));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'date' && !date) {
      setError('Choose an event date');
      return;
    }
    const q = new URLSearchParams({ occasion: occasion.toLowerCase(), guests: String(guests) });
    if (mode === 'date') q.set('date', date);
    else q.set('month', month);
    if (space) q.set('space', space);
    router.push(`/availability?${q.toString()}`);
  }

  return (
    <form
      className={`${styles.widget} ${floating ? styles.floating : ''} ${compact ? styles.compact : ''}`}
      onSubmit={submit}
      aria-label="Check availability"
      noValidate
    >
      {!compact && (
        <div className={styles.head}>
          <h2 className="vb-title3">Check availability</h2>
          <div className="vb-seg" role="group" aria-label="Search by">
            <button type="button" aria-pressed={mode === 'date'} onClick={() => setMode('date')}>
              Specific date
            </button>
            <button
              type="button"
              aria-pressed={mode === 'flexible'}
              onClick={() => setMode('flexible')}
            >
              Flexible dates
            </button>
          </div>
        </div>
      )}
      <div className={styles.cells}>
        <div className={styles.cell}>
          {mode === 'date' ? (
            <>
              <label htmlFor="w-date">Event date</label>
              <input
                id="w-date"
                type="date"
                value={date}
                min={hydrated ? addDays(today, 1) : undefined}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError('');
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'w-date-err' : undefined}
              />
            </>
          ) : (
            <>
              <label htmlFor="w-month">Month</label>
              <select id="w-month" value={month} onChange={(e) => setMonth(e.target.value)}>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {formatMonth(m)}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
        <div className={styles.cell}>
          <label htmlFor="w-occasion">Occasion</label>
          <select
            id="w-occasion"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value as Occasion)}
          >
            {OCCASIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.cell}>
          <span className={styles.cellLabel} id="w-guests-label">
            Guests
          </span>
          <Stepper
            label="Guests"
            value={guests}
            onChange={setGuests}
            min={10}
            max={400}
            step={10}
          />
        </div>
        <div className={styles.cell}>
          <label htmlFor="w-space">Space</label>
          <select id="w-space" value={space} onChange={(e) => setSpace(e.target.value)}>
            <option value="">Any space</option>
            {spaces.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={styles.submit}>
          {compact ? 'Update search' : 'View availability'}
        </button>
      </div>
      {error ? (
        <p className="vb-error" id="w-date-err" role="alert">
          {error}
        </p>
      ) : (
        !compact && (
          <p className="vb-footnote">
            Spaces for 20 to 220 guests indoors, up to 300 on the Lawns in summer ·{' '}
            <a className="vb-link" href="/viewings">
              Book a viewing
            </a>
          </p>
        )
      )}
    </form>
  );
}
