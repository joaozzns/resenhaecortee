"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, getStaff } from "@/gestao/server";
import type { Result } from "@/gestao/types";

/**
 * Toda action valida a entrada, confere o papel e só então grava. As regras
 * de dinheiro e estoque ficam nas funções gestao_* do banco.
 */
type Staff = Awaited<ReturnType<typeof getStaff>>;
type DbResult = PromiseLike<{ data?: unknown; error: { message: string; code?: string } | null }>;

async function run<S extends z.ZodType>(
  schema: S,
  input: unknown,
  opts: { admin?: boolean },
  fn: (d: z.output<S>, me: Staff) => DbResult | Promise<string>
): Promise<Result> {
  const me = await getStaff();
  if (opts.admin && !me.isAdmin) return { ok: false, error: "Só o administrador pode fazer isso." };
  const p = schema.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Dados inválidos." };
  const r = await fn(p.data, me);
  if (typeof r === "string") return { ok: false, error: r };
  if (r.error) {
    // P0001 = raise exception das nossas funções (mensagem já em português).
    if (r.error.code === "P0001") return { ok: false, error: r.error.message };
    if (r.error.code === "23505") return { ok: false, error: "Já existe um registro igual." };
    console.error("[gestao]", r.error);
    return { ok: false, error: "Não foi possível salvar. Tente de novo." };
  }
  revalidatePath("/gestao");
  return { ok: true, id: typeof r.data === "string" ? r.data : undefined };
}

const id = z.string().uuid("Seleção inválida.");
const money = z.number().int().min(0, "Valor inválido.").max(100_000_000, "Valor alto demais.");
const positive = money.min(1, "Informe um valor maior que zero.");
const text = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`);
const required = (label: string, max = 120) => text(max).min(2, `Preencha ${label}.`);
const method = z.enum(["pix", "cash", "debit", "credit"]);
const NOT_YOURS = "Esta comanda é de outro barbeiro.";

/** Barbeiro só mexe nas próprias comandas. */
async function canUseTab(me: Staff, tabId: string) {
  if (me.isAdmin) return true;
  const { data } = await db().from("tabs").select("barber_id").eq("id", tabId).maybeSingle();
  return !!me.barberId && data?.barber_id === me.barberId;
}

export async function openTab(input: unknown) {
  return run(
    z.object({ barberId: id, customerId: id.optional(), name: text(120).optional(), appointmentId: id.optional() }),
    input, {},
    async (d, me) => {
      if (!me.isAdmin) {
        if (!me.barberId || d.barberId !== me.barberId) return "Abra comandas só no seu nome.";
        if (d.appointmentId) {
          const { data } = await db().from("appointments").select("barber_id").eq("id", d.appointmentId).maybeSingle();
          if (data?.barber_id !== me.barberId) return "Este agendamento é de outro barbeiro.";
        }
      }
      return db().rpc("gestao_open_tab", {
        p_barber: d.barberId, p_customer: d.customerId ?? null, p_name: d.name ?? null, p_appointment: d.appointmentId ?? null,
      }) as never;
    });
}

export async function addItem(input: unknown) {
  return run(z.object({ tabId: id, kind: z.enum(["service", "product"]), refId: id, barberId: id }), input, {}, async (d, me) => {
    if (!(await canUseTab(me, d.tabId))) return NOT_YOURS;
    if (!me.isAdmin && d.barberId !== me.barberId) return "Lance itens só no seu nome.";
    return db().rpc("gestao_add_item", { p_tab: d.tabId, p_kind: d.kind, p_ref: d.refId, p_qty: 1, p_barber: d.barberId }) as never;
  });
}

export async function removeItem(input: unknown) {
  return run(z.object({ itemId: id }), input, {}, async (d, me) => {
    const { data } = await db().from("tab_items").select("tab_id").eq("id", d.itemId).maybeSingle();
    if (!data || !(await canUseTab(me, data.tab_id))) return NOT_YOURS;
    return db().rpc("gestao_remove_item", { p_item: d.itemId }) as never;
  });
}

export async function closeTab(input: unknown) {
  return run(
    z.object({
      tabId: id, discountCents: money, tipCents: money,
      payments: z.array(z.object({ method, amount: positive })).max(4),
    }),
    input, {},
    async (d, me) => {
      if (!(await canUseTab(me, d.tabId))) return NOT_YOURS;
      return db().rpc("gestao_close_tab", {
        p_tab: d.tabId, p_discount: d.discountCents, p_tip: d.tipCents, p_payments: d.payments,
      }) as never;
    });
}

export async function cancelTab(input: unknown) {
  return run(z.object({ tabId: id }), input, {}, async (d, me) => {
    if (!me.isAdmin) {
      if (!(await canUseTab(me, d.tabId))) return NOT_YOURS;
      const { data } = await db().from("tabs").select("status").eq("id", d.tabId).maybeSingle();
      if (data?.status !== "open") return "Só o administrador pode estornar.";
    }
    return db().rpc("gestao_cancel_tab", { p_tab: d.tabId }) as never;
  });
}

export async function openCash(input: unknown) {
  return run(z.object({ openingCents: money }), input, {}, async (d, me) => {
    const { error } = await db().from("cash_sessions").insert({ opening_cents: d.openingCents, opened_by: me.id });
    if (error?.code === "23505") return "O caixa já está aberto.";
    return { error } as never;
  });
}

export async function closeCash(input: unknown) {
  return run(z.object({ countedCents: money, notes: text(300) }), input, { admin: true }, (d) =>
    db().rpc("gestao_close_cash", { p_counted: d.countedCents, p_notes: d.notes }));
}

export async function cashMove(input: unknown) {
  return run(z.object({ kind: z.enum(["in", "out"]), amountCents: positive, reason: required("o motivo") }), input, { admin: true }, (d) =>
    db().rpc("gestao_cash_move", { p_kind: d.kind, p_amount: d.amountCents, p_reason: d.reason }));
}

export async function saveExpense(input: unknown) {
  return run(
    z.object({
      id: id.optional(), description: required("a descrição"), category: required("a categoria", 40),
      amountCents: positive, dueDate: z.iso.date("Informe o vencimento."), monthly: z.boolean(),
    }),
    input, { admin: true },
    (d) => {
      const row = { description: d.description, category: d.category, amount_cents: d.amountCents, due_date: d.dueDate, monthly: d.monthly };
      return d.id
        ? db().from("expenses").update(row).eq("id", d.id).is("paid_at", null)
        : db().from("expenses").insert(row);
    });
}

export async function payExpense(input: unknown) {
  return run(z.object({ id, method }), input, { admin: true }, (d) =>
    db().rpc("gestao_pay_expense", { p_expense: d.id, p_method: d.method }));
}

export async function deleteExpense(input: unknown) {
  return run(z.object({ id }), input, { admin: true }, (d) =>
    db().from("expenses").delete().eq("id", d.id).is("paid_at", null));
}

export async function payout(input: unknown) {
  return run(
    z.object({ barberId: id, kind: z.enum(["advance", "payment"]), amountCents: positive, note: text(200), fromCash: z.boolean() }),
    input, { admin: true },
    (d) => db().rpc("gestao_payout", { p_barber: d.barberId, p_kind: d.kind, p_amount: d.amountCents, p_note: d.note, p_cash: d.fromCash }));
}

export async function saveCustomer(input: unknown) {
  return run(
    z.object({
      id: id.optional(), name: required("o nome"), phone: text(20),
      birthdate: z.iso.date("Data inválida.").or(z.literal("")), notes: text(1000),
    }),
    input, {},
    async (d) => {
      const row = { name: d.name, phone: d.phone || null, birthdate: d.birthdate || null, notes: d.notes || null };
      if (d.id) return db().from("customers").update(row).eq("id", d.id) as never;
      const { data, error } = await db().from("customers").insert(row).select("id").single();
      return { data: data?.id, error } as never;
    });
}

export async function saveProduct(input: unknown) {
  return run(
    z.object({
      id: id.optional(), name: required("o nome"), priceCents: money, costCents: money,
      minStock: z.number().int().min(0).max(9999), active: z.boolean(),
    }),
    input, { admin: true },
    (d) => {
      const row = { name: d.name, price_cents: d.priceCents, cost_cents: d.costCents, min_stock: d.minStock, active: d.active };
      return d.id ? db().from("products").update(row).eq("id", d.id) : db().from("products").insert(row);
    });
}

export async function stockMove(input: unknown) {
  return run(
    z.object({ productId: id, qty: z.number().int().min(-9999).max(9999).refine((n) => n !== 0, "Informe a quantidade."), reason: required("o motivo") }),
    input, { admin: true },
    (d) => db().rpc("gestao_stock_move", { p_product: d.productId, p_qty: d.qty, p_reason: d.reason }));
}

export async function saveService(input: unknown) {
  return run(
    z.object({
      id: id.optional(), name: required("o nome", 80), category: z.enum(["cabelo", "barba", "combo", "tratamento"]),
      durationMinutes: z.number().int().min(15, "Duração mínima de 15 minutos.").max(480).multipleOf(15, "Use múltiplos de 15 minutos."),
      priceCents: money, active: z.boolean(),
    }),
    input, { admin: true },
    async (d) => {
      const row = { name: d.name, category: d.category, duration_minutes: d.durationMinutes, price_cents: d.priceCents, active: d.active };
      const r = d.id ? await db().from("services").update(row).eq("id", d.id) : await db().from("services").insert(row);
      if (!r.error) revalidatePath("/", "layout"); // o catálogo do site usa a mesma tabela
      return { error: r.error } as never;
    });
}

export async function saveCommission(input: unknown) {
  const pct = z.number().min(0, "Use de 0 a 100%.").max(100, "Use de 0 a 100%.");
  return run(z.object({ barberId: id, servicePct: pct, productPct: pct }), input, { admin: true }, (d) =>
    db().from("barber_commissions").upsert({ barber_id: d.barberId, service_pct: d.servicePct, product_pct: d.productPct }));
}
