"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { brl, diffDays, dm, group, METHODS, monthLabel, summary } from "../calc";
import { ActionForm, Bars, Card, Confirm, Empty, Field, Methods, Modal, MoneyInput, useGestao } from "../ui";
import type { Expense, PayMethod } from "../types";
import { MonthPicker } from "./MonthPicker";

const CATEGORIES = ["Aluguel", "Água, luz e internet", "Produtos", "Equipamentos", "Marketing", "Impostos", "Outros"];

export function Financeiro() {
  const { s } = useGestao();
  const [edit, setEdit] = useState<Expense | "new" | null>(null);
  const [pay, setPay] = useState<Expense | null>(null);
  const m = summary(s, s.month);
  const current = s.month === s.today.slice(0, 7);
  const list = s.expenses.filter((e) => e.due_date.startsWith(s.month) || (current && !e.paid_at));
  const cats = group(s.expenses.filter((e) => e.due_date.startsWith(s.month)), (e) => e.category, (e) => e.amount_cents);

  return (
    <>
      <header className="page-head"><h1>Financeiro</h1><div className="bar"><MonthPicker />
        <button type="button" className="btn primary" onClick={() => setEdit("new")}><Plus size={17} aria-hidden /> Nova conta</button></div></header>
      <div className="split">
        <section className="card hero">
          <h2>{m.profit < 0 ? "Prejuízo" : "Lucro"} de {monthLabel(s.month)}</h2>
          <strong className="big">{brl(m.profit)}</strong>
          <p>Conta tudo que vence no mês, pago ou não</p>
        </section>
        <Card title="Como chegamos nesse valor">
          <dl className="sum">
            <div><dt>Faturamento, sem gorjetas</dt><dd>{brl(m.income)}</dd></div>
            <div><dt>Comissões</dt><dd>-{brl(m.commission)}</dd></div>
            <div><dt>Custo dos produtos vendidos</dt><dd>-{brl(m.cost)}</dd></div>
            <div><dt>Despesas</dt><dd>-{brl(m.expenses)}</dd></div>
            <div className="total"><dt>Resultado</dt><dd className={m.profit < 0 ? "neg" : ""}>{brl(m.profit)}</dd></div>
          </dl>
        </Card>
      </div>
      <div className="split wide-left">
        <Card title="Contas">
          {list.length === 0 ? <Empty>Nenhuma conta lançada.</Empty> : (
            <ul className="list">
              {list.map((e) => {
                const late = !e.paid_at && diffDays(e.due_date, s.today) < 0;
                return (
                  <li key={e.id} className="row">
                    <span><strong>{e.description}</strong><small className={late ? "neg" : ""}>
                      {e.paid_at ? `Paga em ${dm(e.paid_at)}${e.method ? `, ${METHODS[e.method].toLowerCase()}` : ""}` : `${late ? "Venceu" : "Vence"} em ${dm(e.due_date)}`}{e.monthly ? ", mensal" : ""}</small></span>
                    <strong>{brl(e.amount_cents)}</strong>
                    {!e.paid_at && <>
                      <button type="button" className="icon-btn" aria-label={`Editar ${e.description}`} onClick={() => setEdit(e)}><Pencil size={16} /></button>
                      <button type="button" className="btn small" onClick={() => setPay(e)}>Pagar</button>
                    </>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card title="Despesas por categoria">{cats.length === 0 ? <Empty>Sem despesas no mês.</Empty> : <Bars rows={cats} />}</Card>
      </div>
      {edit && <ExpenseForm e={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
      {pay && <PayForm e={pay} onClose={() => setPay(null)} />}
    </>
  );
}

function ExpenseForm({ e, onClose }: { e: Expense | null; onClose: () => void }) {
  const { s, api } = useGestao();
  const [remove, setRemove] = useState(false);
  const [f, setF] = useState({ description: e?.description ?? "", category: e?.category ?? "Outros", amountCents: e?.amount_cents ?? 0, dueDate: e?.due_date ?? s.today, monthly: e?.monthly ?? false });
  if (e && remove) return <Confirm title="Excluir conta" text={`Excluir "${e.description}" de ${brl(e.amount_cents)}?`} submit="Excluir" ok="Conta excluída." danger action={() => api.deleteExpense({ id: e.id })} onClose={onClose} />;
  return (
    <Modal title={e ? "Editar conta" : "Nova conta"} onClose={onClose}>
      <ActionForm action={() => api.saveExpense({ id: e?.id, ...f })} ok="Conta salva." onDone={onClose} submit="Salvar"
        extra={e && <button type="button" className="btn danger-text" onClick={() => setRemove(true)}>Excluir</button>}>
        <Field label="Descrição"><input value={f.description} onChange={(x) => setF({ ...f, description: x.target.value })} required maxLength={120} /></Field>
        <div className="two">
          <Field label="Valor"><MoneyInput value={f.amountCents} onChange={(v) => setF({ ...f, amountCents: v })} /></Field>
          <Field label="Vencimento"><input type="date" value={f.dueDate} onChange={(x) => setF({ ...f, dueDate: x.target.value })} required /></Field>
        </div>
        <Field label="Categoria"><select value={f.category} onChange={(x) => setF({ ...f, category: x.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <label className="check"><input type="checkbox" checked={f.monthly} onChange={(x) => setF({ ...f, monthly: x.target.checked })} /> Repete todo mês (ao pagar, já lança a próxima)</label>
      </ActionForm>
    </Modal>
  );
}

function PayForm({ e, onClose }: { e: Expense; onClose: () => void }) {
  const { api } = useGestao();
  const [method, setMethod] = useState<PayMethod>("pix");
  return (
    <Modal title={`Pagar ${e.description}`} onClose={onClose}>
      <ActionForm action={() => api.payExpense({ id: e.id, method })} ok="Conta paga." onDone={onClose} submit={`Marcar ${brl(e.amount_cents)} como pago`}>
        <div className="field"><span>Como foi pago</span><Methods value={method} onChange={setMethod} /></div>
        {method === "cash" && <p className="muted">O valor sai do caixa aberto.</p>}
      </ActionForm>
    </Modal>
  );
}
