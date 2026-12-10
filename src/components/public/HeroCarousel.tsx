'use client';

import { useState } from 'react';
import { HERO_SLIDES } from '@/lib/demo/catalogue';
import styles from './HeroCarousel.module.css';

const TONES = ['#3A3631', '#4A453E', '#6B645A', '#3A3631', '#4A453E', '#6B645A'];

/** Hero photo carousel; no auto-advance, arrow keys move between slides. */
export function HeroCarousel() {
  const [i, setI] = useState(0);
  const n = HERO_SLIDES.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <section
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="Photos of the estate"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      {HERO_SLIDES.map((caption, idx) => (
        <div
          key={caption}
          className={styles.slide}
          style={{ background: TONES[idx], opacity: idx === i ? 1 : 0 }}
          role="group"
          aria-roledescription="slide"
          aria-label={`${idx + 1} of ${n}: ${caption}`}
          aria-hidden={idx !== i}
        />
      ))}
      <div className={`container ${styles.controls}`}>
        <p className={styles.caption} aria-live="polite">
          Photo {i + 1}: {HERO_SLIDES[i]}
        </p>
        <div className={styles.nav}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo">
            ‹
          </button>
          <span className="tabular">
            {i + 1} / {n}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Next photo">
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
