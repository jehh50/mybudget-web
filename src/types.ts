export type TxType = 'INCOME' | 'EXPENSE';
export type Currency = 'VES' | 'USD' | 'EUR';
export type RateType = 'OFICIAL_USD' | 'OFICIAL_EUR' | 'PERSONALIZADA';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Category {
  id: string;
  name: string;
  kind: TxType;
}

export interface Transaction {
  id: string;
  type: TxType;
  date: string;
  amount: number;
  currency: Currency;
  rateType: RateType;
  rate: number;
  amountVes: number;
  refCurrency: Currency;
  amountRef: number;
  category: { id: string; name: string };
  description: string;
}

export interface Totals {
  ves: number;
  usd: number;
  eur: number;
  count: number;
}

export interface CategoryTotals extends Totals {
  categoryId: string;
  name: string;
}

export interface Summary {
  income: Totals;
  expense: Totals;
  balance: { ves: number; usd: number; eur: number };
  expensesByCategory: CategoryTotals[];
  incomeByCategory: CategoryTotals[];
}
