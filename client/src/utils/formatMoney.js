export const CURRENCY_SYMBOL = '₦';

export function formatMoney(amount = 0) {
  const value = Number(amount);
  return `${CURRENCY_SYMBOL}${Number.isFinite(value) ? value.toLocaleString('en-NG') : '0'}`;
}
