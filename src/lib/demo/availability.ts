import { BOOKING_HORIZON_DAYS, SESSIONS } from './catalogue';
import { addDays, parseIso } from './dates';
import type { Booking, BookingStatus, Closure, Session, Space } from './types';

/** Statuses that hold their own space and session. */
export const BLOCKING: BookingStatus[] = ['PENDING', 'HOLD', 'CONFIRMED'];

export type SessionState = 'OPEN' | 'BOOKED' | 'EXCLUSIVE' | 'CLOSED' | 'PAST';
export type DayState = 'open' | 'limited' | 'booked' | 'closed' | 'past';

export interface AvailabilityContext {
  bookings: Booking[];
  closures: Closure[];
  today: string;
}

/** Full day overlaps both halves; daytime and evening don't overlap each other. */
export function overlaps(a: Session, b: Session): boolean {
  return a === b || a === 'FULL_DAY' || b === 'FULL_DAY';
}

export function inSeason(space: Space, date: string): boolean {
  if (!space.season) return true;
  const month = parseIso(date).getUTCMonth() + 1;
  const [start, end] = space.season;
  return start <= end ? month >= start && month <= end : month >= start || month <= end;
}

export function isBookableDate(date: string, today: string): boolean {
  return date > today && date <= addDays(today, BOOKING_HORIZON_DAYS);
}

/** A confirmed booking in any other space reserves the whole estate for the date. */
export function exclusiveBooking(
  space: Space,
  date: string,
  ctx: AvailabilityContext,
  ignoreRef?: string,
): Booking | undefined {
  return ctx.bookings.find(
    (b) =>
      b.date === date &&
      b.status === 'CONFIRMED' &&
      b.spaceSlug !== space.slug &&
      b.reference !== ignoreRef,
  );
}

export function sessionState(
  space: Space,
  date: string,
  session: Session,
  ctx: AvailabilityContext,
  ignoreRef?: string,
): SessionState {
  if (!isBookableDate(date, ctx.today)) return 'PAST';
  if (
    !space.active ||
    !inSeason(space, date) ||
    ctx.closures.some((c) => c.spaceSlug === space.slug && c.date === date)
  ) {
    return 'CLOSED';
  }
  if (exclusiveBooking(space, date, ctx, ignoreRef)) return 'EXCLUSIVE';
  const clash = ctx.bookings.some(
    (b) =>
      b.reference !== ignoreRef &&
      b.spaceSlug === space.slug &&
      b.date === date &&
      BLOCKING.includes(b.status) &&
      overlaps(b.session, session),
  );
  return clash ? 'BOOKED' : 'OPEN';
}

export function sessionStates(
  space: Space,
  date: string,
  ctx: AvailabilityContext,
): Record<Session, SessionState> {
  return Object.fromEntries(SESSIONS.map((s) => [s, sessionState(space, date, s, ctx)])) as Record<
    Session,
    SessionState
  >;
}

export function dayState(space: Space, date: string, ctx: AvailabilityContext): DayState {
  const states = Object.values(sessionStates(space, date, ctx));
  if (states.includes('PAST')) return 'past';
  const open = states.filter((s) => s === 'OPEN').length;
  if (open === states.length) return 'open';
  if (open > 0) return 'limited';
  return states.includes('CLOSED') ? 'closed' : 'booked';
}

export function openSessions(space: Space, date: string, ctx: AvailabilityContext): Session[] {
  const states = sessionStates(space, date, ctx);
  return SESSIONS.filter((s) => states[s] === 'OPEN');
}

/** Up to `count` nearest dates (either side) with at least one open session. */
export function nearestFreeDates(
  space: Space,
  date: string,
  ctx: AvailabilityContext,
  count = 3,
): string[] {
  const found: string[] = [];
  for (let step = 1; step <= 60 && found.length < count; step++) {
    for (const candidate of [addDays(date, -step), addDays(date, step)]) {
      if (found.length < count && openSessions(space, candidate, ctx).length > 0) {
        found.push(candidate);
      }
    }
  }
  return found.sort();
}
