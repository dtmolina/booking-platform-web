import Link from 'next/link';

/** Makes it plain that this build runs on sample data with no backend. */
export function DemoNote() {
  return (
    <p className="vb-demo-note">
      Demo site: sample data, saved only in this browser. Nothing is sent or charged.{' '}
      <Link href="/admin">Staff admin</Link>
    </p>
  );
}
