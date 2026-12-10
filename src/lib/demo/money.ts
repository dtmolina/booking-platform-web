const whole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const exact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

/** $4,800 */
export const formatDollars = (cents: number) => whole.format(Math.round(cents / 100));
/** $4,800.00 */
export const formatMoney = (cents: number) => exact.format(cents / 100);
