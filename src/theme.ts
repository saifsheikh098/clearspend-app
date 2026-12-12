// ClearSpend theme - green & cream
export const C = {
  bg: '#f4f3ee',
  card: '#ffffff',
  dark: '#1f4d3a',
  darker: '#173a2c',
  mid: '#3d7a57',
  light: '#a8c5a0',
  pale: '#e6eee1',
  ink: '#16211b',
  muted: '#7b867f',
  line: '#e7e8e2',
  red: '#d9534f',
  redBg: '#fdecea',
  amber: '#b7791f',
};

export const EXPENSE_CATS = ['Food', 'Shopping', 'Travel', 'Bills', 'Health', 'Entertainment', 'Other'];
export const INCOME_CATS = ['Salary', 'Business', 'Freelance', 'Other'];

// Faltu / non-essential kharche - inpe alert aayega
export const NON_ESSENTIAL = ['Shopping', 'Food', 'Entertainment', 'Other'];

export const CAT: Record<string, { icon: any; color: string }> = {
  Food: { icon: 'fast-food', color: '#1f4d3a' },
  Shopping: { icon: 'bag-handle', color: '#3d7a57' },
  Travel: { icon: 'car', color: '#6fa37f' },
  Bills: { icon: 'flash', color: '#a8c5a0' },
  Health: { icon: 'medkit', color: '#c4d6bd' },
  Entertainment: { icon: 'film', color: '#8fb996' },
  Other: { icon: 'ellipsis-horizontal', color: '#d6dfd0' },
  Salary: { icon: 'briefcase', color: '#1f4d3a' },
  Business: { icon: 'storefront', color: '#3d7a57' },
  Freelance: { icon: 'laptop', color: '#6fa37f' },
};

export const catMeta = (c: string) => CAT[c] || CAT.Other;

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
