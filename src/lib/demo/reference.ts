/** EV- plus six characters, without look-alikes (no I, O, 0 or 1). */
export const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const REFERENCE_PATTERN = /^EV-[A-HJ-NP-Z2-9]{6}$/;

export function newReference(taken: Set<string>): string {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    const ref = `EV-${Array.from(bytes, (b) => REFERENCE_ALPHABET[b % REFERENCE_ALPHABET.length]).join('')}`;
    if (!taken.has(ref)) return ref;
  }
}

export function normaliseReference(value: string): string {
  const v = value.trim().toUpperCase().replace(/\s+/g, '');
  return v.startsWith('EV-') ? v : v.startsWith('EV') ? `EV-${v.slice(2)}` : `EV-${v}`;
}
