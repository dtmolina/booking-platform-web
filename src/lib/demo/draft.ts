import { parseOccasion, parseSession } from '@/lib/demo/catalogue';
import { isIsoDate } from '@/lib/demo/dates';
import type { Occasion, Session } from '@/lib/demo/types';

export type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export interface Draft {
  date?: string;
  session?: Session;
  guests: number;
  occasion: Occasion;
  conflict?: 'slot' | 'exclusive';
}

/** Reads the booking draft carried between steps in the query string. */
export async function readDraft(searchParams: Search): Promise<Draft> {
  const sp = await searchParams;
  const date = one(sp.date);
  const guests = Number(one(sp.guests));
  const conflict = one(sp.conflict);
  return {
    date: isIsoDate(date) ? date : undefined,
    session: parseSession(one(sp.session)),
    guests: Number.isInteger(guests) && guests > 0 && guests <= 1000 ? guests : 80,
    occasion: parseOccasion(one(sp.occasion)) ?? 'WEDDING',
    conflict: conflict === 'slot' || conflict === 'exclusive' ? conflict : undefined,
  };
}

/** Query string for a draft, used to move between booking steps. */
export function draftQuery(d: Partial<Draft>): string {
  const q = new URLSearchParams();
  if (d.date) q.set('date', d.date);
  if (d.session) q.set('session', d.session.toLowerCase());
  if (d.guests) q.set('guests', String(d.guests));
  if (d.occasion) q.set('occasion', d.occasion.toLowerCase());
  if (d.conflict) q.set('conflict', d.conflict);
  return q.toString();
}
