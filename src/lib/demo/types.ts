export type Session = 'DAYTIME' | 'EVENING' | 'FULL_DAY';
export type DayBand = 'MON_THU' | 'FRI_SUN' | 'SAT';
export type BookingStatus =
  'PENDING' | 'HOLD' | 'CONFIRMED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED' | 'EXPIRED';
export type Occasion = 'WEDDING' | 'CORPORATE' | 'CELEBRATION' | 'PRIVATE_DINING' | 'OTHER';
export type ExtraId = 'dinner' | 'drinks' | 'suites';
export type StaffRole = 'ADMIN' | 'STAFF';

export interface Layout {
  name: string;
  guests: number;
  note?: string;
}

export interface Space {
  slug: string;
  name: string;
  shortName: string;
  kind: string;
  summary: string;
  description: string;
  maxCapacity: number;
  areaSqm: number;
  ceiling?: string;
  layouts: Layout[];
  inclusions: string[];
  /** Whole dollars by session and day band. */
  rates: Record<Session, Record<DayBand, number>>;
  /** Months open, inclusive (1-12); undefined means all year. */
  season?: [number, number];
  active: boolean;
  /** Placeholder photo tone. */
  tone: string;
  photos: string[];
}

export interface BookingExtras {
  dinner: boolean;
  drinks: boolean;
  suites: number;
}

export type BookingEventType =
  | 'CREATED'
  | 'HOLD_PLACED'
  | 'CONFIRMED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'DEPOSIT_RECEIVED'
  | 'NOTE';

export interface BookingEvent {
  at: string; // ISO timestamp
  type: BookingEventType;
  by: string; // "Guest", "System" or a staff name
  text?: string;
}

export interface Booking {
  reference: string;
  spaceSlug: string;
  date: string; // YYYY-MM-DD
  session: Session;
  guests: number;
  occasion: Occasion;
  layout: string;
  eventName?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
  extras: BookingExtras;
  status: BookingStatus;
  holdUntil?: string; // YYYY-MM-DD
  spaceHireCents: number;
  extrasCents: number;
  taxCents: number;
  totalCents: number;
  depositCents: number;
  confirmedAt?: string; // YYYY-MM-DD
  depositReceivedAt?: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  events: BookingEvent[];
}

export interface Viewing {
  id: string;
  name: string;
  email: string;
  date: string;
  time: string;
  occasion: Occasion;
  guests?: number;
  createdAt: string;
}

export interface Closure {
  spaceSlug: string;
  date: string;
  reason: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  invitePending: boolean;
  lastLogin?: string;
}

export interface DemoState {
  version: number;
  seededOn: string;
  spaces: Space[];
  bookings: Booking[];
  viewings: Viewing[];
  closures: Closure[];
  staff: StaffMember[];
}
