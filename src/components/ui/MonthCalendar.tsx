'use client';

import { useRef } from 'react';
import { addDays, daysOfMonth, formatLong, formatMonth, weekday } from '@/lib/demo/dates';
import type { DayState } from '@/lib/demo/availability';
import styles from './MonthCalendar.module.css';

export interface DayInfo {
  state: DayState;
  label: string;
}

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Month grid with day states. Arrow keys move between days; Enter or Space selects.
 * Only open and limited days can be chosen.
 */
export function MonthCalendar({
  month,
  selected,
  info,
  onSelect,
  onMonthChange,
  canPrev,
  canNext,
}: {
  month: string;
  selected?: string;
  info: (date: string) => DayInfo;
  onSelect: (date: string) => void;
  onMonthChange: (delta: number) => void;
  canPrev: boolean;
  canNext: boolean;
}) {
  const days = daysOfMonth(month);
  const lead = (weekday(days[0]) + 6) % 7;
  const grid = useRef<HTMLDivElement>(null);
  const focusable = selected && selected.startsWith(month) ? selected : days[0];

  function onKey(e: React.KeyboardEvent<HTMLButtonElement>, date: string) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const target = addDays(date, step);
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${target}"]`)?.focus();
  }

  return (
    <div className={styles.cal}>
      <div className={styles.head}>
        <h2 className="vb-title1" aria-live="polite">
          {formatMonth(month)}
        </h2>
        <div className={styles.nav}>
          <button
            type="button"
            onClick={() => onMonthChange(-1)}
            disabled={!canPrev}
            aria-label="Previous month"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(1)}
            disabled={!canNext}
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>
      <div className={styles.grid} ref={grid} role="grid" aria-label={formatMonth(month)}>
        <div role="row" className={styles.row}>
          {DOW.map((d) => (
            <div key={d} role="columnheader" className={styles.dow}>
              {d}
            </div>
          ))}
        </div>
        {chunk([...Array<null>(lead).fill(null), ...days], 7).map((week, wi) => (
          <div role="row" className={styles.row} key={wi}>
            {week.map((date, di) => {
              if (!date) return <div role="gridcell" key={`e${di}`} />;
              const { state, label } = info(date);
              const isSel = date === selected;
              const selectable = state === 'open' || state === 'limited';
              return (
                <div role="gridcell" key={date}>
                  <button
                    type="button"
                    data-date={date}
                    className={`${styles.day} ${styles[state]} ${isSel ? styles.selected : ''}`}
                    aria-pressed={isSel}
                    aria-disabled={!selectable}
                    aria-label={`${formatLong(date)}, ${isSel ? 'selected' : label}`}
                    tabIndex={date === focusable ? 0 : -1}
                    onClick={() => selectable && onSelect(date)}
                    onKeyDown={(e) => onKey(e, date)}
                  >
                    <span className={styles.num}>{Number(date.slice(8))}</span>
                    <span className={styles.label}>{isSel ? 'Selected' : label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <ul className={styles.legend} aria-label="Key">
        <li>
          <span className={styles.kOpen} /> Available
        </li>
        <li className={styles.kLimited}>Limited (some sessions)</li>
        <li className={styles.kBooked}>Booked or closed</li>
        <li>
          <span className={styles.kSel}>13</span> Selected
        </li>
      </ul>
    </div>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
