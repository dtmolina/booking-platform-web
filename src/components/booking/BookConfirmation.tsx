'use client';

import Link from 'next/link';
import { ProgressSteps } from '@/components/ui/ProgressSteps';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SESSION_INFO } from '@/lib/demo/catalogue';
import { formatShort } from '@/lib/demo/dates';
import { icsFor } from '@/lib/demo/guest-view';
import { formatMoney } from '@/lib/demo/money';
import { transition, useDemo, useHydrated } from '@/lib/demo/store';
import { site } from '@/lib/site';
import { guestStatusLabel } from './BookingSummaryCard';
import styles from './Confirmation.module.css';

export function BookConfirmation({ reference }: { reference: string }) {
  const state = useDemo();
  const hydrated = useHydrated();
  const b = state.bookings.find((x) => x.reference === reference);

  if (!hydrated) {
    return <div className={`vb-skeleton ${styles.skeleton}`} aria-busy="true" />;
  }
  if (!b) {
    return (
      <div className={`${styles.wrap} vb-section vb-stack`}>
        <h1 className="vb-title2">We can&apos;t show this booking here</h1>
        <p className="vb-muted">Look it up with your reference and the email you booked with.</p>
        <Link href="/booking-status" className="vb-btn">
          Check booking status
        </Link>
      </div>
    );
  }
  const space = state.spaces.find((s) => s.slug === b.spaceSlug)!;
  const isHold = b.status === 'HOLD';

  function downloadIcs() {
    const blob = new Blob([icsFor(b!, space.name, site.name)], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b!.reference}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.wrap}>
      <ProgressSteps current={4} />
      <div className={styles.body}>
        <p className="vb-eyebrow">{isHold ? 'Date on hold' : 'Request received'}</p>
        <h1 className="vb-title1">
          {isHold
            ? `Thank you, ${b.firstName}. Your date is held for 7 days.`
            : `Thank you, ${b.firstName}. Your date is with our events team.`}
        </h1>
        <p className={styles.lead}>
          {isHold
            ? `The hold lapses automatically on ${formatShort(b.holdUntil!)} unless you convert it to a booking request. `
            : ''}
          In the live site we email a copy to {b.email}. Keep your reference to check progress at
          any time.
        </p>

        <div className={`vb-panel ${styles.refCard}`}>
          <div>
            <p className="vb-footnote">Booking reference</p>
            <p className={styles.ref}>{b.reference}</p>
          </div>
          <StatusBadge status={b.status} label={guestStatusLabel(b)} />
        </div>

        <div className={styles.grid}>
          <section aria-labelledby="next-h">
            <h2 id="next-h" className="vb-title3">
              What happens next
            </h2>
            <ol className="vb-timeline" style={{ marginTop: 16 }}>
              {isHold ? (
                <>
                  <li className="is-done">Free hold placed · today</li>
                  <li className="is-current">
                    Book a viewing or convert to a request before {formatShort(b.holdUntil!)}
                  </li>
                  <li>We review your request · within 2 working days</li>
                  <li>Confirmation email with deposit invoice (25%)</li>
                </>
              ) : (
                <>
                  <li className="is-done">Request received · today</li>
                  <li className="is-current">
                    We review availability and your requests · within 2 working days
                  </li>
                  <li>Confirmation email with deposit invoice (25%)</li>
                  <li>Deposit due within 14 days of confirmation</li>
                  <li>Final numbers and menu 30 days before the event</li>
                </>
              )}
            </ol>
          </section>
          <div className="vb-panel">
            <h2 className="vb-title3">{space.name}</h2>
            <dl className="vb-rows" style={{ marginTop: 16 }}>
              <div>
                <dt>Date</dt>
                <dd>{formatShort(b.date)}</dd>
              </div>
              <div>
                <dt>Session</dt>
                <dd>{SESSION_INFO[b.session].label}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{b.guests}</dd>
              </div>
              <div className="vb-rows__total">
                <dt>Estimated total</dt>
                <dd>{formatMoney(b.totalCents)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="vb-btn-row">
          {isHold && (
            <button
              type="button"
              className="vb-btn"
              onClick={() => transition(b.reference, 'PENDING', { type: 'GUEST', name: 'Guest' })}
            >
              Convert to booking request
            </button>
          )}
          <Link
            href={`/booking-status?ref=${b.reference}`}
            className={`vb-btn ${isHold ? 'vb-btn--secondary' : ''}`}
          >
            Check booking status
          </Link>
          <button type="button" className="vb-btn vb-btn--secondary" onClick={downloadIcs}>
            Add to calendar
          </button>
          <Link href="/" className="vb-btn vb-btn--secondary">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
