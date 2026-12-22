import type { Snapshot, Tab, TabItem } from "./types";

const TZ = "America/Sao_Paulo";
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** Dia em Brasília (AAAA-MM-DD) de um instante. */
export const dayKey = (iso: string | Date) => dayFmt.format(new Date(iso));
export const time = (iso: string) => timeFmt.format(new Date(iso));
export const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const monthLabel = (m: string) => `${MONTHS[+m.slice(5, 7) - 1]} de ${m.slice(0, 4)}`;
/** "2026-12-22" vira "22/12" */
export const dm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
export const addMonth = (m: string, n: number) => {
  const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};
export const diffDays = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
export const daysIn = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();

export const METHODS = { pix: "Pix", cash: "Dinheiro", debit: "Débito", credit: "Crédito" } as const;

export const subtotal = (t: Tab) => t.items.reduce((s, i) => s + i.qty * i.unit_cents, 0);
/** Receita da casa: sem a gorjeta, que é do barbeiro. */
export const revenue = (t: Tab) => t.total_cents - t.tip_cents;
/** Valor do item já com a parte dele no desconto. */
export const itemNet = (t: Tab, i: TabItem) =>
  t.subtotal_cents ? (i.qty * i.unit_cents * (t.subtotal_cents - t.discount_cents)) / t.subtotal_cents : 0;

export const paidIn = (s: Snapshot, prefix: string) =>
  s.tabs.filter((t) => t.status === "paid" && t.closed_at && dayKey(t.closed_at).startsWith(prefix));

export function summary(s: Snapshot, prefix: string) {
  const tabs = paidIn(s, prefix);
  const items = tabs.flatMap((t) => t.items);
  const income = tabs.reduce((a, t) => a + revenue(t), 0);
  const commission = items.reduce((a, i) => a + i.commission_cents, 0);
  const cost = items.reduce((a, i) => a + i.cost_cents * i.qty, 0);
  const expenses = s.expenses.filter((e) => e.due_date.startsWith(prefix)).reduce((a, e) => a + e.amount_cents, 0);
  return {
    tabs,
    count: tabs.length,
    income,
    ticket: tabs.length ? Math.round(income / tabs.length) : 0,
    commission,
    cost,
    expenses,
    profit: income - commission - cost - expenses,
  };
}

/** Soma por chave, do maior para o menor. */
export function group<T>(list: T[], key: (x: T) => string, val: (x: T) => number) {
  const m = new Map<string, { label: string; value: number; count: number }>();
  for (const x of list) {
    const k = key(x);
    const g = m.get(k) ?? { label: k, value: 0, count: 0 };
    g.value += val(x);
    g.count++;
    m.set(k, g);
  }
  return [...m.values()].sort((a, b) => b.value - a.value);
}

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const balance = (b: { commission_cents: number; tips_cents: number; paid_cents: number }) =>
  b.commission_cents + b.tips_cents - b.paid_cents;
