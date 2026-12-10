import { BookingDetail } from '@/components/admin/BookingDetail';

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  return <BookingDetail reference={decodeURIComponent(reference).toUpperCase()} />;
}
