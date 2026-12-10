import { formatMoney } from '@/lib/demo/money';
import type { Quote } from '@/lib/demo/pricing';

export function QuoteRows({ q, showDeposit = false }: { q: Quote; showDeposit?: boolean }) {
  return (
    <dl className="vb-rows">
      {q.lines.map((l) => (
        <div key={l.label}>
          <dt>{l.label}</dt>
          <dd>{formatMoney(l.cents)}</dd>
        </div>
      ))}
      <div>
        <dt>Tax (10%)</dt>
        <dd>{formatMoney(q.taxCents)}</dd>
      </div>
      <div className="vb-rows__total">
        <dt>Estimated total</dt>
        <dd>{formatMoney(q.totalCents)}</dd>
      </div>
      {showDeposit && (
        <div>
          <dt>Deposit after confirmation</dt>
          <dd>{formatMoney(q.depositCents)}</dd>
        </div>
      )}
    </dl>
  );
}
