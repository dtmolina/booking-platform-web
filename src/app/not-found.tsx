import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="container" style={{ paddingBlock: 'var(--vb-space-24)' }}>
      <h1 style={{ fontSize: 'var(--vb-text-title2)', letterSpacing: 'var(--vb-track-title2)' }}>
        We couldn&apos;t find that page
      </h1>
      <p style={{ marginTop: 'var(--vb-space-4)' }}>
        <Link href="/">Back to home</Link>
      </p>
    </main>
  );
}
