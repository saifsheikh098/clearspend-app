import { Transaction } from './supabase';
import { NON_ESSENTIAL, inr } from '../theme';

export const monthKey = (d: string | Date) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function prevMonthKey(key: string) {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 2, 1));
}

export function inMonth(txs: Transaction[], key: string, type: 'income' | 'expense') {
  return txs.filter(t => t.type === type && t.date && monthKey(t.date) === key);
}

export const sum = (txs: Transaction[]) => txs.reduce((s, t) => s + (Number(t.amount) || 0), 0);

export function byCategory(txs: Transaction[]) {
  const map: Record<string, number> = {};
  txs.forEach(t => { map[t.category] = (map[t.category] || 0) + (Number(t.amount) || 0); });
  const total = sum(txs);
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount, pct: total ? amount / total : 0 }))
    .sort((a, b) => b.amount - a.amount);
}

// Last N months ka total (trend chart ke liye)
export function trend(txs: Transaction[], type: 'income' | 'expense', n = 6) {
  const now = new Date();
  const out: { label: string; key: string; amount: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    out.push({ label: MONTHS[d.getMonth()], key, amount: sum(inMonth(txs, key, type)) });
  }
  return out;
}

export type SpendAlert = { category: string; amount: number; msg: string; level: 'high' | 'warn' };

const MIN_ALERT = 500; // ₹500 se kam pe alert nahi

// Zyada / faltu kharche ke alerts (is mahine)
export function getAlerts(txs: Transaction[], key = monthKey(new Date())): SpendAlert[] {
  const cur = inMonth(txs, key, 'expense');
  const prev = inMonth(txs, prevMonthKey(key), 'expense');
  const total = sum(cur);
  const prevBy: Record<string, number> = {};
  byCategory(prev).forEach(c => (prevBy[c.category] = c.amount));
  const alerts: SpendAlert[] = [];

  byCategory(cur).forEach(({ category, amount, pct }) => {
    if (!NON_ESSENTIAL.includes(category) || amount < MIN_ALERT) return;
    const before = prevBy[category] || 0;
    if (before > 0 && amount > before * 1.5 && amount - before >= MIN_ALERT) {
      const up = Math.round(((amount - before) / before) * 100);
      alerts.push({ category, amount, level: 'high', msg: `${category} pe pichhle mahine se ${up}% zyada kharcha (${inr(amount)}). Kya ye zaroori tha?` });
    } else if (pct >= 0.3 && total >= 1000) {
      alerts.push({ category, amount, level: pct >= 0.45 ? 'high' : 'warn', msg: `Is mahine ka ${Math.round(pct * 100)}% kharcha sirf ${category} pe (${inr(amount)}). Ise kam karke paise bachao.` });
    }
  });
  return alerts.sort((a, b) => b.amount - a.amount);
}
