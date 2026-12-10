import { addDays, todayIso } from './dates';
import {
  SlotTakenError,
  canTransition,
  createBooking,
  findBooking,
  resetDemo,
  settle,
  transition,
  type NewBookingInput,
} from './store';
import { seedState } from './seed';

const date = addDays(todayIso(), 200);
const input = (over: Partial<NewBookingInput> = {}): NewBookingInput => ({
  spaceSlug: 'the-library',
  date,
  session: 'DAYTIME',
  guests: 30,
  occasion: 'CORPORATE',
  layout: 'Boardroom',
  firstName: 'Test',
  lastName: 'Guest',
  email: 'Test.Guest@Example.com',
  phone: '+00 7000 000000',
  extras: { dinner: false, drinks: false, suites: 0 },
  hold: false,
  ...over,
});

beforeEach(() => {
  localStorage.clear();
  resetDemo();
});

describe('demo store', () => {
  it('creates a request and finds it only with the matching email', () => {
    const b = createBooking(input());
    expect(b.status).toBe('PENDING');
    expect(findBooking(b.reference, 'test.guest@example.com')?.reference).toBe(b.reference);
    expect(findBooking(b.reference, 'someone@example.com')).toBeUndefined();
    expect(JSON.parse(localStorage.getItem('vb-demo-state')!).bookings).toHaveLength(
      seedState(todayIso()).bookings.length + 1,
    );
  });

  it('refuses a second booking for an overlapping session', () => {
    createBooking(input());
    expect(() => createBooking(input({ session: 'FULL_DAY' }))).toThrow(SlotTakenError);
    expect(() => createBooking(input({ session: 'EVENING' }))).not.toThrow();
  });

  it('confirming declines open requests in other spaces that day', () => {
    const a = createBooking(input());
    const b = createBooking(input({ spaceSlug: 'the-grand-hall', guests: 100, hold: true }));
    const r = transition(a.reference, 'CONFIRMED', { type: 'STAFF', name: 'Dana' });
    expect(r.booking.status).toBe('CONFIRMED');
    expect(r.autoDeclined.map((x) => x.reference)).toEqual([b.reference]);
    expect(() =>
      createBooking(input({ spaceSlug: 'the-garden-terrace', session: 'EVENING' })),
    ).toThrow(SlotTakenError);
  });

  it('enforces who can make each status change', () => {
    expect(canTransition('PENDING', 'CONFIRMED', 'GUEST')).toBe(false);
    expect(canTransition('CONFIRMED', 'CANCELLED', 'GUEST')).toBe(true);
    expect(canTransition('CANCELLED', 'CONFIRMED', 'STAFF')).toBe(false);
  });

  it('settles stale statuses when the data is loaded', () => {
    const today = todayIso();
    const s = seedState(addDays(today, -30));
    const settled = settle(s, today);
    const past = settled.bookings.filter((b) => b.date < today);
    expect(past.every((b) => !['PENDING', 'HOLD', 'CONFIRMED'].includes(b.status))).toBe(true);
  });
});
