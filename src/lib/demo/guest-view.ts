import { SESSION_INFO } from './catalogue';
import { addDays, formatDayMonthYear } from './dates';
import type { Booking } from './types';

export interface Step {
  label: string;
  state: 'done' | 'current' | 'todo';
}

const day = (iso: string) => iso.slice(0, 10);

export function depositDueDate(b: Booking): string | undefined {
  return b.confirmedAt ? addDays(b.confirmedAt, 14) : undefined;
}

/** The guest-facing timeline for a booking. Staff notes are never included. */
export function guestTimeline(b: Booking, today: string): Step[] {
  const created = formatDayMonthYear(day(b.createdAt));
  const ended = [...b.events]
    .reverse()
    .find((e) => ['DECLINED', 'CANCELLED', 'EXPIRED'].includes(e.type));
  switch (b.status) {
    case 'HOLD':
      return [
        { label: `Free hold placed · ${created}`, state: 'done' },
        {
          label: `Hold lapses unless converted · ${formatDayMonthYear(b.holdUntil!)}`,
          state: 'current',
        },
        { label: 'We review your request · within 2 working days', state: 'todo' },
        { label: `Event day · ${formatDayMonthYear(b.date)}`, state: 'todo' },
      ];
    case 'PENDING':
      return [
        { label: `Request received · ${created}`, state: 'done' },
        {
          label: 'We review availability and your requests · within 2 working days',
          state: 'current',
        },
        { label: 'Confirmation email with deposit invoice (25%)', state: 'todo' },
        { label: 'Deposit due within 14 days of confirmation', state: 'todo' },
        { label: `Event day · ${formatDayMonthYear(b.date)}`, state: 'todo' },
      ];
    case 'CONFIRMED':
    case 'COMPLETED': {
      const due = depositDueDate(b)!;
      const paid = Boolean(b.depositReceivedAt);
      const finals = addDays(b.date, -30);
      const done = b.status === 'COMPLETED';
      return [
        { label: `Request received · ${created}`, state: 'done' },
        {
          label: `Confirmed by events team · ${formatDayMonthYear(b.confirmedAt!)}`,
          state: 'done',
        },
        {
          label: paid
            ? `Deposit received · ${formatDayMonthYear(b.depositReceivedAt!)}`
            : `Deposit due · ${formatDayMonthYear(due)}`,
          state: paid ? 'done' : 'current',
        },
        {
          label: `Final details · ${formatDayMonthYear(finals)}`,
          state: done || today >= finals ? 'done' : paid ? 'current' : 'todo',
        },
        { label: `Event day · ${formatDayMonthYear(b.date)}`, state: done ? 'done' : 'todo' },
      ];
    }
    default: {
      const verb = { DECLINED: 'Declined', CANCELLED: 'Cancelled', EXPIRED: 'Hold lapsed' }[
        b.status
      ];
      return [
        { label: `Request received · ${created}`, state: 'done' },
        {
          label: `${verb} · ${ended ? formatDayMonthYear(day(ended.at)) : ''}${ended?.text && b.status !== 'EXPIRED' ? `. ${ended.text}` : ''}`,
          state: 'done',
        },
      ];
    }
  }
}

/** An iCalendar file for "Add to calendar". Times are the venue's local times. */
export function icsFor(b: Booking, spaceName: string, venue: string): string {
  const [start, end] = SESSION_INFO[b.session].hours.split('–');
  const d = b.date.replace(/-/g, '');
  const endDay = end < start ? addDays(b.date, 1).replace(/-/g, '') : d;
  const t = (s: string) => `${s.replace(':', '')}00`;
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Venue booking demo//EN',
    'BEGIN:VEVENT',
    `UID:${b.reference}@venue.example`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${d}T${t(start)}`,
    `DTEND:${endDay}T${t(end)}`,
    `SUMMARY:${esc(b.eventName || `${spaceName} booking`)}`,
    `LOCATION:${esc(`${spaceName}, ${venue}`)}`,
    `DESCRIPTION:${esc(`Booking reference ${b.reference}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
