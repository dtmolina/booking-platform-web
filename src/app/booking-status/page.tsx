import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { StatusLookup } from '@/components/booking/StatusLookup';

export const metadata: Metadata = { title: 'Check your booking', robots: { index: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function BookingStatusPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const ref = typeof sp.ref === 'string' ? sp.ref.slice(0, 12) : '';
  return (
    <>
      <SiteHeader
        variant="simple"
        action={{ href: '/availability', label: 'Check availability' }}
      />
      <main id="main" className="container vb-section">
        <StatusLookup initialRef={ref} />
      </main>
      <SiteFooter />
    </>
  );
}
