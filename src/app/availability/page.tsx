import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { AvailabilityResults } from '@/components/public/AvailabilityResults';
import { parseOccasion } from '@/lib/demo/catalogue';
import { isIsoDate } from '@/lib/demo/dates';

export const metadata: Metadata = { title: 'Availability' };

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AvailabilityPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const date = one(sp.date);
  const month = one(sp.month);
  const guests = Number(one(sp.guests));
  return (
    <>
      <SiteHeader variant="simple" />
      <main id="main">
        <AvailabilityResults
          search={{
            date: isIsoDate(date) ? date : undefined,
            month: month && /^\d{4}-\d{2}$/.test(month) ? month : undefined,
            guests: Number.isInteger(guests) && guests > 0 && guests <= 1000 ? guests : undefined,
            occasion: parseOccasion(one(sp.occasion)),
            space: one(sp.space) || undefined,
          }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
