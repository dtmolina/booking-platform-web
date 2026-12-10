'use client';

import Link from 'next/link';
import styles from '@/components/admin/Admin.module.css';
import { BookingTable } from '@/components/admin/BookingTable';
import { kpis } from '@/lib/demo/admin-stats';
import { addDays, formatLong, formatWdDayMonth, todayIso } from '@/lib/demo/dates';
import { useDemo, useStaffSession } from '@/lib/demo/store';

export default function OverviewPage() {
  const state = useDemo();
  const staff = useStaffSession();
  const today = todayIso();
  const k = kpis(state.bookings, today);
  const action = state.bookings
    .filter((b) => b.status === 'PENDING' || b.status === 'HOLD')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const upcoming = state.bookings
    .filter((b) => b.status === 'CONFIRMED' && b.date >= today && b.date <= addDays(today, 30))
    .sort((a, b) => a.date.localeCompare(b.date));
  const viewings = state.viewings
    .filter((v) => v.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <p className="vb-footnote">{formatLong(today)}</p>
          <h1 className="vb-title1">Good day{staff ? `, ${staff.name.split(' ')[0]}` : ''}</h1>
        </div>
      </div>
      <div className={styles.kpis}>
        <Link href="/admin/bookings?status=PENDING" className={styles.kpi}>
          <span>Pending review</span>
          <strong>{k.pending}</strong>
        </Link>
        <Link href="/admin/bookings?status=HOLD" className={styles.kpi}>
          <span>Holds expiring 48h</span>
          <strong>{k.holdsExpiring}</strong>
        </Link>
        <Link href="/admin/bookings?status=CONFIRMED" className={styles.kpi}>
          <span>Confirmed this month</span>
          <strong>{k.confirmedThisMonth}</strong>
        </Link>
        <Link
          href="/admin/bookings?status=CONFIRMED"
          className={`${styles.kpi} ${k.depositsOverdue ? styles.kpiWarn : ''}`}
        >
          <span>Deposits overdue</span>
          <strong>{k.depositsOverdue}</strong>
        </Link>
      </div>

      <h2 className={`vb-title3 ${styles.sectionTitle}`}>Needs action ({action.length})</h2>
      {action.length ? (
        <BookingTable bookings={action} spaces={state.spaces} />
      ) : (
        <p className={styles.empty}>Nothing waiting for review.</p>
      )}

      <div className={styles.twoCol}>
        <section>
          <h2 className={`vb-title3 ${styles.sectionTitle}`}>Confirmed events, next 30 days</h2>
          {upcoming.length ? (
            <BookingTable bookings={upcoming} spaces={state.spaces} />
          ) : (
            <p className={styles.empty}>No confirmed events in the next 30 days.</p>
          )}
        </section>
        <section>
          <h2 className={`vb-title3 ${styles.sectionTitle}`}>Upcoming viewings</h2>
          <div className="vb-panel">
            {viewings.length ? (
              <ul className="vb-timeline">
                {viewings.map((v) => (
                  <li key={v.id}>
                    {formatWdDayMonth(v.date)} · {v.time}
                    <small>
                      {v.name}
                      {v.guests ? ` · ${v.guests} guests` : ''}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="vb-muted vb-small">No viewings booked.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
