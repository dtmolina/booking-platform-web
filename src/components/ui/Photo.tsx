import type { CSSProperties } from 'react';

const LIGHT = new Set(['#d9d2c6', '#ece6dc', '#e5ded2']);

/** Labelled photo placeholder, as in the spec, until real photography is supplied. */
export function Photo({
  caption,
  tone = '#3A3631',
  ratio,
  className = '',
  style,
}: {
  caption: string;
  tone?: string;
  ratio?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const light = LIGHT.has(tone.toLowerCase());
  return (
    <div
      role="img"
      aria-label={`Photo: ${caption}`}
      className={`vb-photo ${light ? 'vb-photo--light' : ''} ${className}`}
      style={{ background: tone, aspectRatio: ratio, ...style }}
    >
      <span className="vb-photo__caption" aria-hidden="true">
        {caption}
      </span>
    </div>
  );
}
