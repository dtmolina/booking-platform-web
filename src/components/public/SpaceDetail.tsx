'use client';

import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { DAY_BANDS, SESSIONS, SESSION_INFO } from '@/lib/demo/catalogue';
import { formatDollars } from '@/lib/demo/money';
import { fromPrice } from '@/lib/demo/pricing';
import { useDemo } from '@/lib/demo/store';
import styles from './SpaceDetail.module.css';

export function SpaceDetail({ slug }: { slug: string }) {
  const { spaces } = useDemo();
  const space = spaces.find((s) => s.slug === slug)!;
  const from = fromPrice(space);
  return (
    <div className="container">
      <nav aria-label="Breadcrumb" className={styles.crumbs}>
        <Link href="/">Overview</Link> / <Link href="/spaces">Spaces</Link> /{' '}
        <span aria-current="page">{space.name}</span>
      </nav>
      <div className={styles.gallery}>
        <Photo caption={`Photo: ${space.photos[0]}`} tone={space.tone} className={styles.main} />
        <Photo caption={`Photo: ${space.photos[1]}`} tone="#6B645A" />
        <Photo caption={`Photo: ${space.photos[2]}`} tone="#D9D2C6" />
      </div>
      <div className={styles.layout}>
        <div className={styles.content}>
          <p className="vb-eyebrow">Event space · {space.kind}</p>
          <h1 className="vb-title1">{space.name}</h1>
          <p className="vb-lead">{space.description}</p>
          {!space.active && (
            <p className="vb-alert vb-alert--warn">
              This space is not taking bookings at the moment.
            </p>
          )}

          <h2 className="vb-title3">Capacity by layout</h2>
          <div className="vb-table-wrap">
            <table className="vb-table">
              <thead>
                <tr>
                  <th scope="col">Layout</th>
                  <th scope="col">Guests</th>
                  <th scope="col">Notes</th>
                </tr>
              </thead>
              <tbody>
                {space.layouts.map((l) => (
                  <tr key={l.name}>
                    <td>{l.name}</td>
                    <td className="num">{l.guests}</td>
                    <td>{l.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="vb-title3">Rates</h2>
          <div className="vb-table-wrap">
            <table className="vb-table">
              <thead>
                <tr>
                  <th scope="col">Session</th>
                  {DAY_BANDS.map((b) => (
                    <th scope="col" key={b.id}>
                      {b.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SESSIONS.map((s) => (
                  <tr key={s}>
                    <td>
                      {SESSION_INFO[s].label}{' '}
                      <span className="tabular">{SESSION_INFO[s].hours}</span>
                    </td>
                    {DAY_BANDS.map((b) => (
                      <td key={b.id} className="num">
                        {formatDollars(space.rates[s][b.id] * 100)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="vb-footnote">
            Prices exclude 10% tax. {space.season ? 'Open May to September.' : 'Open all year.'}
          </p>

          <h2 className="vb-title3">Included</h2>
          <ul className="vb-checklist">
            {space.inclusions.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
        <aside className={styles.aside}>
          <div className="vb-panel">
            <p className="vb-footnote">From</p>
            <p className={`${styles.price} tabular`}>{formatDollars(from * 100)}</p>
            <p className="vb-small vb-muted">Daytime, Monday to Thursday, before tax</p>
            <div className={styles.actions}>
              <Link href={`/book/${space.slug}/date`} className="vb-btn vb-btn--lg vb-btn--block">
                Check dates
              </Link>
              <Link href="/viewings" className="vb-btn vb-btn--secondary vb-btn--block">
                Book a viewing
              </Link>
            </div>
            <p className="vb-footnote">
              Up to {space.maxCapacity} guests · {space.areaSqm.toLocaleString('en-US')} m²
              {space.ceiling ? ` · ${space.ceiling}` : ''}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
