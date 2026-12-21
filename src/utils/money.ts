import type { Money } from '../types/trip';

export const formatMoney = (
  { amount, currency }: Pick<Money, 'amount' | 'currency'>,
  locale = 'ko-KR',
) =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(amount);
