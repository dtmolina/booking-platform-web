'use client';

import { StatusBadge } from '@/components/ui/StatusBadge';
import { SESSION_INFO } from '@/lib/demo/catalogue';
import { formatDayMonth, formatShort, todayIso } from '@/lib/demo/dates';
import { depositDueDate, guestTimeline } from '@/lib/demo/guest-view';
import { formatMoney } from '@/lib/demo/money';
import type { Booking, Space } from '@/lib/demo/types';

export function guestStatusLabel(b: Booking): string | undefined {
  if (b.status === 'PENDING') return 'Pending review';
  if (b.status === 'HOLD' && b.holdUntil)
    return `On hold until ${formatShort(b.holdUntil).replace(/ \d{4}$/, '')}`;
  return undefined;
}

/** Booking details and guest timeline, used on the status page. */
export function BookingSummaryCard({ booking: b, space }: { booking: Booking; space: Space }) {
  const due = depositDueDate(b);
  return (
    <div className="vb-stack">
      <div
        style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'start' }}
      >
        <div>
          <p className="vb-footnote tabular">{b.reference}</p>
          <h2 className="vb-title2">{space.name}</h2>
        </div>
        <StatusBadge status={b.status} label={guestStatusLabel(b)} />
      </div>
      <dl className="vb-rows">
        <div>
          <dt>Date</dt>
          <dd>
            {formatShort(b.date)} · {SESSION_INFO[b.session].label}
          </dd>
        </div>
        <div>
          <dt>Guests</dt>
          <dd>
            {b.guests} · {b.layout.replace(/ \(.*\)/, '')}
          </dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatMoney(b.totalCents)}</dd>
        </div>
        <div>
          <dt>Deposit</dt>
          <dd>
            {formatMoney(b.depositCents)}
            {b.status === 'CONFIRMED' && due && !b.depositReceivedAt && (
              <span style={{ color: 'var(--vb-brass)' }}> · due {formatDayMonth(due)}</span>
            )}
            {b.depositReceivedAt && <span className="vb-muted"> · received</span>}
          </dd>
        </div>
      </dl>
      <ol className="vb-timeline" aria-label="Progress">
        {guestTimeline(b, todayIso()).map((s) => (
          <li
            key={s.label}
            className={s.state === 'done' ? 'is-done' : s.state === 'current' ? 'is-current' : ''}
          >
            {s.label}
          </li>
        ))}
      </ol>
    </div>
  );
}
