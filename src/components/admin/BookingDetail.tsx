'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { depositOverdue } from '@/lib/demo/admin-stats';
import { SESSION_INFO, occasionLabel } from '@/lib/demo/catalogue';
import { addDays, formatLong, formatShort, todayIso } from '@/lib/demo/dates';
import { formatMoney } from '@/lib/demo/money';
import {
  addNote,
  canTransition,
  recordDeposit,
  transition,
  useDemo,
  useStaffSession,
} from '@/lib/demo/store';
import type { BookingEvent, BookingStatus } from '@/lib/demo/types';
import styles from './Admin.module.css';
import { holdLabel } from './BookingTable';

const EVENT_LABEL: Record<BookingEvent['type'], string> = {
  CREATED: 'Request received',
  HOLD_PLACED: 'Hold placed',
  CONFIRMED: 'Confirmed',
  DECLINED: 'Declined',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  EXPIRED: 'Hold lapsed',
  DEPOSIT_RECEIVED: 'Deposit received',
  NOTE: 'Note',
};

const stamp = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

type Pending = { to: BookingStatus; label: string; needsReason: boolean } | null;

export function BookingDetail({ reference }: { reference: string }) {
  const state = useDemo();
  const staff = useStaffSession();
  const [pending, setPending] = useState<Pending>(null);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const b = state.bookings.find((x) => x.reference === reference);
  const today = todayIso();

  if (!b) {
    return (
      <div className="vb-section vb-stack">
        <h1 className="vb-title2">Booking not found</h1>
        <Link href="/admin/bookings" className="vb-link">
          Back to bookings
        </Link>
      </div>
    );
  }
  const space = state.spaces.find((s) => s.slug === b.spaceSlug)!;
  const actor = { type: 'STAFF' as const, name: staff?.name ?? 'Staff' };
  const due = b.confirmedAt ? addDays(b.confirmedAt, 14) : undefined;
  const sameDay = state.bookings.filter(
    (x) =>
      x.date === b.date &&
      x.reference !== b.reference &&
      ['PENDING', 'HOLD', 'CONFIRMED'].includes(x.status),
  );

  function run() {
    if (!pending) return;
    try {
      const r = transition(b!.reference, pending.to, actor, reason);
      setMessage({
        kind: 'ok',
        text:
          (
            {
              CONFIRMED: 'Booking confirmed.',
              DECLINED: 'Request declined.',
              CANCELLED: 'Booking cancelled.',
            } as Record<string, string>
          )[pending.to] +
          (r.autoDeclined.length
            ? ` ${r.autoDeclined.length} other request${r.autoDeclined.length === 1 ? '' : 's'} on this date ${r.autoDeclined.length === 1 ? 'was' : 'were'} declined automatically (exclusive use).`
            : '') +
          ' In the live system the guest gets an email.',
      });
    } catch (e) {
      setMessage({ kind: 'error', text: (e as Error).message });
    }
    setPending(null);
    setReason('');
  }

  const actions: Pending[] = [
    canTransition(b.status, 'CONFIRMED', 'STAFF')
      ? { to: 'CONFIRMED', label: 'Confirm booking', needsReason: false }
      : null,
    canTransition(b.status, 'DECLINED', 'STAFF')
      ? { to: 'DECLINED', label: 'Decline', needsReason: true }
      : null,
    canTransition(b.status, 'CANCELLED', 'STAFF')
      ? { to: 'CANCELLED', label: 'Cancel booking', needsReason: true }
      : null,
  ];

  return (
    <>
      <p className="vb-footnote" style={{ marginTop: 24 }}>
        <Link href="/admin/bookings" className="vb-link">
          Bookings
        </Link>{' '}
        / {b.reference}
      </p>
      <div className={styles.pageHead}>
        <div>
          <h1 className="vb-title1 tabular">{b.reference}</h1>
          <p className="vb-muted">
            {b.eventName || `${occasionLabel(b.occasion)} for ${b.firstName} ${b.lastName}`}
          </p>
        </div>
        <StatusBadge status={b.status} label={holdLabel(b, today)} />
      </div>

      {message && (
        <p
          className={`vb-alert ${message.kind === 'ok' ? 'vb-alert--ok' : 'vb-alert--error'}`}
          role="status"
          style={{ marginBottom: 16 }}
        >
          {message.text}
        </p>
      )}

      <div className={styles.twoCol}>
        <div className="vb-stack">
          <section className="vb-panel">
            <h2 className="vb-title3">Event</h2>
            <dl className="vb-rows" style={{ marginTop: 16 }}>
              <div>
                <dt>Space</dt>
                <dd>{space.name}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{formatLong(b.date)}</dd>
              </div>
              <div>
                <dt>Session</dt>
                <dd>
                  {SESSION_INFO[b.session].label} · {SESSION_INFO[b.session].hours}
                </dd>
              </div>
              <div>
                <dt>Occasion</dt>
                <dd>{occasionLabel(b.occasion)}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>
                  {b.guests} · {b.layout}
                </dd>
              </div>
              {b.holdUntil && b.status === 'HOLD' && (
                <div>
                  <dt>Hold ends</dt>
                  <dd>{formatShort(b.holdUntil)}</dd>
                </div>
              )}
            </dl>
            {b.notes && (
              <div style={{ marginTop: 16 }}>
                <p className="vb-footnote">Special requests</p>
                <p className="vb-small">{b.notes}</p>
              </div>
            )}
            {sameDay.length > 0 && (
              <p className="vb-alert vb-alert--warn vb-small" style={{ marginTop: 16 }}>
                Also on this date:{' '}
                {sameDay.map((x, i) => (
                  <span key={x.reference}>
                    {i > 0 && ', '}
                    <Link className="vb-link" href={`/admin/bookings/${x.reference}`}>
                      {x.reference}
                    </Link>{' '}
                    ({x.status.toLowerCase()})
                  </span>
                ))}
                . Confirming one booking declines the other open requests.
              </p>
            )}
          </section>

          <section className="vb-panel">
            <h2 className="vb-title3">Customer</h2>
            <dl className="vb-rows" style={{ marginTop: 16 }}>
              <div>
                <dt>Name</dt>
                <dd>
                  {b.firstName} {b.lastName}
                </dd>
              </div>
              {b.company && (
                <div>
                  <dt>Company</dt>
                  <dd>{b.company}</dd>
                </div>
              )}
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="vb-link" href={`mailto:${b.email}`}>
                    {b.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a className="vb-link" href={`tel:${b.phone.replace(/\s/g, '')}`}>
                    {b.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          <section className="vb-panel">
            <h2 className="vb-title3">History</h2>
            <ol className="vb-timeline" style={{ marginTop: 16 }}>
              {[...b.events].reverse().map((e, i) => (
                <li key={`${e.at}-${i}`} className="is-done">
                  {EVENT_LABEL[e.type]} · {e.by}
                  {e.text && <span className="vb-muted">: {e.text}</span>}
                  <small>{stamp(e.at)}</small>
                </li>
              ))}
            </ol>
            <form
              className="vb-stack"
              style={{ marginTop: 20 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                addNote(b.reference, actor.name, note);
                setNote('');
              }}
            >
              <Field id="note" label="Internal note" hint="Staff only; guests never see notes.">
                <textarea
                  id="note"
                  className="vb-textarea"
                  value={note}
                  maxLength={1000}
                  onChange={(e) => setNote(e.target.value)}
                  aria-describedby="note-msg"
                />
              </Field>
              <div>
                <button
                  type="submit"
                  className="vb-btn vb-btn--secondary vb-btn--sm"
                  disabled={!note.trim()}
                >
                  Add note
                </button>
              </div>
            </form>
          </section>
        </div>

        <div className="vb-stack">
          <section className="vb-panel">
            <h2 className="vb-title3">Actions</h2>
            {pending ? (
              <div className="vb-stack" style={{ marginTop: 16 }}>
                <p className="vb-small">
                  <strong>{pending.label}?</strong>{' '}
                  {pending.to === 'CONFIRMED'
                    ? `This reserves the whole estate on ${formatShort(b.date)} and declines other open requests that day.`
                    : 'The guest will be told by email.'}
                </p>
                {pending.needsReason && (
                  <Field id="reason" label="Reason shown to the guest">
                    <textarea
                      id="reason"
                      className="vb-textarea"
                      value={reason}
                      maxLength={500}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </Field>
                )}
                <div className="vb-btn-row">
                  <button
                    type="button"
                    className={`vb-btn vb-btn--sm ${pending.to === 'CONFIRMED' ? '' : 'vb-btn--danger'}`}
                    onClick={run}
                  >
                    Yes, {pending.label.toLowerCase()}
                  </button>
                  <button
                    type="button"
                    className="vb-btn vb-btn--secondary vb-btn--sm"
                    onClick={() => setPending(null)}
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : actions.some(Boolean) ? (
              <div className="vb-stack" style={{ marginTop: 16 }}>
                {actions.filter(Boolean).map((a) => (
                  <button
                    key={a!.to}
                    type="button"
                    className={`vb-btn vb-btn--block ${a!.to === 'CONFIRMED' ? '' : a!.to === 'CANCELLED' ? 'vb-btn--danger' : 'vb-btn--secondary'}`}
                    onClick={() => {
                      setMessage(null);
                      setPending(a);
                    }}
                  >
                    {a!.label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="vb-muted vb-small" style={{ marginTop: 12 }}>
                No status changes are possible for a {b.status.toLowerCase()} booking.
              </p>
            )}
          </section>

          <section className="vb-panel">
            <h2 className="vb-title3">Price</h2>
            <dl className="vb-rows" style={{ marginTop: 16 }}>
              <div>
                <dt>Space hire</dt>
                <dd>{formatMoney(b.spaceHireCents)}</dd>
              </div>
              <div>
                <dt>Extras</dt>
                <dd>{formatMoney(b.extrasCents)}</dd>
              </div>
              <div>
                <dt>Tax (10%)</dt>
                <dd>{formatMoney(b.taxCents)}</dd>
              </div>
              <div className="vb-rows__total">
                <dt>Total</dt>
                <dd>{formatMoney(b.totalCents)}</dd>
              </div>
              <div>
                <dt>Deposit (25%)</dt>
                <dd>{formatMoney(b.depositCents)}</dd>
              </div>
            </dl>
            <p className="vb-footnote" style={{ marginTop: 8 }}>
              Extras:{' '}
              {[
                b.extras.dinner && 'dinner',
                b.extras.drinks && 'drinks',
                b.extras.suites && `${b.extras.suites} suites`,
              ]
                .filter(Boolean)
                .join(', ') || 'none'}
            </p>
            <div style={{ marginTop: 16 }}>
              {b.depositReceivedAt ? (
                <p className="vb-alert vb-alert--ok vb-small">
                  Deposit received {formatShort(b.depositReceivedAt)}
                </p>
              ) : b.status === 'CONFIRMED' ? (
                <div className="vb-stack">
                  <p
                    className={`vb-alert vb-small ${depositOverdue(b, today) ? 'vb-alert--error' : 'vb-alert--warn'}`}
                  >
                    Deposit {depositOverdue(b, today) ? 'overdue since' : 'due'}{' '}
                    {due ? formatShort(due) : ''}
                  </p>
                  <button
                    type="button"
                    className="vb-btn vb-btn--secondary vb-btn--sm"
                    onClick={() => recordDeposit(b.reference, actor.name)}
                  >
                    Record deposit received
                  </button>
                </div>
              ) : (
                <p className="vb-footnote">Deposit is invoiced after confirmation.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
