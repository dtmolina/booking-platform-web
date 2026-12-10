'use client';

import { useSyncExternalStore } from 'react';
import { HOLD_DAYS } from './catalogue';
import { addDays, todayIso } from './dates';
import { sessionState, type AvailabilityContext } from './availability';
import { quote } from './pricing';
import { newReference } from './reference';
import { DEMO_VERSION, seedState } from './seed';
import type {
  Booking,
  BookingEvent,
  BookingExtras,
  BookingStatus,
  DemoState,
  Occasion,
  Session,
  StaffMember,
  StaffRole,
  Viewing,
} from './types';

/**
 * Demo data store. There is no backend yet: everything lives in this browser's
 * localStorage, seeded with sample data, so the whole flow can be clicked through.
 */
const KEY = 'vb-demo-state';

let state: DemoState | null = null;
let serverState: DemoState | null = null;
const listeners = new Set<() => void>();

/** Applies time-based status changes: past events complete, stale requests lapse. */
export function settle(s: DemoState, today: string): DemoState {
  const stamp = new Date().toISOString();
  const bookings = s.bookings.map((b) => {
    const add = (status: BookingStatus, type: BookingEvent['type'], text: string): Booking => ({
      ...b,
      status,
      events: [...b.events, { at: stamp, type, by: 'System', text }],
    });
    if (b.status === 'CONFIRMED' && b.date < today)
      return add('COMPLETED', 'COMPLETED', 'Event day has passed.');
    if (b.status === 'PENDING' && b.date < today)
      return add('DECLINED', 'DECLINED', 'The date passed before review.');
    if (b.status === 'HOLD' && ((b.holdUntil && b.holdUntil < today) || b.date < today)) {
      return add('EXPIRED', 'EXPIRED', 'The free hold lapsed.');
    }
    return b;
  });
  return { ...s, bookings };
}

function load(): DemoState {
  const today = todayIso();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === DEMO_VERSION) return settle(parsed, today);
    }
  } catch {
    // Corrupt or unavailable storage: start from the seed.
  }
  return seedState(today);
}

function save(): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: keep working in memory.
  }
}

function emit(): void {
  for (const l of listeners) l();
}

function getState(): DemoState {
  state ??= load();
  return state;
}

function setState(next: DemoState): void {
  state = next;
  save();
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function getServerState(): DemoState {
  serverState ??= seedState(todayIso());
  return serverState;
}

/** The demo data, re-rendering on every change (including other tabs). */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

/** False during server render and hydration; true once browser data is in use. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}
const subscribeNoop = () => () => {};

export function availabilityContext(s: DemoState, today = todayIso()): AvailabilityContext {
  return { bookings: s.bookings, closures: s.closures, today };
}

export function resetDemo(): void {
  setState(seedState(todayIso()));
}

// --- Guest actions --------------------------------------------------------------

export interface NewBookingInput {
  spaceSlug: string;
  date: string;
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
  hold: boolean;
}

export class SlotTakenError extends Error {
  constructor(readonly exclusive: boolean) {
    super(exclusive ? 'DATE_EXCLUSIVE' : 'SLOT_TAKEN');
  }
}

/** Re-checks availability at submit time, as the API will, then saves the request. */
export function createBooking(input: NewBookingInput): Booking {
  const s = getState();
  const today = todayIso();
  const space = s.spaces.find((sp) => sp.slug === input.spaceSlug);
  if (!space) throw new Error('Unknown space');
  const st = sessionState(space, input.date, input.session, availabilityContext(s, today));
  if (st !== 'OPEN') throw new SlotTakenError(st === 'EXCLUSIVE');

  const q = quote(space, input.session, input.date, input.guests, input.extras);
  const now = new Date().toISOString();
  const booking: Booking = {
    reference: newReference(new Set(s.bookings.map((b) => b.reference))),
    spaceSlug: space.slug,
    date: input.date,
    session: input.session,
    guests: input.guests,
    occasion: input.occasion,
    layout: input.layout,
    eventName: input.eventName || undefined,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email.toLowerCase(),
    phone: input.phone,
    company: input.company || undefined,
    notes: input.notes || undefined,
    extras: input.extras,
    status: input.hold ? 'HOLD' : 'PENDING',
    holdUntil: input.hold ? addDays(today, HOLD_DAYS) : undefined,
    spaceHireCents: q.spaceHireCents,
    extrasCents: q.extrasCents,
    taxCents: q.taxCents,
    totalCents: q.totalCents,
    depositCents: q.depositCents,
    createdAt: now,
    events: [
      input.hold
        ? { at: now, type: 'HOLD_PLACED', by: 'Guest', text: 'Free 7-day hold placed.' }
        : { at: now, type: 'CREATED', by: 'Guest', text: 'Booking request received.' },
    ],
  };
  setState({ ...s, bookings: [...s.bookings, booking] });
  return booking;
}

export function findBooking(reference: string, email?: string): Booking | undefined {
  const b = getState().bookings.find((x) => x.reference === reference);
  if (!b) return undefined;
  if (email !== undefined && b.email !== email.trim().toLowerCase()) return undefined;
  return b;
}

export function addViewing(v: Omit<Viewing, 'id' | 'createdAt'>): Viewing {
  const s = getState();
  const viewing: Viewing = { ...v, id: `v${Date.now()}`, createdAt: new Date().toISOString() };
  setState({ ...s, viewings: [...s.viewings, viewing] });
  return viewing;
}

// --- Status changes ---------------------------------------------------------------

type Actor = 'GUEST' | 'STAFF';
const ALLOWED: Record<BookingStatus, Partial<Record<BookingStatus, Actor[]>>> = {
  PENDING: { CONFIRMED: ['STAFF'], DECLINED: ['STAFF'], CANCELLED: ['GUEST', 'STAFF'] },
  HOLD: {
    PENDING: ['GUEST', 'STAFF'],
    CONFIRMED: ['STAFF'],
    DECLINED: ['STAFF'],
    CANCELLED: ['GUEST', 'STAFF'],
  },
  CONFIRMED: { CANCELLED: ['GUEST', 'STAFF'] },
  DECLINED: {},
  CANCELLED: {},
  COMPLETED: {},
  EXPIRED: {},
};

export function canTransition(from: BookingStatus, to: BookingStatus, actor: Actor): boolean {
  return ALLOWED[from][to]?.includes(actor) ?? false;
}

const EVENT_FOR: Partial<Record<BookingStatus, BookingEvent['type']>> = {
  CONFIRMED: 'CONFIRMED',
  DECLINED: 'DECLINED',
  CANCELLED: 'CANCELLED',
  PENDING: 'CREATED',
};

export interface TransitionResult {
  booking: Booking;
  autoDeclined: Booking[];
}

/**
 * Moves a booking to a new status. Confirming checks the slot is still free and
 * declines other open requests on that date, because the estate is exclusive.
 */
export function transition(
  reference: string,
  to: BookingStatus,
  actor: { type: Actor; name: string },
  reason?: string,
): TransitionResult {
  const s = getState();
  const current = s.bookings.find((b) => b.reference === reference);
  if (!current) throw new Error('Booking not found');
  if (!canTransition(current.status, to, actor.type)) {
    throw new Error(`A ${current.status.toLowerCase()} booking can't move to ${to.toLowerCase()}.`);
  }
  const today = todayIso();
  const now = new Date().toISOString();

  if (to === 'CONFIRMED') {
    const exclusive = s.bookings.find(
      (b) => b.date === current.date && b.status === 'CONFIRMED' && b.reference !== reference,
    );
    if (exclusive) {
      throw new Error(`${exclusive.reference} is already confirmed on this date (exclusive use).`);
    }
    if (current.date <= today) throw new Error('This date has passed.');
  }

  const autoDeclined: Booking[] = [];
  const text =
    to === 'PENDING' ? 'Hold converted to a booking request.' : reason?.trim() || undefined;
  const bookings = s.bookings.map((b) => {
    if (b.reference === reference) {
      return {
        ...b,
        status: to,
        holdUntil: to === 'PENDING' ? undefined : b.holdUntil,
        confirmedAt: to === 'CONFIRMED' ? today : b.confirmedAt,
        events: [...b.events, { at: now, type: EVENT_FOR[to]!, by: actor.name, text }],
      };
    }
    if (
      to === 'CONFIRMED' &&
      b.date === current.date &&
      (b.status === 'PENDING' || b.status === 'HOLD')
    ) {
      const declined: Booking = {
        ...b,
        status: 'DECLINED',
        events: [
          ...b.events,
          {
            at: now,
            type: 'DECLINED',
            by: 'System',
            text: 'The venue is booked for an exclusive event on this date.',
          },
        ],
      };
      autoDeclined.push(declined);
      return declined;
    }
    return b;
  });
  setState({ ...s, bookings });
  return { booking: bookings.find((b) => b.reference === reference)!, autoDeclined };
}

export function recordDeposit(reference: string, staffName: string): void {
  const s = getState();
  const today = todayIso();
  setState({
    ...s,
    bookings: s.bookings.map((b) =>
      b.reference === reference
        ? {
            ...b,
            depositReceivedAt: today,
            events: [
              ...b.events,
              { at: new Date().toISOString(), type: 'DEPOSIT_RECEIVED', by: staffName },
            ],
          }
        : b,
    ),
  });
}

export function addNote(reference: string, staffName: string, text: string): void {
  const s = getState();
  setState({
    ...s,
    bookings: s.bookings.map((b) =>
      b.reference === reference
        ? {
            ...b,
            events: [
              ...b.events,
              { at: new Date().toISOString(), type: 'NOTE', by: staffName, text: text.trim() },
            ],
          }
        : b,
    ),
  });
}

// --- Admin catalogue and staff ------------------------------------------------------

export function updateSpace(
  slug: string,
  patch: Partial<Pick<DemoState['spaces'][number], 'rates' | 'active'>>,
): void {
  const s = getState();
  setState({ ...s, spaces: s.spaces.map((sp) => (sp.slug === slug ? { ...sp, ...patch } : sp)) });
}

export function inviteStaff(name: string, email: string, role: StaffRole): StaffMember {
  const s = getState();
  const lower = email.trim().toLowerCase();
  if (s.staff.some((m) => m.email === lower)) throw new Error('That email already has an account.');
  const member: StaffMember = {
    id: `s${Date.now()}`,
    name: name.trim(),
    email: lower,
    role,
    active: true,
    invitePending: true,
  };
  setState({ ...s, staff: [...s.staff, member] });
  return member;
}

export function updateStaff(
  id: string,
  patch: Partial<Pick<StaffMember, 'role' | 'active'>>,
  actingId: string,
): void {
  const s = getState();
  const target = s.staff.find((m) => m.id === id);
  if (!target) return;
  if (id === actingId && (patch.active === false || patch.role === 'STAFF')) {
    throw new Error("You can't remove your own admin access.");
  }
  const next = s.staff.map((m) => (m.id === id ? { ...m, ...patch } : m));
  if (!next.some((m) => m.role === 'ADMIN' && m.active)) {
    throw new Error('At least one active admin is required.');
  }
  setState({ ...s, staff: next });
}

// --- Demo admin session -------------------------------------------------------------

const SESSION_KEY = 'vb-demo-admin';
export const DEMO_ADMIN = { email: 'admin@example.com', password: 'demo1234' };

export function signIn(email: string, password: string): StaffMember | null {
  const member = getState().staff.find(
    (m) => m.email === email.trim().toLowerCase() && m.active && !m.invitePending,
  );
  if (!member || password !== DEMO_ADMIN.password) return null;
  window.sessionStorage.setItem(SESSION_KEY, member.id);
  emitSession();
  return member;
}

export function signOut(): void {
  window.sessionStorage.removeItem(SESSION_KEY);
  emitSession();
}

const sessionListeners = new Set<() => void>();
function emitSession() {
  for (const l of sessionListeners) l();
}

/** The signed-in staff member; undefined before hydration, null when signed out. */
export function useStaffSession(): StaffMember | null | undefined {
  const s = useDemo();
  const id = useSyncExternalStore(
    (l) => {
      sessionListeners.add(l);
      return () => sessionListeners.delete(l);
    },
    () => window.sessionStorage.getItem(SESSION_KEY) ?? '',
    () => undefined,
  );
  if (id === undefined) return undefined;
  return s.staff.find((m) => m.id === id && m.active) ?? null;
}
