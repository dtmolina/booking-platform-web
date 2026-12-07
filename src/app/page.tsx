import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import styles from './page.module.css';

/** Placeholder landing page; the full P1 design arrives with the public pages. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className={styles.main}>
        <div className="container">
          <p className={styles.eyebrow}>Events venue and resort</p>
          <h1 className={styles.title}>A riverside estate for life&apos;s biggest days</h1>
          <p className={styles.lead}>
            Three event spaces, eighteen suites and landscaped grounds, hosting one celebration at a
            time.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
