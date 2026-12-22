import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/helpers";
import { addMonth, dayKey } from "./calc";
import type { Snapshot, Tab } from "./types";

/** As tabelas da gestão não estão no Database tipado; as linhas seguem ./types. */
export const db = () => createAdminClient() as unknown as SupabaseClient;

/** Quem está usando: admin vê tudo, barbeiro só o que é dele. */
export async function getStaff() {
  const user = await requireRole(["admin", "barber"], "/gestao");
  const { data, error } = await db().from("barbers").select("id").eq("profile_id", user.id).maybeSingle();
  if (error) throw new Error(error.message);
  return {
    id: user.id,
    name: user.profile?.full_name ?? "Equipe",
    isAdmin: user.profile?.role === "admin",
    barberId: (data?.id as string | undefined) ?? null,
  };
}

type Page = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
/** O PostgREST devolve no máximo 1000 linhas por chamada: busca em páginas. */
async function all<T>(q: (from: number, to: number) => Page): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await q(i, i + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as T[]));
    if ((data?.length ?? 0) < 1000) return out;
  }
}

export async function loadSnapshot(monthParam?: string): Promise<Snapshot> {
  const me = await getStaff();
  const today = dayKey(new Date());
  const current = today.slice(0, 7);
  const month = monthParam && /^20\d\d-(0[1-9]|1[0-2])$/.test(monthParam) && monthParam <= current ? monthParam : current;
  const at = (d: string) => `${d}T00:00:00-03:00`;
  const tomorrow = dayKey(new Date(Date.parse(at(today)) + 36 * 36e5));
  const c = db();
  const own = me.isAdmin ? null : (me.barberId ?? "00000000-0000-0000-0000-000000000000");

  const TAB = "*, items:tab_items(*), payments:tab_payments(method, amount_cents)";
  const paidOf = (m: string) =>
    all<Tab>((a, b) => {
      let q = c.from("tabs").select(TAB).eq("status", "paid")
        .gte("closed_at", at(`${m}-01`)).lt("closed_at", at(`${addMonth(m, 1)}-01`));
      if (own) q = q.eq("barber_id", own);
      return q.order("closed_at", { ascending: false }).order("id").range(a, b);
    });

  const [barbers, pcts, balances, services, products, customers, open, now, past, appts, session, sessions, expenses, payouts] =
    await Promise.all([
      all<{ id: string; name: string; photo_url: string | null; active: boolean }>((a, b) =>
        c.from("barbers").select("id, name, photo_url, active").order("sort_order").order("id").range(a, b)),
      all<{ barber_id: string; service_pct: number; product_pct: number }>((a, b) =>
        c.from("barber_commissions").select("*").order("barber_id").range(a, b)),
      all<{ barber_id: string; commission_cents: number; tips_cents: number; paid_cents: number }>((a, b) =>
        c.from("barber_balances").select("*").order("barber_id").range(a, b)),
      all<Snapshot["services"][number]>((a, b) =>
        c.from("services").select("id, name, category, duration_minutes, price_cents, active").order("sort_order").order("id").range(a, b)),
      all<Snapshot["products"][number]>((a, b) => c.from("products").select("*").order("name").order("id").range(a, b)),
      all<Snapshot["customers"][number]>((a, b) => c.from("customer_stats").select("*").order("name").order("id").range(a, b)),
      all<Tab>((a, b) => {
        let q = c.from("tabs").select(TAB).eq("status", "open");
        if (own) q = q.eq("barber_id", own);
        return q.order("opened_at").order("id").range(a, b);
      }),
      paidOf(current),
      month === current ? Promise.resolve([] as Tab[]) : paidOf(month),
      all<Omit<Snapshot["appointments"][number], "services"> & { appointment_services: { services: { name: string } | null }[] }>((a, b) => {
        let q = c.from("appointments")
          .select("id, starts_at, status, client_name, barber_id, total_cents, appointment_services(services(name))")
          .gte("starts_at", at(today)).lt("starts_at", at(tomorrow)).not("status", "in", "(cancelled,no_show)");
        if (own) q = q.eq("barber_id", own);
        return q.order("starts_at").order("id").range(a, b);
      }),
      c.from("cash_sessions").select("id, opened_at, opening_cents, moves:cash_moves(*)").is("closed_at", null).maybeSingle(),
      me.isAdmin
        ? all<Snapshot["sessions"][number]>((a, b) =>
            a > 0 ? Promise.resolve({ data: [], error: null })
              : c.from("cash_sessions").select("*").not("closed_at", "is", null).order("closed_at", { ascending: false }).range(a, Math.min(b, 29)))
        : Promise.resolve([]),
      me.isAdmin
        ? all<Snapshot["expenses"][number]>((a, b) =>
            c.from("expenses").select("*")
              .or(`paid_at.is.null,and(due_date.gte.${month}-01,due_date.lt.${addMonth(month, 1)}-01),and(due_date.gte.${current}-01,due_date.lt.${addMonth(current, 1)}-01)`)
              .order("due_date").order("id").range(a, b))
        : Promise.resolve([]),
      all<Snapshot["payouts"][number]>((a, b) => {
        let q = c.from("barber_payouts").select("*").gte("paid_on", `${month}-01`).lt("paid_on", `${addMonth(month, 1)}-01`);
        if (own) q = q.eq("barber_id", own);
        return q.order("paid_on", { ascending: false }).order("id").range(a, b);
      }),
    ]);

  if (session.error) throw new Error(session.error.message);
  let openSession: Snapshot["session"] = null;
  if (session.data) {
    const { data: expected, error } = await c.rpc("gestao_cash_expected", { p_session: session.data.id });
    if (error) throw new Error(error.message);
    openSession = me.isAdmin
      ? { ...session.data, expected_cents: expected as number }
      : { id: session.data.id, opened_at: session.data.opened_at, opening_cents: 0, expected_cents: 0, moves: [] };
  }

  // Custo e comissão de colega não saem do servidor para quem não é admin.
  const hide = (t: Tab): Tab => (me.isAdmin ? t : {
    ...t,
    items: t.items.map((i) => ({ ...i, cost_cents: 0, commission_cents: i.barber_id === own ? i.commission_cents : 0 })),
  });

  return {
    today,
    month,
    user: { name: me.name, isAdmin: me.isAdmin, barberId: me.barberId },
    barbers: barbers.map((b) => {
      const visible = me.isAdmin || b.id === own;
      const p = visible ? pcts.find((x) => x.barber_id === b.id) : undefined;
      const s = visible ? balances.find((x) => x.barber_id === b.id) : undefined;
      return {
        ...b,
        service_pct: p ? Number(p.service_pct) : null,
        product_pct: p ? Number(p.product_pct) : null,
        commission_cents: s?.commission_cents ?? 0,
        tips_cents: s?.tips_cents ?? 0,
        paid_cents: s?.paid_cents ?? 0,
      };
    }),
    services,
    products: me.isAdmin ? products : products.map((p) => ({ ...p, cost_cents: 0 })),
    customers,
    tabs: [...open, ...now, ...past].map(hide),
    appointments: appts.map(({ appointment_services, ...a }) => ({
      ...a,
      services: appointment_services.map((x) => x.services?.name ?? "").filter(Boolean),
    })),
    session: openSession,
    sessions,
    expenses,
    payouts,
  };
}
