import Link from 'next/link';
import { site } from '@/lib/site';
import styles from './SiteHeader.module.css';

/** Utility bar and property header shared by every public page. */
export function SiteHeader() {
  return (
    <header>
      <div className={styles.utility}>
        <div className={`container ${styles.utilityInner}`}>
          <Link href="/booking-status">Check booking status</Link>
          <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="tabular">
            {site.phone}
          </a>
        </div>
      </div>
      <div className={styles.property}>
        <div className={`container ${styles.propertyInner}`}>
          <Link href="/" className={styles.brand}>
            <span className={styles.name}>{site.name}</span>
            <span className={styles.meta}>
              {site.tagline} · {site.place}
            </span>
          </Link>
          <Link href="/availability" className={styles.cta}>
            Plan your event
          </Link>
        </div>
      </div>
    </header>
  );
}
