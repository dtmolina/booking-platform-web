'use client';

import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { formatDollars } from '@/lib/demo/money';
import { fromPrice } from '@/lib/demo/pricing';
import { useDemo } from '@/lib/demo/store';
import styles from './SpaceCards.module.css';

export function SpaceCards() {
  const { spaces } = useDemo();
  return (
    <ul className={styles.grid}>
      {spaces
        .filter((s) => s.active)
        .map((s) => (
          <li key={s.slug} className={styles.card}>
            <Photo caption={s.photos[0]} tone={s.tone} ratio="4 / 3" />
            <div className={styles.body}>
              <h3 className="vb-title3">{s.name}</h3>
              <p className={styles.summary}>{s.summary}</p>
              <p className={styles.meta}>
                <span>Up to {s.maxCapacity}</span>
                <span className="tabular">From {formatDollars(fromPrice(s) * 100)}</span>
              </p>
              <Link href={`/spaces/${s.slug}`} className="vb-link vb-small">
                Explore<span className="visually-hidden"> {s.name}</span>
              </Link>
            </div>
          </li>
        ))}
    </ul>
  );
}
