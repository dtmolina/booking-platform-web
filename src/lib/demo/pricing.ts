import { DEPOSIT_RATE, EXTRAS, TAX_RATE } from './catalogue';
import { weekday } from './dates';
import type { BookingExtras, DayBand, Session, Space } from './types';

export function dayBand(iso: string): DayBand {
  const d = weekday(iso);
  if (d === 6) return 'SAT';
  if (d === 5 || d === 0) return 'FRI_SUN';
  return 'MON_THU';
}

/** Space hire in cents for a session on a date. */
export function spaceHireCents(space: Space, session: Session, date: string): number {
  return space.rates[session][dayBand(date)] * 100;
}

/** Lowest rate in whole dollars, for "From $x". */
export function fromPrice(space: Space): number {
  return Math.min(...Object.values(space.rates).flatMap((bands) => Object.values(bands)));
}

export interface QuoteLine {
  label: string;
  cents: number;
}

export interface Quote {
  spaceHireCents: number;
  lines: QuoteLine[];
  extrasCents: number;
  taxCents: number;
  totalCents: number;
  depositCents: number;
}

export const NO_EXTRAS: BookingExtras = { dinner: false, drinks: false, suites: 0 };

export function extraCents(id: keyof BookingExtras, extras: BookingExtras, guests: number): number {
  const extra = EXTRAS.find((e) => e.id === id)!;
  if (id === 'suites') return extras.suites * extra.unitCents;
  return extras[id] ? extra.unitCents * guests : 0;
}

/** Space hire plus extras, 10% tax and a 25% deposit; whole cents, rounded half up. */
export function quote(
  space: Space,
  session: Session,
  date: string,
  guests: number,
  extras: BookingExtras = NO_EXTRAS,
): Quote {
  const hire = spaceHireCents(space, session, date);
  const lines: QuoteLine[] = [{ label: 'Space hire', cents: hire }];
  const dinner = extraCents('dinner', extras, guests);
  const drinks = extraCents('drinks', extras, guests);
  const suites = extraCents('suites', extras, guests);
  if (dinner) lines.push({ label: `Dinner × ${guests}`, cents: dinner });
  if (drinks) lines.push({ label: `Drinks × ${guests}`, cents: drinks });
  if (suites) lines.push({ label: `Suites × ${extras.suites}`, cents: suites });
  const extrasCents = dinner + drinks + suites;
  const subtotal = hire + extrasCents;
  const taxCents = Math.round(subtotal * TAX_RATE);
  const totalCents = subtotal + taxCents;
  return {
    spaceHireCents: hire,
    lines,
    extrasCents,
    taxCents,
    totalCents,
    depositCents: Math.round(totalCents * DEPOSIT_RATE),
  };
}
