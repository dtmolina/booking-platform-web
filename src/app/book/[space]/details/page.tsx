import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BookDetails } from '@/components/booking/BookDetails';
import { SEED_SPACES } from '@/lib/demo/catalogue';
import { readDraft, type Search } from '@/lib/demo/draft';

export const metadata: Metadata = { title: 'Your details' };

export default async function BookDetailsPage({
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
        <BookDetails slug={space} draft={await readDraft(searchParams)} />
      </main>
    </>
  );
}
