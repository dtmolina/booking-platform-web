'use client';

import styles from '@/components/admin/Admin.module.css';
import { occasionLabel } from '@/lib/demo/catalogue';
import { formatShort, todayIso } from '@/lib/demo/dates';
import { useDemo } from '@/lib/demo/store';

export default function ViewingsAdminPage() {
  const { viewings } = useDemo();
  const today = todayIso();
  const rows = [...viewings].sort(
    (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
  );
  return (
    <>
      <div className={styles.pageHead}>
        <h1 className="vb-title1">Viewings</h1>
      </div>
      {rows.length ? (
        <div className="vb-table-wrap">
          <table className="vb-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Occasion</th>
                <th scope="col">Guests</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} style={{ opacity: v.date < today ? 0.55 : 1 }}>
                  <td className="num">{formatShort(v.date)}</td>
                  <td className="num">{v.time}</td>
                  <td>{v.name}</td>
                  <td>
                    <a className="vb-link" href={`mailto:${v.email}`}>
                      {v.email}
                    </a>
                  </td>
                  <td>{occasionLabel(v.occasion)}</td>
                  <td className="num">{v.guests ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>No viewing requests yet.</p>
      )}
    </>
  );
}
