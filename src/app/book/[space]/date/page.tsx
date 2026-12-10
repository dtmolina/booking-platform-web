import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BookDate } from '@/components/booking/BookDate';
import { SEED_SPACES } from '@/lib/demo/catalogue';
import { readDraft, type Search } from '@/lib/demo/draft';

export const metadata: Metadata = { title: 'Choose a date and session' };

export default async function BookDatePage({
  params,
  searchParams,
}: {
  params: Promise<{ space: string }>;
  searchParams: Search;
}) {
  const { space } = await params;
  if (!SEED_SPACES.some((s) => s.slug === space)) notFound();
  return (
    <>
      <SiteHeader variant="flow" />
      <main id="main" className="container">
        <BookDate slug={space} draft={await readDraft(searchParams)} />
      </main>
    </>
  );
}
