import Link from 'next/link';
import { SECTION_TABS } from '@/lib/demo/catalogue';
import { site } from '@/lib/site';
import { DemoNote } from './DemoNote';
import styles from './SiteHeader.module.css';

type Variant = 'full' | 'simple' | 'flow';

/**
 * Public header. `full` (landing): utility bar, property header and section tabs.
 * `simple`: brand and a page action. `flow` (booking steps): brand and phone help.
 */
export function SiteHeader({
  variant = 'full',
  action,
}: {
  variant?: Variant;
  action?: { href: string; label: string; primary?: boolean };
}) {
  const tel = `tel:${site.phone.replace(/\s/g, '')}`;
  return (
    <header>
      <DemoNote />
      {variant === 'full' && (
        <div className={styles.utility}>
          <div className={`container ${styles.utilityInner}`}>
            <Link href="/booking-status">Check booking status</Link>
            <a href={tel} className="tabular">
              {site.phone}
            </a>
          </div>
        </div>
      )}
      <div className={styles.property}>
        <div className={`container ${styles.propertyInner}`}>
          <Link href="/" className={styles.brand}>
            <span className={styles.name}>{site.name}</span>
            {variant === 'full' && (
              <span className={styles.meta}>
                {site.tagline} · {site.place}
              </span>
            )}
          </Link>
          {variant === 'full' && (
            <Link href="/availability" className="vb-btn">
              Plan your event
            </Link>
          )}
          {variant === 'simple' &&
            (action?.primary ? (
              <Link href={action.href} className="vb-btn">
                {action.label}
              </Link>
            ) : (
              <Link href={action?.href ?? '/booking-status'} className={`vb-link ${styles.small}`}>
                {action?.label ?? 'Check booking status'}
              </Link>
            ))}
          {variant === 'flow' && (
            <p className={`${styles.small} vb-muted`}>
              <span className={styles.helpLabel}>Need help? </span>
              <a href={tel} className="tabular">
                {site.phone}
              </a>
            </p>
          )}
        </div>
        {variant === 'full' && (
          <nav aria-label="Sections" className={`container ${styles.tabs}`}>
            {SECTION_TABS.map((t, i) => (
              <a key={t.href} href={t.href} aria-current={i === 0 ? 'true' : undefined}>
                {t.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
