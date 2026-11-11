import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { monthOf, todayKey } from '../utils/date';
import { storage, uid } from './storage';

export type Category = { id: string; name: string; budget: number; color: string };
export type Expense = {
  id: string;
  categoryId: string;
  amount: number;
  note: string;
  date: string; // yyyy-mm-dd
};
/** Income and budgets are stored per month so editing one month never touches another. */
export type MonthData = { income: number; categories: Category[] };

const DEFAULT_MONTH: MonthData = {
  income: 1800,
  categories: [
    { id: 'c1', name: 'Vivienda', budget: 700, color: '#3D8BFF' },
    { id: 'c2', name: 'Comida', budget: 350, color: '#19C39B' },
    { id: 'c3', name: 'Transporte', budget: 120, color: '#FFB020' },
    { id: 'c4', name: 'Ocio', budget: 150, color: '#FF6B9A' },
  ],
};

/**
 * Data for `ym`: the stored month if it exists, otherwise a copy of the closest
 * earlier month (or the closest later one, or the defaults). Does not write.
 */
export function resolveMonth(months: Record<string, MonthData>, ym: string): MonthData {
  if (months[ym]) return months[ym];
  const keys = Object.keys(months).sort();
  const source = [...keys].reverse().find((k) => k < ym) ?? keys.find((k) => k > ym);
  const base = source ? months[source] : DEFAULT_MONTH;
  return { income: base.income, categories: base.categories.map((c) => ({ ...c })) };
}

type FinanceState = {
  months: Record<string, MonthData>;
  expenses: Expense[];
  /** Persist a copy of the previous month the first time a month is opened. */
  ensureMonth: (ym: string) => void;
  setIncome: (ym: string, n: number) => void;
  addCategory: (ym: string, c: Omit<Category, 'id'>) => void;
  updateCategory: (ym: string, id: string, c: Omit<Category, 'id'>) => void;
  removeCategory: (ym: string, id: string) => void;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  removeExpense: (id: string) => void;
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => {
      // Edit one month; it is materialised (cloned) first if it was only virtual.
      const editMonth = (ym: string, fn: (m: MonthData) => MonthData) =>
        set((s) => ({ months: { ...s.months, [ym]: fn(resolveMonth(s.months, ym)) } }));

      return {
        months: {},
        expenses: [],
        ensureMonth: (ym) =>
          set((s) => (s.months[ym] ? s : { months: { ...s.months, [ym]: resolveMonth(s.months, ym) } })),
        setIncome: (ym, income) => editMonth(ym, (m) => ({ ...m, income })),
        addCategory: (ym, c) =>
          editMonth(ym, (m) => ({ ...m, categories: [...m.categories, { ...c, id: uid() }] })),
        updateCategory: (ym, id, c) =>
          editMonth(ym, (m) => ({
            ...m,
            categories: m.categories.map((x) => (x.id === id ? { ...c, id } : x)),
          })),
        removeCategory: (ym, id) => {
          editMonth(ym, (m) => ({ ...m, categories: m.categories.filter((c) => c.id !== id) }));
          // Only that month's expenses go with it; other months keep their history.
          set((s) => ({
            expenses: s.expenses.filter((e) => !(e.categoryId === id && e.date.startsWith(ym))),
          }));
        },
        addExpense: (e) => set((s) => ({ expenses: [{ ...e, id: uid() }, ...s.expenses] })),
        removeExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),
      };
    },
    {
      name: 'nodus-finance',
      storage,
      version: 1,
      // v0 had one global income + category list; copy it into every month that has data.
      migrate: (persisted, version) => {
        const old = persisted as {
          income?: number;
          categories?: Category[];
          expenses?: Expense[];
          months?: Record<string, MonthData>;
        };
        if (version < 1) {
          const template: MonthData = {
            income: old.income ?? DEFAULT_MONTH.income,
            categories: old.categories ?? DEFAULT_MONTH.categories,
          };
          const keys = new Set([monthOf(todayKey()), ...(old.expenses ?? []).map((e) => monthOf(e.date))]);
          const months: Record<string, MonthData> = {};
          keys.forEach((k) => {
            months[k] = { income: template.income, categories: template.categories.map((c) => ({ ...c })) };
          });
          return { months, expenses: old.expenses ?? [] } as never;
        }
        return old as never;
      },
    },
  ),
);
