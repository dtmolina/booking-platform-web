'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { STATUS_LABEL } from '@/components/ui/StatusBadge';
import { kpis } from '@/lib/demo/admin-stats';
import { formatMonth, monthOf, todayIso } from '@/lib/demo/dates';
import { useDemo } from '@/lib/demo/store';
import type { BookingStatus } from '@/lib/demo/types';
import styles from './Admin.module.css';
import { BookingTable } from './BookingTable';

export function BookingsList() {
  const state = useDemo();
  const router = useRouter();
  const params = useSearchParams();
  const today = todayIso();
  const status = params.get('status') ?? '';
  const space = params.get('space') ?? '';
  const month = params.get('month') ?? '';
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const k = kpis(state.bookings, today);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`/admin/bookings${next.size ? `?${next.toString()}` : ''}`);
  };

  const months = [...new Set(state.bookings.map((b) => monthOf(b.date)))].sort();
  const rows = state.bookings
    .filter((b) => !status || b.status === status)
    .filter((b) => !space || b.spaceSlug === space)
    .filter((b) => !month || monthOf(b.date) === month)
    .filter(
      (b) =>
        !q ||
        [b.reference, b.firstName, b.lastName, b.email, b.company ?? '', b.eventName ?? '']
          .join(' ')
          .toLowerCase()
          .includes(q),
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <div className={styles.kpis} style={{ marginTop: 24 }}>
        <div className={styles.kpi}>
          <span>Pending review</span>
          <strong>{k.pending}</strong>
        </div>
        <div className={styles.kpi}>
          <span>Holds expiring 48h</span>
          <strong>{k.holdsExpiring}</strong>
        </div>
        <div className={styles.kpi}>
          <span>Confirmed this month</span>
          <strong>{k.confirmedThisMonth}</strong>
        </div>
        <div className={`${styles.kpi} ${k.depositsOverdue ? styles.kpiWarn : ''}`}>
          <span>Deposits overdue</span>
          <strong>{k.depositsOverdue}</strong>
        </div>
      </div>
      <div className={styles.pageHead}>
        <h1 className="vb-title1">Bookings</h1>
        <div className={styles.filters}>
          <input
            className="vb-input"
            type="search"
            placeholder="Search name, email or reference"
            aria-label="Search bookings"
            defaultValue={params.get('q') ?? ''}
            onChange={(e) => setParam('q', e.target.value)}
          />
          <select
            className="vb-select"
            aria-label="Status"
            value={status}
            onChange={(e) => setParam('status', e.target.value)}
          >
            <option value="">Status: All</option>
            {(Object.keys(STATUS_LABEL) as BookingStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          <select
            className="vb-select"
            aria-label="Space"
            value={space}
            onChange={(e) => setParam('space', e.target.value)}
          >
            <option value="">Space: All</option>
            {state.spaces.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.shortName}
              </option>
            ))}
          </select>
          <select
            className="vb-select"
            aria-label="Month"
            value={month}
            onChange={(e) => setParam('month', e.target.value)}
          >
            <option value="">Any month</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {formatMonth(m)}
              </option>
            ))}
          </select>
          <Link href="/availability" className="vb-btn">
            New booking
          </Link>
        </div>
      </div>
      {rows.length ? (
        <BookingTable bookings={rows} spaces={state.spaces} />
      ) : (
        <p className={styles.empty}>No bookings match these filters.</p>
      )}
      <p className="vb-footnote" style={{ marginTop: 12 }}>
        {rows.length} booking{rows.length === 1 ? '' : 's'}
      </p>
    </>
  );
}
