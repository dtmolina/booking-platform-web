const STEPS = ['Space', 'Date & session', 'Your details', 'Confirmation'];

/** Booking progress; `current` is 1-based. */
export function ProgressSteps({ current }: { current: number }) {
  return (
    <ol className="vb-steps" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'is-done' : n === current ? 'is-current' : '';
        return (
          <li key={label} className={state} aria-current={n === current ? 'step' : undefined}>
            <span className="vb-steps__n" aria-hidden="true">
              {n < current ? '✓' : n}
            </span>
            <span className="vb-steps__label">
              {label}
              {n < current && <span className="visually-hidden"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
