import { addDays, monthOf } from './dates';
import type { Booking } from './types';

export function depositOverdue(b: Booking, today: string): boolean {
  return (
    b.status === 'CONFIRMED' &&
    !b.depositReceivedAt &&
    !!b.confirmedAt &&
    addDays(b.confirmedAt, 14) < today
  );
}

export function kpis(bookings: Booking[], today: string) {
  const month = monthOf(today);
  return {
    pending: bookings.filter((b) => b.status === 'PENDING').length,
    holdsExpiring: bookings.filter(
      (b) => b.status === 'HOLD' && b.holdUntil && b.holdUntil <= addDays(today, 2),
    ).length,
    confirmedThisMonth: bookings.filter(
      (b) =>
        (b.status === 'CONFIRMED' || b.status === 'COMPLETED') &&
        b.confirmedAt &&
        monthOf(b.confirmedAt) === month,
    ).length,
    depositsOverdue: bookings.filter((b) => depositOverdue(b, today)).length,
  };
}
