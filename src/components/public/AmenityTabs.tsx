'use client';

import { useRef, useState } from 'react';
import { AMENITIES } from '@/lib/demo/catalogue';
import styles from './AmenityTabs.module.css';

export function AmenityTabs() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (to: number) => {
    const i = (to + AMENITIES.length) % AMENITIES.length;
    setActive(i);
    refs.current[i]?.focus();
  };
  return (
    <div>
      <div className={styles.tabs} role="tablist" aria-label="Amenities">
        {AMENITIES.map((a, i) => (
          <button
            key={a.tab}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`am-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`am-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(i + 1);
              if (e.key === 'ArrowLeft') move(i - 1);
            }}
          >
            {a.tab} ({a.items.length})
          </button>
        ))}
      </div>
      {AMENITIES.map((a, i) => (
        <div
          key={a.tab}
          role="tabpanel"
          id={`am-panel-${i}`}
          aria-labelledby={`am-tab-${i}`}
          hidden={i !== active}
          className={styles.panel}
        >
          <ul className="vb-checklist">
            {a.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
