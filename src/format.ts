import type { Currency, RateType } from './types';

export const SYMBOL: Record<Currency, string> = { VES: 'Bs', USD: '$', EUR: '€' };

export const CURRENCY_LABEL: Record<Currency, string> = {
  VES: 'Bolívares (Bs)',
  USD: 'Dólares ($)',
  EUR: 'Euros (€)',
};

export const RATE_LABEL: Record<RateType, string> = {
  OFICIAL_USD: 'Oficial dólar',
  OFICIAL_EUR: 'Oficial euro',
  PERSONALIZADA: 'Personalizada',
};

/** Tipos de tasa válidos según la moneda en la que se escribe el monto. */
export const RATES_BY_CURRENCY: Record<Currency, RateType[]> = {
  VES: ['OFICIAL_USD', 'OFICIAL_EUR', 'PERSONALIZADA'],
  USD: ['OFICIAL_USD', 'PERSONALIZADA'],
  EUR: ['OFICIAL_EUR', 'PERSONALIZADA'],
};

/** Moneda contra la que se expresa la tasa (Bs por 1 unidad de esta moneda). */
export function refCurrencyOf(currency: Currency, rateType: RateType): Currency {
  if (currency !== 'VES') return currency;
  return rateType === 'OFICIAL_EUR' ? 'EUR' : 'USD';
}

const number2 = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const number4 = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

export function money(value: number, currency: Currency): string {
  const sign = value < 0 ? '−' : '';
  return `${sign}${SYMBOL[currency]} ${number2.format(Math.abs(value))}`;
}

export function rateText(value: number): string {
  return number4.format(value);
}

/** Acepta "1234,56", "1234.56" y "1.234,56". Devuelve NaN si no es un número. */
export function parseAmount(text: string): number {
  let clean = text.trim().replace(/\s/g, '');
  if (!clean) return NaN;
  if (clean.includes(',')) clean = clean.replace(/\./g, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISO(new Date());
}

function fromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Primer y último día del mes desplazado `offset` meses respecto a `base`. */
export function monthBounds(base: Date, offset = 0) {
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  return { from: toISO(first), to: toISO(last), first };
}

const dayFormat = new Intl.DateTimeFormat('es-VE', { weekday: 'long', day: 'numeric', month: 'long' });
const monthFormat = new Intl.DateTimeFormat('es-VE', { month: 'long', year: 'numeric' });
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function dayLabel(iso: string): string {
  if (iso === todayISO()) return `Hoy, ${dayFormat.format(fromISO(iso))}`;
  return capitalize(dayFormat.format(fromISO(iso)));
}

export function monthLabel(date: Date): string {
  return capitalize(monthFormat.format(date));
}
