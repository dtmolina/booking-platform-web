'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { inSeason } from '@/lib/demo/availability';
import { SESSION_INFO } from '@/lib/demo/catalogue';
import {
  addDays,
  formatLong,
  formatWdDay,
  isIsoDate,
  parseIso,
  startOfWeek,
  todayIso,
} from '@/lib/demo/dates';
import { useDemo } from '@/lib/demo/store';
import styles from './WeekCalendar.module.css';

const SHOWN = ['PENDING', 'HOLD', 'CONFIRMED', 'COMPLETED'];
const fmtWeek = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function WeekCalendar() {
  const state = useDemo();
  const router = useRouter();
  const params = useSearchParams();
  const today = todayIso();
  const from = params.get('week');
  const start = startOfWeek(isIsoDate(from) ? from : today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const go = (d: string) => router.replace(`/admin/calendar?week=${d}`);

  return (
    <>
      <div className={styles.head}>
        <h1 className="vb-title1">Week of {fmtWeek.format(parseIso(start))}</h1>
        <div className="vb-btn-row">
          <button
            type="button"
            className="vb-btn vb-btn--secondary vb-btn--sm"
            onClick={() => go(addDays(start, -7))}
            aria-label="Previous week"
          >
            ‹
          </button>
          <button
            type="button"
            className="vb-btn vb-btn--secondary vb-btn--sm"
            onClick={() => go(today)}
          >
            This week
          </button>
          <button
            type="button"
            className="vb-btn vb-btn--secondary vb-btn--sm"
            onClick={() => go(addDays(start, 7))}
            aria-label="Next week"
          >
            ›
          </button>
        </div>
      </div>
      <div className="vb-table-wrap">
        <table className={styles.grid}>
          <thead>
            <tr>
              <th scope="col">Space</th>
              {days.map((d) => (
                <th scope="col" key={d} className={d === today ? styles.today : ''}>
                  {formatWdDay(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {state.spaces.map((space) => (
              <tr key={space.slug}>
                <th scope="row">{space.shortName}</th>
                {days.map((d) => {
                  const own = state.bookings.filter(
                    (b) => b.spaceSlug === space.slug && b.date === d && SHOWN.includes(b.status),
                  );
                  const exclusive = state.bookings.find(
                    (b) =>
                      b.date === d &&
                      b.spaceSlug !== space.slug &&
                      (b.status === 'CONFIRMED' || b.status === 'COMPLETED'),
                  );
                  const closure = state.closures.find(
                    (c) => c.spaceSlug === space.slug && c.date === d,
                  );
                  const closed = !inSeason(space, d);
                  return (
                    <td
                      key={d}
                      className={d === today ? styles.today : ''}
                      aria-label={`${space.name}, ${formatLong(d)}`}
                    >
                      {own.map((b) => (
                        <Link
                          key={b.reference}
                          href={`/admin/bookings/${b.reference}`}
                          className={`${styles.chip} ${b.status === 'CONFIRMED' || b.status === 'COMPLETED' ? styles.confirmed : styles.pending}`}
                        >
                          {b.reference} {SESSION_INFO[b.session].short}
                          <span className="visually-hidden"> ({b.status.toLowerCase()})</span>
                        </Link>
                      ))}
                      {closure && (
                        <span className={`${styles.chip} ${styles.blocked}`}>{closure.reason}</span>
                      )}
                      {!closure && closed && own.length === 0 && (
                        <span className={`${styles.chip} ${styles.blocked}`}>Closed</span>
                      )}
                      {exclusive && own.every((b) => b.status !== 'CONFIRMED') && !closed && (
                        <span
                          className={`${styles.chip} ${styles.exclusive}`}
                          title={`Exclusive use: ${exclusive.reference}`}
                        >
                          Exclusive use
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="vb-footnote" style={{ marginTop: 12 }}>
        Green confirmed · Sand pending or hold · Hatched blocked. &quot;Exclusive use&quot; cells
        come from a confirmed booking in another space that day.
      </p>
    </>
  );
}
