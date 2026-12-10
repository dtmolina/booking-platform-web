'use client';

import { useState } from 'react';
import { Field, described } from '@/components/ui/Field';
import { normaliseReference, REFERENCE_PATTERN } from '@/lib/demo/reference';
import { findBooking, transition, useDemo } from '@/lib/demo/store';
import { site } from '@/lib/site';
import { BookingSummaryCard } from './BookingSummaryCard';
import styles from './StatusLookup.module.css';

const NOT_FOUND = "We couldn't find a booking with those details.";
const MAX_FAILURES = 5;
const COOLDOWN_MS = 15 * 60_000;
const FAIL_KEY = 'vb-demo-lookup-failures';

function failures(): number[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(FAIL_KEY) ?? '[]') as number[];
    return list.filter((t) => t > Date.now() - COOLDOWN_MS);
  } catch {
    return [];
  }
}

export function StatusLookup({ initialRef }: { initialRef: string }) {
  const state = useDemo();
  const [reference, setReference] = useState(initialRef);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [found, setFound] = useState<{ ref: string; email: string } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [lostSent, setLostSent] = useState(false);

  const booking = found ? state.bookings.find((b) => b.reference === found.ref) : undefined;
  const space = booking ? state.spaces.find((s) => s.slug === booking.spaceSlug) : undefined;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const recent = failures();
    if (recent.length >= MAX_FAILURES) {
      setError('Too many attempts. Please wait 15 minutes and try again.');
      return;
    }
    const ref = normaliseReference(reference);
    const b = REFERENCE_PATTERN.test(ref) ? findBooking(ref, email) : undefined;
    if (!b) {
      sessionStorage.setItem(FAIL_KEY, JSON.stringify([...recent, Date.now()]));
      setError(NOT_FOUND);
      setFound(null);
      return;
    }
    setError('');
    setFound({ ref, email });
    setCancelling(false);
  }

  function cancel() {
    if (!booking) return;
    transition(
      booking.reference,
      'CANCELLED',
      { type: 'GUEST', name: 'Guest' },
      reason || 'Cancelled by the guest.',
    );
    setCancelling(false);
  }

  const canCancel = booking && ['PENDING', 'HOLD', 'CONFIRMED'].includes(booking.status);

  return (
    <div className={styles.grid}>
      <form className="vb-panel vb-panel--lg vb-stack" onSubmit={submit} noValidate>
        <h1 className="vb-title1">Check your booking</h1>
        <p className="vb-muted">Enter the reference from your confirmation email.</p>
        <Field id="ref" label="Booking reference" hint="For example EV-7K4M2Q">
          <input
            className="vb-input tabular"
            value={reference}
            onChange={(e) => setReference(e.target.value.toUpperCase())}
            autoComplete="off"
            maxLength={12}
            {...described('ref', undefined, true)}
          />
        </Field>
        <Field id="email" label="Email used to book">
          <input
            id="email"
            className="vb-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={254}
          />
        </Field>
        {error && (
          <p className="vb-alert vb-alert--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="vb-btn vb-btn--lg vb-btn--block">
          Find my booking
        </button>
        <p className="vb-footnote">
          Lost your reference?{' '}
          <button type="button" className="vb-link" onClick={() => setLostSent(true)}>
            Email me my bookings
          </button>
        </p>
        {lostSent && (
          <p className="vb-alert" role="status">
            In the live site we email your references to that address if it has bookings. Demo tip:
            try EV-7K4M2Q with alex.morgan@example.com.
          </p>
        )}
      </form>

      <div aria-live="polite">
        {booking && space ? (
          <div className="vb-panel vb-panel--lg vb-stack">
            <BookingSummaryCard booking={booking} space={space} />
            {cancelling ? (
              <div className={`vb-stack ${styles.cancelBox}`}>
                <p>
                  <strong>Cancel this booking?</strong> This can&apos;t be undone from here.
                  {booking.status === 'CONFIRMED' &&
                    ' Deposits are refundable up to 90 days before the event.'}
                </p>
                <Field id="reason" label="Reason (optional)">
                  <textarea
                    id="reason"
                    className="vb-textarea"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength={500}
                  />
                </Field>
                <div className="vb-btn-row">
                  <button type="button" className="vb-btn vb-btn--danger" onClick={cancel}>
                    Yes, cancel booking
                  </button>
                  <button
                    type="button"
                    className="vb-btn vb-btn--secondary"
                    onClick={() => setCancelling(false)}
                  >
                    Keep booking
                  </button>
                </div>
              </div>
            ) : (
              <div className="vb-btn-row">
                {booking.status === 'HOLD' && (
                  <button
                    type="button"
                    className="vb-btn"
                    onClick={() =>
                      transition(booking.reference, 'PENDING', { type: 'GUEST', name: 'Guest' })
                    }
                  >
                    Convert to booking request
                  </button>
                )}
                {canCancel && (
                  <a
                    className="vb-btn vb-btn--secondary"
                    href={`mailto:${site.email}?subject=${encodeURIComponent(`Change request ${booking.reference}`)}`}
                  >
                    Request a change
                  </a>
                )}
                {canCancel && (
                  <button
                    type="button"
                    className="vb-btn vb-btn--danger"
                    onClick={() => setCancelling(true)}
                  >
                    Cancel booking
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className={styles.placeholder}>
            <p className="vb-title3">Your booking will appear here</p>
            <p className="vb-muted vb-small">
              Demo bookings to try: EV-7K4M2Q with alex.morgan@example.com, or EV-B7C4TR with
              maya.chen@example.com.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
