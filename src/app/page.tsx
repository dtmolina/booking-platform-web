import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { AmenityTabs } from '@/components/public/AmenityTabs';
import { AvailabilityWidget } from '@/components/public/AvailabilityWidget';
import { Faq } from '@/components/public/Faq';
import { HeroCarousel } from '@/components/public/HeroCarousel';
import { SpaceCards } from '@/components/public/SpaceCards';
import { Photo } from '@/components/ui/Photo';
import { FEATURES } from '@/lib/demo/catalogue';
import styles from './page.module.css';

const PACKAGES = [
  {
    eyebrow: 'Weddings · Nov–Mar',
    title: 'Winter Weekday Weddings',
    body: 'Exclusive use of the Grand Hall, a three-course dinner and a complimentary suite for the couple on Monday to Thursday dates.',
    href: '/availability?occasion=wedding&space=the-grand-hall',
  },
  {
    eyebrow: 'Corporate · All year',
    title: 'The Away Day',
    body: 'The Library from 09:00 to 17:00 with coffee, lunch and a riverside walk for teams of up to 30.',
    href: '/availability?occasion=corporate&space=the-library',
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <HeroCarousel />
        <div className="container">
          <AvailabilityWidget />
        </div>

        <section id="overview" className={`container ${styles.intro}`}>
          <div>
            <p className="vb-footnote">
              Guest rating <strong className={styles.rating}>4.8</strong> · 000 reviews
            </p>
            <h1 className="vb-display">A riverside estate for life&apos;s biggest days</h1>
          </div>
          <div className={styles.introSide}>
            <p className="vb-lead">
              Three event spaces, eighteen suites and landscaped grounds, hosting one celebration at
              a time. A dedicated coordinator guides you from the first viewing to the final toast.
            </p>
            <p className="vb-small vb-muted">
              3 event spaces · 20–220 guests · 18 suites · On-site catering
            </p>
          </div>
        </section>

        {FEATURES.map((f, i) => (
          <section
            key={f.id}
            id={f.id}
            className={`${styles.feature} ${i % 2 === 0 ? 'vb-white' : ''}`}
          >
            <div className={`container ${styles.featureInner} ${i % 2 ? styles.flip : ''}`}>
              <Photo
                caption={`Photo: ${f.photo}`}
                ratio="3 / 2"
                tone={i % 2 ? '#6B645A' : '#3A3631'}
              />
              <div className={styles.featureText}>
                <p className="vb-eyebrow">{f.eyebrow}</p>
                <h2 className="vb-title2">{f.title}</h2>
                <p className={styles.featureBody}>{f.body}</p>
                <Link href={f.link.href} className="vb-link vb-small">
                  {f.link.label}
                </Link>
              </div>
            </div>
            {f.id === 'spaces' && (
              <div className={`container ${styles.spaces}`}>
                <div className="vb-section-head">
                  <h2 className="vb-title2">Our event spaces</h2>
                  <Link href="/spaces" className="vb-link vb-small">
                    Compare spaces
                  </Link>
                </div>
                <SpaceCards />
              </div>
            )}
          </section>
        ))}

        <section id="packages" className={`vb-dark ${styles.packages}`}>
          <div className="container">
            <p className="vb-eyebrow">Packages &amp; offers</p>
            <h2 className="vb-title2">Seasonal packages</h2>
            <div className={styles.offers}>
              {PACKAGES.map((p, i) => (
                <article key={p.title} className={styles.offer}>
                  <Photo caption={`Photo: ${p.title}`} tone={i ? '#4A453E' : '#3A3631'} />
                  <div className={styles.offerText}>
                    <p className="vb-eyebrow vb-small">{p.eyebrow}</p>
                    <h3 className={styles.offerTitle}>{p.title}</h3>
                    <p className={styles.offerBody}>{p.body}</p>
                    <Link href={p.href} className="vb-btn vb-btn--on-dark">
                      See dates<span className="visually-hidden"> for {p.title}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="amenities" className="vb-section">
          <div className="container">
            <h2 className={`vb-title2 ${styles.h2}`}>Amenities &amp; services</h2>
            <AmenityTabs />
          </div>
        </section>

        <section className="vb-band">
          <div className={`container ${styles.featureInner}`}>
            <Photo caption="Map" tone="#D9D2C6" ratio="4 / 3" />
            <div className={styles.featureText}>
              <p className="vb-footnote">Getting here</p>
              <h2 className="vb-title2">Forty minutes from the city, a world away</h2>
              <p className="vb-muted">Street address, Town, Postcode</p>
              <dl className={styles.dl}>
                <div>
                  <dt>By car</dt>
                  <dd>Free parking for 150 cars, EV charging</dd>
                </div>
                <div>
                  <dt>By train</dt>
                  <dd>Town station, 10 minutes by taxi</dd>
                </div>
                <div>
                  <dt>By air</dt>
                  <dd>Regional airport, 50 minutes</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section id="faq" className="vb-section">
          <div className={`container ${styles.faq}`}>
            <h2 className={`vb-title2 ${styles.h2}`}>Frequently asked questions</h2>
            <Faq />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
