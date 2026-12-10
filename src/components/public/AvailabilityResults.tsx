'use client';

import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import {
  dayState,
  exclusiveBooking,
  isBookableDate,
  nearestFreeDates,
  openSessions,
  sessionStates,
} from '@/lib/demo/availability';
import { SESSIONS, SESSION_INFO, occasionLabel } from '@/lib/demo/catalogue';
import {
  addDays,
  daysOfMonth,
  formatLong,
  formatMonth,
  formatWdDayMonthLong,
  weekday,
} from '@/lib/demo/dates';
import { formatDollars } from '@/lib/demo/money';
import { spaceHireCents } from '@/lib/demo/pricing';
import { availabilityContext, useDemo, useHydrated } from '@/lib/demo/store';
import type { Occasion, Session, Space } from '@/lib/demo/types';
import { AvailabilityWidget } from './AvailabilityWidget';
import styles from './AvailabilityResults.module.css';

interface Search {
  date?: string;
  month?: string;
  guests?: number;
  occasion?: Occasion;
  space?: string;
}

function bookHref(space: Space, s: Search & { date: string }, session?: Session) {
  const q = new URLSearchParams({ date: s.date });
  if (session) q.set('session', session.toLowerCase());
  if (s.guests) q.set('guests', String(s.guests));
  if (s.occasion) q.set('occasion', s.occasion.toLowerCase());
  return `/book/${space.slug}/date?${q.toString()}`;
}

export function AvailabilityResults({ search }: { search: Search }) {
  const state = useDemo();
  const hydrated = useHydrated();
  const guests = search.guests ?? 120;
  const widget = (
    <div className={styles.searchBar}>
      <AvailabilityWidget
        floating={false}
        compact
        initial={{
          date: search.date,
          month: search.month,
          guests,
          occasion: search.occasion,
          space: search.space,
          mode: search.month && !search.date ? 'flexible' : 'date',
        }}
      />
    </div>
  );

  if (!hydrated) {
    return (
      <div className="container">
        {widget}
        <div className={styles.list} aria-busy="true" aria-label="Loading availability">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`vb-skeleton ${styles.skeleton}`} />
          ))}
        </div>
      </div>
    );
  }

  const ctx = availabilityContext(state);
  const spaces = state.spaces.filter((s) => !search.space || s.slug === search.space);

  if (search.month && !search.date) {
    return (
      <div className="container">
        {widget}
        <MonthResults month={search.month} spaces={spaces} search={{ ...search, guests }} />
      </div>
    );
  }

  if (!search.date) {
    return (
      <div className="container">
        {widget}
        <div className={styles.empty}>
          <h1 className="vb-title2">Choose a date to see availability</h1>
          <p className="vb-muted">
            Pick a specific date above, or switch to flexible dates to see a whole month.
          </p>
        </div>
      </div>
    );
  }

  const date = search.date;
  if (!isBookableDate(date, ctx.today)) {
    return (
      <div className="container">
        {widget}
        <div className={styles.empty}>
          <h1 className="vb-title2">That date can&apos;t be booked online</h1>
          <p className="vb-muted">
            Choose a date from tomorrow up to two years ahead, or call us for short-notice events.
          </p>
        </div>
      </div>
    );
  }

  const rows = spaces.map((space) => {
    const states = sessionStates(space, date, ctx);
    const open = SESSIONS.filter((s) => states[s] === 'OPEN');
    const tooSmall = guests > space.maxCapacity;
    return { space, states, open, tooSmall, available: open.length > 0 && !tooSmall };
  });
  const availableCount = rows.filter((r) => r.available).length;

  return (
    <div className="container">
      {widget}
      <div className={styles.heading}>
        <div>
          <p className="vb-eyebrow">
            {availableCount} of {rows.length} space{rows.length === 1 ? '' : 's'} available
          </p>
          <h1 className="vb-title2">
            {formatLong(date)} for {guests} guests
          </h1>
        </div>
        <p className="vb-footnote">Prices exclude tax · Pay deposit after confirmation</p>
      </div>

      <ul className={styles.list}>
        {rows.map(({ space, states, open, tooSmall, available }) => {
          const best = open.includes('FULL_DAY') ? 'FULL_DAY' : open[0];
          const exclusive = exclusiveBooking(space, date, ctx);
          let reason = '';
          if (tooSmall)
            reason = `Seats up to ${space.maxCapacity}. Too small for ${guests} guests.`;
          else if (states.DAYTIME === 'CLOSED')
            reason = space.season ? 'Closed for the season on this date.' : 'Closed on this date.';
          else if (exclusive) reason = 'Reserved for an exclusive event on this date.';
          else if (!available) reason = 'Booked on this date.';
          const nearest = !available && !tooSmall ? nearestFreeDates(space, date, ctx) : [];
          return (
            <li key={space.slug} className={`${styles.row} ${available ? '' : styles.off}`}>
              <Photo
                caption={space.shortName}
                tone={available ? space.tone : '#ECE6DC'}
                className={styles.thumb}
              />
              <div className={styles.info}>
                <h2 className="vb-title3">{space.name}</h2>
                {available ? (
                  <>
                    <p className="vb-small vb-muted">
                      {space.layouts
                        .slice(0, 3)
                        .map((l) => `${l.name.replace(/ \(.*\)/, '')} ${l.guests}`)
                        .join(' · ')}
                    </p>
                    <ul className={styles.tags} aria-label="Sessions">
                      {SESSIONS.map((s) => (
                        <li
                          key={s}
                          className={`vb-tag ${states[s] === 'OPEN' ? '' : 'vb-tag--off'}`}
                        >
                          {SESSION_INFO[s].label}
                          {states[s] === 'OPEN' ? ' available' : ''}
                          {states[s] !== 'OPEN' && (
                            <span className="visually-hidden"> unavailable</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <p className="vb-small vb-muted">{reason}</p>
                    {nearest.length > 0 && (
                      <p className="vb-small">
                        Nearest free dates:{' '}
                        {nearest.map((d, i) => (
                          <span key={d}>
                            {i > 0 && ' · '}
                            <Link
                              className="vb-link tabular"
                              href={`/availability?${new URLSearchParams({ date: d, guests: String(guests), ...(search.occasion ? { occasion: search.occasion.toLowerCase() } : {}), ...(search.space ? { space: search.space } : {}) }).toString()}`}
                            >
                              {formatWdDayMonthLong(d)}
                            </Link>
                          </span>
                        ))}
                      </p>
                    )}
                  </>
                )}
              </div>
              <div className={styles.action}>
                {available && best ? (
                  <>
                    <p className="vb-footnote">{SESSION_INFO[best].label} from</p>
                    <p className={`${styles.price} tabular`}>
                      {formatDollars(spaceHireCents(space, best, date))}
                    </p>
                    <Link
                      className="vb-btn"
                      href={bookHref(space, { ...search, date, guests }, best)}
                    >
                      Select<span className="visually-hidden"> {space.name}</span>
                    </Link>
                  </>
                ) : (
                  <span className={styles.status}>{tooSmall ? 'Not suitable' : 'Unavailable'}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="vb-alert" style={{ marginBottom: 96 }}>
        <span aria-hidden="true">i</span>
        <span>
          Not ready to commit? You can place a free 7-day hold on any available date during
          checkout, or{' '}
          <Link className="vb-link" href="/viewings">
            book a viewing
          </Link>
          .
        </span>
      </p>
      <p className="visually-hidden">Occasion: {occasionLabel(search.occasion ?? 'WEDDING')}</p>
    </div>
  );
}

function MonthResults({
  month,
  spaces,
  search,
}: {
  month: string;
  spaces: Space[];
  search: Search & { guests: number };
}) {
  const state = useDemo();
  const ctx = availabilityContext(state);
  const days = daysOfMonth(month);
  const lead = (weekday(days[0]) + 6) % 7;
  const fits = spaces.filter((s) => s.maxCapacity >= search.guests);
  return (
    <>
      <div className={styles.heading}>
        <div>
          <p className="vb-eyebrow">Flexible dates</p>
          <h1 className="vb-title2">
            {formatMonth(month)} for {search.guests} guests
          </h1>
        </div>
        <p className="vb-footnote">Numbers show how many suitable spaces are free that day</p>
      </div>
      {fits.length === 0 ? (
        <p className="vb-alert">
          No single space seats {search.guests} guests. Try fewer guests, or call us about the Lawns
          with a marquee.
        </p>
      ) : (
        <div className={styles.month}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className={styles.dow}>
              {d}
            </div>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <div key={`x${i}`} />
          ))}
          {days.map((d) => {
            const free = fits.filter((s) => openSessions(s, d, ctx).length > 0).length;
            const bookable = isBookableDate(d, ctx.today);
            const q = new URLSearchParams({ date: d, guests: String(search.guests) });
            if (search.occasion) q.set('occasion', search.occasion.toLowerCase());
            if (search.space) q.set('space', search.space);
            const full = fits.every((s) => dayState(s, d, ctx) === 'open');
            return bookable && free > 0 ? (
              <Link key={d} href={`/availability?${q.toString()}`} className={styles.mday}>
                <span>{Number(d.slice(8))}</span>
                <small>
                  {free} space{free === 1 ? '' : 's'}
                  {full ? '' : ' · some sessions'}
                </small>
              </Link>
            ) : (
              <div key={d} className={`${styles.mday} ${styles.mdayOff}`}>
                <span>{Number(d.slice(8))}</span>
                <small>{bookable ? 'Booked' : '—'}</small>
              </div>
            );
          })}
        </div>
      )}
      <div className={styles.monthNav}>
        <Link
          className="vb-link vb-small"
          href={`/availability?${new URLSearchParams({ ...(search.occasion ? { occasion: search.occasion.toLowerCase() } : {}), guests: String(search.guests), month: addDays(`${month}-01`, -1).slice(0, 7) }).toString()}`}
        >
          ‹ Previous month
        </Link>
        <Link
          className="vb-link vb-small"
          href={`/availability?${new URLSearchParams({ ...(search.occasion ? { occasion: search.occasion.toLowerCase() } : {}), guests: String(search.guests), month: addDays(`${month}-28`, 7).slice(0, 7) }).toString()}`}
        >
          Next month ›
        </Link>
      </div>
    </>
  );
}
