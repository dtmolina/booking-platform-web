'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MonthCalendar, type DayInfo } from '@/components/ui/MonthCalendar';
import { ProgressSteps } from '@/components/ui/ProgressSteps';
import { QuoteRows } from '@/components/ui/QuoteRows';
import { dayState, sessionStates } from '@/lib/demo/availability';
import { BOOKING_HORIZON_DAYS, SESSIONS, SESSION_INFO, occasionLabel } from '@/lib/demo/catalogue';
import { addDays, addMonths, formatLongNoYear, formatShort, monthOf } from '@/lib/demo/dates';
import { draftQuery, type Draft } from '@/lib/demo/draft';
import { formatDollars } from '@/lib/demo/money';
import { quote, spaceHireCents } from '@/lib/demo/pricing';
import { availabilityContext, useDemo, useHydrated } from '@/lib/demo/store';
import type { Session } from '@/lib/demo/types';
import styles from './Booking.module.css';

const LIMITED_LABEL = (open: Session[]) =>
  open.length === 1 && open[0] === 'EVENING'
    ? 'Eve only'
    : open.length === 1 && open[0] === 'DAYTIME'
      ? 'Day only'
      : 'Some sessions';

export function BookDate({ slug, draft }: { slug: string; draft: Draft }) {
  const state = useDemo();
  const hydrated = useHydrated();
  const space = state.spaces.find((s) => s.slug === slug)!;
  const ctx = availabilityContext(state);
  const firstMonth = monthOf(addDays(ctx.today, 1));
  const lastMonth = monthOf(addDays(ctx.today, BOOKING_HORIZON_DAYS));

  const initialOk =
    draft.date && ['open', 'limited'].includes(dayState(space, draft.date, ctx))
      ? draft.date
      : undefined;
  const [date, setDate] = useState<string | undefined>(initialOk);
  const [month, setMonth] = useState(
    initialOk ? monthOf(initialOk) : draft.date ? monthOf(draft.date) : firstMonth,
  );
  const states = date ? sessionStates(space, date, ctx) : undefined;
  const initialSession =
    draft.session && states?.[draft.session] === 'OPEN' ? draft.session : undefined;
  const [session, setSession] = useState<Session | undefined>(initialSession);

  const info = (d: string): DayInfo => {
    const st = dayState(space, d, ctx);
    if (st === 'limited') {
      const s = sessionStates(space, d, ctx);
      return { state: st, label: LIMITED_LABEL(SESSIONS.filter((x) => s[x] === 'OPEN')) };
    }
    return {
      state: st,
      label: { open: 'Open', booked: 'Booked', closed: 'Closed', past: '' }[st],
    };
  };

  function pickDate(d: string) {
    setDate(d);
    const s = sessionStates(space, d, ctx);
    setSession((cur) => (cur && s[cur] === 'OPEN' ? cur : undefined));
  }

  const q = date && session ? quote(space, session, date, draft.guests) : undefined;
  const next =
    date && session
      ? `/book/${slug}/details?${draftQuery({ ...draft, date, session, conflict: undefined })}`
      : '';

  return (
    <>
      <ProgressSteps current={2} />
      <div className="vb-flow">
        <div className={styles.main}>
          {draft.conflict && (
            <p className="vb-alert vb-alert--warn" role="alert">
              {draft.conflict === 'exclusive'
                ? 'Sorry, the estate was just reserved for an exclusive event on that date. Please choose another date.'
                : 'Sorry, someone booked that session while you were filling in your details. Please choose another date or session.'}
            </p>
          )}
          {!hydrated ? (
            <div className={`vb-skeleton ${styles.calSkeleton}`} aria-busy="true" />
          ) : (
            <MonthCalendar
              month={month}
              selected={date}
              info={info}
              onSelect={pickDate}
              onMonthChange={(d) => setMonth((m) => addMonths(m, d))}
              canPrev={month > firstMonth}
              canNext={month < lastMonth}
            />
          )}
          {space.season && (
            <p className="vb-footnote">{space.name} is open from May to September.</p>
          )}

          <section aria-labelledby="sessions-h" className={styles.sessions}>
            <h2 id="sessions-h" className="vb-title3">
              {date ? `Sessions on ${formatLongNoYear(date)}` : 'Choose a date to see sessions'}
            </h2>
            {date && states && (
              <div className="vb-choices" role="radiogroup" aria-labelledby="sessions-h">
                {SESSIONS.map((s) => {
                  const open = states[s] === 'OPEN';
                  return (
                    <label key={s} className="vb-choice">
                      <input
                        type="radio"
                        name="session"
                        value={s}
                        checked={session === s}
                        disabled={!open}
                        onChange={() => setSession(s)}
                      />
                      <span>
                        <span className="vb-choice__title">
                          {SESSION_INFO[s].label} <span>· {SESSION_INFO[s].hours}</span>
                        </span>
                        <span className="vb-choice__desc" style={{ display: 'block' }}>
                          {open
                            ? SESSION_INFO[s].blurb
                            : states[s] === 'EXCLUSIVE'
                              ? 'Reserved for an exclusive event'
                              : 'Already booked'}
                        </span>
                      </span>
                      <span className="vb-choice__aside">
                        {formatDollars(spaceHireCents(space, s, date))}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="vb-flow__aside" aria-label="Your booking">
          <div className="vb-panel">
            <p className="vb-footnote vb-hide-compact">Your booking</p>
            <h2 className="vb-title3">{space.name}</h2>
            <p className="vb-footnote">
              {occasionLabel(draft.occasion)} · {draft.guests} guests
            </p>
            <dl className={`vb-rows vb-hide-compact ${styles.rows}`}>
              <div>
                <dt>Date</dt>
                <dd>{date ? formatShort(date) : '—'}</dd>
              </div>
              <div>
                <dt>Session</dt>
                <dd>{session ? SESSION_INFO[session].label : '—'}</dd>
              </div>
            </dl>
            {q && (
              <div className={`${styles.rows} vb-hide-compact`}>
                <QuoteRows q={q} />
              </div>
            )}
            <div className={styles.cta}>
              {next ? (
                <Link href={next} className="vb-btn vb-btn--lg vb-btn--block">
                  Continue
                </Link>
              ) : (
                <button type="button" className="vb-btn vb-btn--lg vb-btn--block" disabled>
                  Continue
                </button>
              )}
            </div>
            <p className="vb-footnote vb-hide-compact">
              Nothing is charged online. A 25% deposit is invoiced after we confirm.
            </p>
          </div>
          <p className={`vb-footnote vb-hide-compact ${styles.back}`}>
            <Link href={`/spaces/${slug}`} className="vb-link">
              Back to {space.name}
            </Link>
          </p>
        </aside>
      </div>
    </>
  );
}
