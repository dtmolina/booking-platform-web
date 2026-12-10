'use client';

import { useRouter } from 'next/navigation';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { diffDays, formatWdDayMonth, todayIso } from '@/lib/demo/dates';
import { formatDollars } from '@/lib/demo/money';
import type { Booking, Space } from '@/lib/demo/types';
import { customerName, spaceSession } from './adminFormat';

export function holdLabel(b: Booking, today = todayIso()): string | undefined {
  if (b.status !== 'HOLD' || !b.holdUntil) return undefined;
  const left = diffDays(b.holdUntil, today);
  return `Hold · ${left <= 0 ? 'ends today' : `${left} day${left === 1 ? '' : 's'}`}`;
}

export function BookingTable({ bookings, spaces }: { bookings: Booking[]; spaces: Space[] }) {
  const router = useRouter();
  const today = todayIso();
  return (
    <div className="vb-table-wrap">
      <table className="vb-table vb-table--rows">
        <thead>
          <tr>
            <th scope="col">Reference</th>
            <th scope="col">Event date</th>
            <th scope="col">Customer</th>
            <th scope="col">Space · session</th>
            <th scope="col">Guests</th>
            <th scope="col">Total</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.reference} onClick={() => router.push(`/admin/bookings/${b.reference}`)}>
              <td className="num">
                <a
                  href={`/admin/bookings/${b.reference}`}
                  onClick={(e) => {
                    e.preventDefault();
                    router.push(`/admin/bookings/${b.reference}`);
                  }}
                >
                  {b.reference}
                </a>
              </td>
              <td className="num">
                {formatWdDayMonth(b.date)}
                {b.date.slice(0, 4) !== today.slice(0, 4) ? ` ${b.date.slice(0, 4)}` : ''}
              </td>
              <td>{customerName(b)}</td>
              <td>{spaceSession(b, spaces)}</td>
              <td className="num">{b.guests}</td>
              <td className="num">{formatDollars(b.totalCents)}</td>
              <td>
                <StatusBadge status={b.status} label={holdLabel(b, today)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
