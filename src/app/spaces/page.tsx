import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SpaceCompare } from '@/components/public/SpaceCompare';
import { SpaceCards } from '@/components/public/SpaceCards';

export const metadata: Metadata = { title: 'Event spaces' };

export default function SpacesPage() {
  return (
    <>
      <SiteHeader
        variant="simple"
        action={{ href: '/availability', label: 'Check dates', primary: true }}
      />
      <main id="main" className="vb-section">
        <div className="container vb-stack">
          <p className="vb-eyebrow">Event spaces</p>
          <h1 className="vb-title1">Four spaces, one celebration at a time</h1>
          <p className="vb-lead">
            Every space is reserved for one event per day, and once a booking is confirmed the whole
            estate is yours.
          </p>
          <div style={{ paddingTop: 32 }}>
            <SpaceCards />
          </div>
          <h2 className="vb-title2" style={{ paddingTop: 64 }}>
            Compare spaces
          </h2>
          <SpaceCompare />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
