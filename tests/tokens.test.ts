import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, '../src/styles/tokens.css'), 'utf8');
const token = (name: string) => new RegExp(`${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();

// Guards the spec's values against accidental edits.
describe('design tokens', () => {
  it.each([
    ['--vb-ivory', '#F6F3EE'],
    ['--vb-ink', '#1F1D1A'],
    ['--vb-brass', '#876637'],
    ['--vb-hairline', '#DDD6CA'],
    ['--vb-status-confirmed', '#3E6B48'],
    ['--vb-status-cancelled-bg', '#F4E3DF'],
    ['--vb-radius', '0'],
    ['--vb-control-h', '44px'],
    ['--vb-container', '1280px'],
  ])('%s is %s', (name, value) => {
    expect(token(name)?.toLowerCase()).toBe(value.toLowerCase());
  });
});
