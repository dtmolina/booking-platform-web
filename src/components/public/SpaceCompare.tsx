'use client';

import Link from 'next/link';
import { formatDollars } from '@/lib/demo/money';
import { fromPrice } from '@/lib/demo/pricing';
import { useDemo } from '@/lib/demo/store';

export function SpaceCompare() {
  const { spaces } = useDemo();
  return (
    <div className="vb-table-wrap">
      <table className="vb-table">
        <thead>
          <tr>
            <th scope="col">Space</th>
            <th scope="col">Type</th>
            <th scope="col">Guests</th>
            <th scope="col">Area</th>
            <th scope="col">Season</th>
            <th scope="col">From</th>
          </tr>
        </thead>
        <tbody>
          {spaces.map((s) => (
            <tr key={s.slug}>
              <th scope="row" style={{ textAlign: 'left', fontWeight: 500 }}>
                <Link href={`/spaces/${s.slug}`} className="vb-link">
                  {s.name}
                </Link>
              </th>
              <td>{s.kind}</td>
              <td className="num">Up to {s.maxCapacity}</td>
              <td className="num">{s.areaSqm.toLocaleString('en-US')} m²</td>
              <td>{s.season ? 'May to September' : 'All year'}</td>
              <td className="num">{formatDollars(fromPrice(s) * 100)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
