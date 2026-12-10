import { SEED_SPACES } from './catalogue';
import { addDays } from './dates';
import { NO_EXTRAS, quote } from './pricing';
import type {
  Booking,
  BookingEvent,
  BookingExtras,
  BookingStatus,
  DemoState,
  Occasion,
  Session,
} from './types';

export const DEMO_VERSION = 1;

interface SeedRow {
  ref: string;
  /** Days from today, or a fixed YYYY-MM-DD date. */
  when: number | string;
  space: string;
  session: Session;
  guests: number;
  occasion: Occasion;
  first: string;
  last: string;
  company?: string;
  status: BookingStatus;
  createdDaysAgo: number;
  confirmedDaysAgo?: number;
  depositPaid?: boolean;
  extras?: Partial<BookingExtras>;
  reason?: string;
  eventName?: string;
  notes?: string;
}

const ROWS: SeedRow[] = [
  {
    ref: 'EV-3P9DXW',
    when: 3,
    space: 'the-library',
    session: 'DAYTIME',
    guests: 40,
    occasion: 'CORPORATE',
    first: 'Jordan',
    last: 'Lee',
    company: 'Northfield Ltd',
    status: 'CONFIRMED',
    createdDaysAgo: 40,
    confirmedDaysAgo: 38,
    depositPaid: true,
    extras: { dinner: true },
    eventName: 'Northfield strategy day',
  },
  {
    ref: 'EV-9TQ2LA',
    when: 6,
    space: 'the-library',
    session: 'DAYTIME',
    guests: 24,
    occasion: 'CORPORATE',
    first: 'Mei',
    last: 'Tanaka',
    company: 'Harbour & Co',
    status: 'CONFIRMED',
    createdDaysAgo: 12,
    confirmedDaysAgo: 3,
  },
  {
    ref: 'EV-H2M8RT',
    when: 10,
    space: 'the-garden-terrace',
    session: 'EVENING',
    guests: 90,
    occasion: 'CELEBRATION',
    first: 'Sam',
    last: 'Rivera',
    status: 'HOLD',
    createdDaysAgo: 5,
    eventName: "Sam's 40th",
  },
  {
    ref: 'EV-Q6V7NB',
    when: 12,
    space: 'the-grand-hall',
    session: 'EVENING',
    guests: 180,
    occasion: 'WEDDING',
    first: 'Priya',
    last: 'Shah',
    status: 'CANCELLED',
    createdDaysAgo: 60,
    confirmedDaysAgo: 58,
    reason: 'The couple moved the wedding abroad.',
  },
  {
    ref: 'EV-B7C4TR',
    when: 17,
    space: 'the-grand-hall',
    session: 'FULL_DAY',
    guests: 160,
    occasion: 'WEDDING',
    first: 'Maya',
    last: 'Chen',
    status: 'CONFIRMED',
    createdDaysAgo: 30,
    confirmedDaysAgo: 20,
    extras: { dinner: true, drinks: true, suites: 6 },
    eventName: 'Chen & Brooks wedding',
  },
  {
    ref: 'EV-K2W9PL',
    when: 18,
    space: 'the-library',
    session: 'EVENING',
    guests: 30,
    occasion: 'PRIVATE_DINING',
    first: 'Leo',
    last: 'Park',
    status: 'PENDING',
    createdDaysAgo: 2,
    extras: { dinner: true },
    notes: 'Vegetarian menu for 4 guests.',
  },
  {
    ref: 'EV-D9S4QA',
    when: 20,
    space: 'the-grand-hall',
    session: 'DAYTIME',
    guests: 80,
    occasion: 'CORPORATE',
    first: 'Ines',
    last: 'Duarte',
    company: 'Atlas Freight',
    status: 'DECLINED',
    createdDaysAgo: 9,
    reason: 'The hall is closed for maintenance that morning.',
  },
  {
    ref: 'EV-N5D3HX',
    when: 24,
    space: 'the-garden-terrace',
    session: 'DAYTIME',
    guests: 70,
    occasion: 'CORPORATE',
    first: 'Noah',
    last: 'Fischer',
    company: 'Brightline Studio',
    status: 'PENDING',
    createdDaysAgo: 3,
  },
  {
    ref: 'EV-R8F6JM',
    when: 31,
    space: 'the-grand-hall',
    session: 'EVENING',
    guests: 200,
    occasion: 'CELEBRATION',
    first: 'Ana',
    last: 'Rossi',
    status: 'PENDING',
    createdDaysAgo: 1,
    extras: { drinks: true },
    eventName: 'Rossi family reunion',
  },
  {
    ref: 'EV-T4G7VK',
    when: 38,
    space: 'the-library',
    session: 'FULL_DAY',
    guests: 50,
    occasion: 'WEDDING',
    first: 'Chris',
    last: 'Walker',
    status: 'CONFIRMED',
    createdDaysAgo: 50,
    confirmedDaysAgo: 48,
    depositPaid: true,
    extras: { dinner: true, suites: 2 },
  },
  {
    ref: 'EV-W3Y8QB',
    when: 45,
    space: 'the-grand-hall',
    session: 'DAYTIME',
    guests: 120,
    occasion: 'CORPORATE',
    first: 'Grace',
    last: 'Okoye',
    company: 'Meridian Bank',
    status: 'PENDING',
    createdDaysAgo: 4,
  },
  {
    ref: 'EV-G8H2LS',
    when: 60,
    space: 'the-garden-terrace',
    session: 'FULL_DAY',
    guests: 110,
    occasion: 'WEDDING',
    first: 'Olivia',
    last: 'Grant',
    status: 'HOLD',
    createdDaysAgo: 2,
  },
  {
    ref: 'EV-U5K3RN',
    when: 75,
    space: 'the-grand-hall',
    session: 'EVENING',
    guests: 140,
    occasion: 'CELEBRATION',
    first: 'Ruth',
    last: 'Adeyemi',
    status: 'PENDING',
    createdDaysAgo: 6,
  },
  {
    ref: 'EV-Z9A2CD',
    when: -9,
    space: 'the-grand-hall',
    session: 'FULL_DAY',
    guests: 150,
    occasion: 'WEDDING',
    first: 'Hannah',
    last: 'Brooks',
    status: 'COMPLETED',
    createdDaysAgo: 300,
    confirmedDaysAgo: 298,
    depositPaid: true,
    extras: { dinner: true, drinks: true, suites: 4 },
  },
  {
    ref: 'EV-P6E5NU',
    when: -16,
    space: 'the-library',
    session: 'DAYTIME',
    guests: 28,
    occasion: 'CORPORATE',
    first: 'Tom',
    last: 'Becker',
    company: 'Oakridge Partners',
    status: 'COMPLETED',
    createdDaysAgo: 70,
    confirmedDaysAgo: 69,
    depositPaid: true,
  },
  {
    ref: 'EV-Y2P7FT',
    when: -30,
    space: 'the-grand-hall',
    session: 'EVENING',
    guests: 190,
    occasion: 'CELEBRATION',
    first: 'Daniel',
    last: 'Kim',
    status: 'COMPLETED',
    createdDaysAgo: 120,
    confirmedDaysAgo: 118,
    depositPaid: true,
    extras: { drinks: true },
  },
  {
    ref: 'EV-7K4M2Q',
    when: '2027-06-13',
    space: 'the-grand-hall',
    session: 'FULL_DAY',
    guests: 120,
    occasion: 'WEDDING',
    first: 'Alex',
    last: 'Morgan',
    status: 'PENDING',
    createdDaysAgo: 1,
    extras: { dinner: true, suites: 4 },
    eventName: 'Morgan & Lee wedding',
    notes: 'Vegetarian menu for 12 guests, ceremony on the terrace if dry.',
  },
  {
    ref: 'EV-L4K7ZP',
    when: '2027-06-20',
    space: 'the-lawns',
    session: 'EVENING',
    guests: 220,
    occasion: 'CELEBRATION',
    first: 'Jamie',
    last: 'Ortiz',
    status: 'CONFIRMED',
    createdDaysAgo: 25,
    confirmedDaysAgo: 24,
    depositPaid: true,
  },
  {
    ref: 'EV-C3V6XE',
    when: '2027-06-12',
    space: 'the-library',
    session: 'DAYTIME',
    guests: 40,
    occasion: 'CORPORATE',
    first: 'Ellis',
    last: 'Hart',
    company: 'Fenwick Group',
    status: 'CONFIRMED',
    createdDaysAgo: 15,
    confirmedDaysAgo: 1,
  },
  {
    ref: 'EV-F5R2HW',
    when: '2027-06-26',
    space: 'the-garden-terrace',
    session: 'EVENING',
    guests: 100,
    occasion: 'WEDDING',
    first: 'Lucia',
    last: 'Moreno',
    status: 'PENDING',
    createdDaysAgo: 3,
  },
];

const LAYOUT_FOR: Record<Occasion, number> = {
  WEDDING: 0,
  CORPORATE: 1,
  CELEBRATION: 2,
  PRIVATE_DINING: 0,
  OTHER: 0,
};

const at = (date: string, hour: number) => `${date}T${String(hour).padStart(2, '0')}:15:00.000Z`;

export function seedBookings(today: string): Booking[] {
  return ROWS.map((r) => {
    const space = SEED_SPACES.find((s) => s.slug === r.space)!;
    const date = typeof r.when === 'number' ? addDays(today, r.when) : r.when;
    const extras = { ...NO_EXTRAS, ...r.extras };
    const q = quote(space, r.session, date, r.guests, extras);
    const created = addDays(today, -r.createdDaysAgo);
    const confirmed =
      r.confirmedDaysAgo !== undefined ? addDays(today, -r.confirmedDaysAgo) : undefined;
    const events: BookingEvent[] = [
      { at: at(created, 9), type: 'CREATED', by: 'Guest', text: 'Booking request received.' },
    ];
    if (r.status === 'HOLD') {
      events[0] = {
        at: at(created, 9),
        type: 'HOLD_PLACED',
        by: 'Guest',
        text: 'Free 7-day hold placed.',
      };
    }
    if (confirmed) events.push({ at: at(confirmed, 11), type: 'CONFIRMED', by: 'Dana Reyes' });
    if (r.depositPaid && confirmed) {
      events.push({
        at: at(addDays(confirmed, 5), 14),
        type: 'DEPOSIT_RECEIVED',
        by: 'Dana Reyes',
        text: 'Bank transfer received.',
      });
    }
    if (r.status === 'DECLINED') {
      events.push({
        at: at(addDays(created, 1), 10),
        type: 'DECLINED',
        by: 'Sam Okafor',
        text: r.reason,
      });
    }
    if (r.status === 'CANCELLED') {
      events.push({
        at: at(addDays(today, -7), 16),
        type: 'CANCELLED',
        by: 'Guest',
        text: r.reason,
      });
    }
    if (r.status === 'COMPLETED') {
      events.push({ at: at(addDays(date, 1), 3), type: 'COMPLETED', by: 'System' });
    }
    const layout = space.layouts[Math.min(LAYOUT_FOR[r.occasion], space.layouts.length - 1)].name;
    return {
      reference: r.ref,
      spaceSlug: r.space,
      date,
      session: r.session,
      guests: r.guests,
      occasion: r.occasion,
      layout,
      eventName: r.eventName,
      firstName: r.first,
      lastName: r.last,
      email: `${r.first}.${r.last}@example.com`.toLowerCase(),
      phone: '+00 7000 000000',
      company: r.company,
      notes: r.notes,
      extras,
      status: r.status,
      holdUntil: r.status === 'HOLD' ? addDays(created, 7) : undefined,
      spaceHireCents: q.spaceHireCents,
      extrasCents: q.extrasCents,
      taxCents: q.taxCents,
      totalCents: q.totalCents,
      depositCents: q.depositCents,
      confirmedAt: confirmed,
      depositReceivedAt: r.depositPaid && confirmed ? addDays(confirmed, 5) : undefined,
      createdAt: at(created, 9),
      events,
    };
  });
}

export function seedState(today: string): DemoState {
  return {
    version: DEMO_VERSION,
    seededOn: today,
    spaces: structuredClone(SEED_SPACES),
    bookings: seedBookings(today),
    viewings: [
      {
        id: 'v1',
        name: 'Olivia Grant',
        email: 'olivia.grant@example.com',
        date: addDays(today, 4),
        time: '11:00',
        occasion: 'WEDDING',
        guests: 110,
        createdAt: at(addDays(today, -2), 10),
      },
      {
        id: 'v2',
        name: 'Noah Fischer',
        email: 'noah.fischer@example.com',
        date: addDays(today, 8),
        time: '14:00',
        occasion: 'CORPORATE',
        guests: 70,
        createdAt: at(addDays(today, -1), 15),
      },
    ],
    closures: [
      { spaceSlug: 'the-grand-hall', date: addDays(today, 20), reason: 'Floor maintenance' },
    ],
    staff: [
      {
        id: 's1',
        name: 'Dana Reyes',
        email: 'admin@example.com',
        role: 'ADMIN',
        active: true,
        invitePending: false,
        lastLogin: at(today, 8),
      },
      {
        id: 's2',
        name: 'Sam Okafor',
        email: 'sam.okafor@example.com',
        role: 'STAFF',
        active: true,
        invitePending: false,
        lastLogin: at(addDays(today, -1), 9),
      },
      {
        id: 's3',
        name: 'Lee Tan',
        email: 'lee.tan@example.com',
        role: 'STAFF',
        active: true,
        invitePending: true,
      },
    ],
  };
}
