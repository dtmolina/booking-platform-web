import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SpaceDetail } from '@/components/public/SpaceDetail';
import { SEED_SPACES } from '@/lib/demo/catalogue';

export function generateStaticParams() {
  return SEED_SPACES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = SEED_SPACES.find((s) => s.slug === slug);
  return space ? { title: space.name, description: space.summary } : {};
}

export default async function SpacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SEED_SPACES.some((s) => s.slug === slug)) notFound();
  return (
    <>
      <SiteHeader
        variant="simple"
        action={{ href: `/book/${slug}/date`, label: 'Check dates', primary: true }}
      />
      <main id="main">
        <SpaceDetail slug={slug} />
      </main>
      <SiteFooter />
    </>
  );
}
