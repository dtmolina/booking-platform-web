import type { DayBand, ExtraId, Occasion, Session, Space } from './types';

export const SESSIONS: Session[] = ['DAYTIME', 'EVENING', 'FULL_DAY'];

export const SESSION_INFO: Record<
  Session,
  { label: string; short: string; hours: string; blurb: string }
> = {
  DAYTIME: {
    label: 'Daytime',
    short: 'Day',
    hours: '09:00–17:00',
    blurb: 'Ceremonies, lunches, conferences',
  },
  EVENING: {
    label: 'Evening',
    short: 'Evening',
    hours: '18:00–01:00',
    blurb: 'Receptions and dinners, late licence',
  },
  FULL_DAY: {
    label: 'Full day',
    short: 'Full day',
    hours: '09:00–01:00',
    blurb: 'Ceremony to last dance. Best value for weddings',
  },
};

export const DAY_BANDS: { id: DayBand; label: string }[] = [
  { id: 'MON_THU', label: 'Mon–Thu' },
  { id: 'FRI_SUN', label: 'Fri & Sun' },
  { id: 'SAT', label: 'Saturday' },
];

export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: 'WEDDING', label: 'Wedding' },
  { id: 'CORPORATE', label: 'Corporate' },
  { id: 'CELEBRATION', label: 'Celebration' },
  { id: 'PRIVATE_DINING', label: 'Private dining' },
  { id: 'OTHER', label: 'Other' },
];

export const occasionLabel = (id: Occasion) => OCCASIONS.find((o) => o.id === id)?.label ?? id;

export function parseOccasion(value: unknown): Occasion | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.toUpperCase().replace(/-/g, '_');
  return OCCASIONS.some((o) => o.id === v) ? (v as Occasion) : undefined;
}

export function parseSession(value: unknown): Session | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.toUpperCase().replace(/-/g, '_');
  return (SESSIONS as string[]).includes(v) ? (v as Session) : undefined;
}

export const EXTRAS: {
  id: ExtraId;
  name: string;
  unitCents: number;
  unit: string;
  perGuest: boolean;
}[] = [
  {
    id: 'dinner',
    name: 'Three-course dinner',
    unitCents: 8500,
    unit: 'per guest',
    perGuest: true,
  },
  { id: 'drinks', name: 'Drinks package', unitCents: 4500, unit: 'per guest', perGuest: true },
  {
    id: 'suites',
    name: 'Wedding party suites',
    unitCents: 26000,
    unit: 'per suite per night',
    perGuest: false,
  },
];

export const MAX_SUITES = 18;
export const TAX_RATE = 0.1;
export const DEPOSIT_RATE = 0.25;
export const HOLD_DAYS = 7;
export const BOOKING_HORIZON_DAYS = 730;

export const SEED_SPACES: Space[] = [
  {
    slug: 'the-grand-hall',
    name: 'The Grand Hall',
    shortName: 'Grand Hall',
    kind: 'Indoor',
    summary: 'Chandeliers, oak floors and twelve-metre ceilings.',
    description:
      'Chandeliers, oak floors and twelve-metre ceilings. The hall opens onto the terrace for drinks receptions and has its own bar, dance floor and green room.',
    maxCapacity: 220,
    areaSqm: 410,
    ceiling: '12 m ceiling',
    layouts: [
      { name: 'Banquet (rounds)', guests: 220, note: 'With dance floor 180' },
      { name: 'Theatre', guests: 250, note: 'Stage included' },
      { name: 'Reception (standing)', guests: 300 },
      { name: 'Cabaret', guests: 160 },
    ],
    inclusions: [
      'Tables, chairs and linens',
      'Dance floor and staging',
      'House PA and lighting',
      'Step-free access, hearing loop',
    ],
    rates: {
      DAYTIME: { MON_THU: 3200, FRI_SUN: 3600, SAT: 4000 },
      EVENING: { MON_THU: 3600, FRI_SUN: 4200, SAT: 4500 },
      FULL_DAY: { MON_THU: 4200, FRI_SUN: 4600, SAT: 4800 },
    },
    active: true,
    tone: '#3A3631',
    photos: ['Hall set for dinner', 'Chandeliers', 'Dance floor'],
  },
  {
    slug: 'the-garden-terrace',
    name: 'The Garden Terrace',
    shortName: 'Garden Terrace',
    kind: 'Outdoor, covered',
    summary: 'Open-air terrace above the lawns.',
    description:
      'A stone terrace with a retractable canopy, overlooking the lawns and the river. Made for ceremonies at golden hour and long summer dinners.',
    maxCapacity: 120,
    areaSqm: 260,
    layouts: [
      { name: 'Ceremony', guests: 120 },
      { name: 'Reception (standing)', guests: 150 },
      { name: 'Banquet (long tables)', guests: 100 },
    ],
    inclusions: [
      'Retractable canopy and heaters',
      'Festoon lighting',
      'Ceremony chairs and aisle runner',
      'Step-free access from the hall',
    ],
    rates: {
      DAYTIME: { MON_THU: 1800, FRI_SUN: 2000, SAT: 2200 },
      EVENING: { MON_THU: 2000, FRI_SUN: 2200, SAT: 2400 },
      FULL_DAY: { MON_THU: 2600, FRI_SUN: 2900, SAT: 3200 },
    },
    active: true,
    tone: '#6B645A',
    photos: ['Terrace at sunset', 'Long-table dinner', 'View to the river'],
  },
  {
    slug: 'the-library',
    name: 'The Library',
    shortName: 'Library',
    kind: 'Indoor',
    summary: 'An intimate room for dinners and meetings.',
    description:
      'Book-lined walls, an open fire and a single long table. The Library suits private dinners, board meetings and small ceremonies.',
    maxCapacity: 60,
    areaSqm: 120,
    layouts: [
      { name: 'Dinner (one long table)', guests: 60 },
      { name: 'Boardroom', guests: 30 },
      { name: 'Theatre', guests: 60 },
      { name: 'Reception (standing)', guests: 80 },
    ],
    inclusions: [
      'Screen and video conferencing',
      'Open fire (October to April)',
      'Tables, chairs and linens',
      'Step-free access, hearing loop',
    ],
    rates: {
      DAYTIME: { MON_THU: 950, FRI_SUN: 1100, SAT: 1250 },
      EVENING: { MON_THU: 1100, FRI_SUN: 1300, SAT: 1450 },
      FULL_DAY: { MON_THU: 1600, FRI_SUN: 1800, SAT: 2000 },
    },
    active: true,
    tone: '#D9D2C6',
    photos: ['Library long table', 'Fireplace', 'Reading corner'],
  },
  {
    slug: 'the-lawns',
    name: 'The Lawns',
    shortName: 'Lawns',
    kind: 'Outdoor, seasonal',
    summary: 'Marquee-ready grounds for summer parties.',
    description:
      'Two acres of level lawn running down to the river, with power and water points for a marquee. Open from May to September.',
    maxCapacity: 300,
    areaSqm: 8000,
    layouts: [
      { name: 'Marquee banquet', guests: 300 },
      { name: 'Ceremony', guests: 300 },
      { name: 'Reception (standing)', guests: 400 },
    ],
    inclusions: [
      'Marquee power and water points',
      'Lawn games and picnic rugs',
      'Firepit area',
      'Level paths for wheelchairs',
    ],
    rates: {
      DAYTIME: { MON_THU: 2400, FRI_SUN: 2700, SAT: 3000 },
      EVENING: { MON_THU: 2800, FRI_SUN: 3100, SAT: 3400 },
      FULL_DAY: { MON_THU: 3600, FRI_SUN: 3900, SAT: 4200 },
    },
    season: [5, 9],
    active: true,
    tone: '#4A453E',
    photos: ['Marquee on the lawn', 'Riverside', 'Firepit'],
  },
];

export const AMENITIES: { tab: string; items: string[] }[] = [
  {
    tab: 'Event services',
    items: [
      'Dedicated event coordinator',
      'In-house catering and bar',
      'Tables, chairs and linens included',
      'Dance floor and staging',
      'Audiovisual and lighting',
      'Bridal and green rooms',
      'Florist and styling partners',
      'Late licence until 01:00',
    ],
  },
  {
    tab: 'On-site',
    items: [
      'Eighteen suites for guests',
      'Free parking for 150 cars',
      'EV charging',
      'Cloakroom and concierge',
      'Riverside walks',
      'Spa treatments by arrangement',
    ],
  },
  {
    tab: 'Accessibility',
    items: [
      'Step-free access to every space',
      'Hearing loops in the hall and library',
      'Accessible suites and washrooms',
      'Blue badge parking by the entrance',
      'Quiet room on request',
    ],
  },
  {
    tab: 'Sustainability',
    items: [
      'Kitchen garden produce in season',
      'Renewable electricity',
      'No single-use plastics at events',
    ],
  },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'How far ahead should we book?',
    a: 'Most weddings book 12 to 18 months ahead; corporate events usually 3 to 6 months.',
  },
  {
    q: 'Can we hold a date before deciding?',
    a: 'Yes. During checkout you can place a free 7-day hold on any available date while you arrange a viewing. The hold lapses automatically if you do not convert it.',
  },
  {
    q: 'Is catering included?',
    a: 'Space hire includes tables, chairs, linens and staffing. Catering is chosen as an extra: our kitchen offers a three-course dinner and a drinks package, priced per guest.',
  },
  {
    q: 'How does payment work?',
    a: 'Nothing is charged online. After we confirm, we invoice a 25% deposit, due within 14 days. The balance is due 30 days before the event.',
  },
  {
    q: 'Can two events happen on the same day?',
    a: 'No. We host one celebration at a time, so once a booking is confirmed the whole estate is yours for that date.',
  },
];

export const FEATURES: {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  link: { href: string; label: string };
  photo: string;
}[] = [
  {
    id: 'spaces',
    eyebrow: 'Event spaces',
    title: 'Three rooms, one celebration at a time',
    body: 'From a chandeliered hall for 220 to a book-lined library for 60, every space is reserved for one event per day.',
    link: { href: '/spaces', label: 'Explore spaces' },
    photo: 'The Grand Hall',
  },
  {
    id: 'weddings',
    eyebrow: 'Weddings',
    title: 'From the first look to the last dance',
    body: 'Ceremony on the terrace, dinner in the hall and suites for the wedding party. One coordinator looks after every detail.',
    link: { href: '/availability?occasion=wedding', label: 'Check wedding dates' },
    photo: 'Ceremony on the terrace',
  },
  {
    id: 'corporate',
    eyebrow: 'Corporate',
    title: 'Meetings that feel like a day away',
    body: 'Board meetings in the Library, conferences for 250 in the Hall, and team dinners that run late.',
    link: { href: '/availability?occasion=corporate', label: 'Plan a corporate event' },
    photo: 'Boardroom in the Library',
  },
  {
    id: 'stay',
    eyebrow: 'Stay',
    title: 'Eighteen suites, steps from the party',
    body: 'Add suites to your booking so the wedding party and guests can stay on the estate.',
    link: { href: '/availability', label: 'Check dates' },
    photo: 'A garden suite',
  },
];

export const HERO_SLIDES = [
  'The estate at dusk · Grounds',
  'The Grand Hall set for dinner',
  'Ceremony on the Garden Terrace',
  'The Library by firelight',
  'A marquee on the Lawns',
  'Garden suite at sunrise',
];

export const SECTION_TABS = [
  { href: '#overview', label: 'Overview' },
  { href: '#spaces', label: 'Spaces' },
  { href: '#weddings', label: 'Weddings' },
  { href: '#corporate', label: 'Corporate' },
  { href: '#packages', label: 'Packages' },
  { href: '#stay', label: 'Stay' },
  { href: '#amenities', label: 'Amenities' },
  { href: '#faq', label: 'FAQ' },
];
