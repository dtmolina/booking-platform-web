import Link from 'next/link';
import { site } from '@/lib/site';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div>
          <p className={styles.name}>{site.name}</p>
          <p className={styles.muted}>
            Street address
            <br />
            Town, Postcode
          </p>
        </div>
        <nav aria-label="Plan">
          <p className={styles.heading}>Plan</p>
          <Link href="/availability">Check availability</Link>
          <Link href="/viewings">Book a viewing</Link>
          <Link href="/#packages">Packages</Link>
        </nav>
        <nav aria-label="Your booking">
          <p className={styles.heading}>Your booking</p>
          <Link href="/booking-status">Check booking status</Link>
          <Link href="/#faq">Cancellation policy</Link>
          <Link href="/#amenities">Accessibility</Link>
        </nav>
        <div>
          <p className={styles.heading}>Contact</p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="tabular">
            {site.phone}
          </a>
        </div>
      </div>
      <div className="container">
        <p className={styles.legal}>
          © {site.name} · Privacy · Terms · <Link href="/admin">Staff sign in</Link>
        </p>
      </div>
    </footer>
  );
}
