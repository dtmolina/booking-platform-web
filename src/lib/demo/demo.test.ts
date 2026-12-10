import { dayState, nearestFreeDates, overlaps, sessionState } from './availability';
import { SEED_SPACES } from './catalogue';
import { addDays, formatLong, startOfWeek, weekday } from './dates';
import { guestTimeline, icsFor } from './guest-view';
import { dayBand, quote } from './pricing';
import { REFERENCE_PATTERN, newReference, normaliseReference } from './reference';
import { seedBookings } from './seed';
import type { Booking } from './types';

const hall = SEED_SPACES[0];
const terrace = SEED_SPACES[1];
const lawns = SEED_SPACES[3];
const today = '2026-12-10';

function booking(over: Partial<Booking>): Booking {
  return {
    ...seedBookings(today)[0],
    reference: 'EV-AAAAAA',
    spaceSlug: hall.slug,
    date: '2027-06-12',
    session: 'DAYTIME',
    status: 'PENDING',
    ...over,
  };
}

describe('dates', () => {
  it('formats and steps dates without time-zone drift', () => {
    expect(formatLong('2027-06-13')).toBe('Sunday 13 June 2027');
    expect(weekday('2027-06-12')).toBe(6);
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(startOfWeek('2027-06-13')).toBe('2027-06-07');
  });
});

describe('pricing', () => {
  it('uses the right day band', () => {
    expect(dayBand('2027-06-12')).toBe('SAT');
    expect(dayBand('2027-06-13')).toBe('FRI_SUN');
    expect(dayBand('2027-06-10')).toBe('MON_THU');
  });

  it('matches the spec example: hall full day Saturday, dinner for 120, 4 suites', () => {
    const q = quote(hall, 'FULL_DAY', '2027-06-12', 120, {
      dinner: true,
      drinks: false,
      suites: 4,
    });
    expect(q.spaceHireCents).toBe(480_000);
    expect(q.taxCents).toBe(160_400);
    expect(q.totalCents).toBe(1_764_400);
    expect(q.depositCents).toBe(441_100);
  });
});

describe('availability', () => {
  const ctx = (bookings: Booking[]) => ({ bookings, closures: [], today });

  it('treats full day as overlapping both halves', () => {
    expect(overlaps('FULL_DAY', 'EVENING')).toBe(true);
    expect(overlaps('DAYTIME', 'EVENING')).toBe(false);
  });

  it('blocks the same space and session for pending, hold and confirmed bookings', () => {
    const c = ctx([booking({ status: 'HOLD' })]);
    expect(sessionState(hall, '2027-06-12', 'DAYTIME', c)).toBe('BOOKED');
    expect(sessionState(hall, '2027-06-12', 'FULL_DAY', c)).toBe('BOOKED');
    expect(sessionState(hall, '2027-06-12', 'EVENING', c)).toBe('OPEN');
    expect(dayState(hall, '2027-06-12', c)).toBe('limited');
  });

  it('only a confirmed booking makes the date exclusive for other spaces', () => {
    expect(sessionState(terrace, '2027-06-12', 'EVENING', ctx([booking({})]))).toBe('OPEN');
    expect(
      sessionState(terrace, '2027-06-12', 'EVENING', ctx([booking({ status: 'CONFIRMED' })])),
    ).toBe('EXCLUSIVE');
  });

  it('ignores cancelled bookings, past dates and out-of-season dates', () => {
    const c = ctx([booking({ status: 'CANCELLED' })]);
    expect(sessionState(hall, '2027-06-12', 'DAYTIME', c)).toBe('OPEN');
    expect(sessionState(hall, today, 'DAYTIME', c)).toBe('PAST');
    expect(sessionState(lawns, '2027-01-15', 'DAYTIME', c)).toBe('CLOSED');
    expect(sessionState(lawns, '2027-07-15', 'DAYTIME', c)).toBe('OPEN');
  });

  it('suggests nearby free dates', () => {
    const c = ctx([booking({ session: 'FULL_DAY' })]);
    expect(nearestFreeDates(hall, '2027-06-12', c)).toEqual([
      '2027-06-10',
      '2027-06-11',
      '2027-06-13',
    ]);
  });
});

describe('references', () => {
  it('generates unique references in the agreed format', () => {
    const taken = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const r = newReference(taken);
      expect(r).toMatch(REFERENCE_PATTERN);
      expect(taken.has(r)).toBe(false);
      taken.add(r);
    }
    expect(normaliseReference(' ev7k4m2q ')).toBe('EV-7K4M2Q');
  });
});

describe('seed data', () => {
  it('has unique, valid references and no clashing bookings', () => {
    const all = seedBookings(today);
    expect(new Set(all.map((b) => b.reference)).size).toBe(all.length);
    for (const b of all) expect(b.reference).toMatch(REFERENCE_PATTERN);
    const live = all.filter((b) => ['PENDING', 'HOLD', 'CONFIRMED'].includes(b.status));
    for (const b of live) {
      const others = live.filter((o) => o !== b && o.date === b.date);
      expect(
        others.some((o) => o.spaceSlug === b.spaceSlug && overlaps(o.session, b.session)),
      ).toBe(false);
      if (b.status === 'CONFIRMED') expect(others).toEqual([]);
    }
  });
});

describe('guest view', () => {
  it('shows the deposit as the current step after confirmation', () => {
    const steps = guestTimeline(
      booking({ status: 'CONFIRMED', confirmedAt: '2027-02-19', depositReceivedAt: undefined }),
      today,
    );
    expect(steps.find((s) => s.state === 'current')?.label).toBe('Deposit due · 5 Mar 2027');
  });

  it('builds a calendar file that ends after midnight for evening sessions', () => {
    const ics = icsFor(booking({ session: 'EVENING' }), 'The Grand Hall', 'Business Name');
    expect(ics).toContain('DTSTART:20270612T180000');
    expect(ics).toContain('DTEND:20270613T010000');
  });
});
