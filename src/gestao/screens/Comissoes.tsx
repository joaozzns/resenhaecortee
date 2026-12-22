"use client";

import { useState } from "react";
import { balance, brl, dm, itemNet, paidIn } from "../calc";
import { ActionForm, Avatar, Card, Empty, Field, Modal, MoneyInput, useGestao } from "../ui";
import type { Barber } from "../types";
import { MonthPicker } from "./MonthPicker";

export function Comissoes() {
  const { s } = useGestao();
  const [pay, setPay] = useState<{ b: Barber; kind: "advance" | "payment" } | null>(null);
  const tabs = paidIn(s, s.month);
  const list = s.barbers.filter((b) => (s.user.isAdmin ? b.active || balance(b) !== 0 : b.id === s.user.barberId));

  return (
    <>
      <header className="page-head"><h1>Comissões</h1><MonthPicker /></header>
      <div className="people">
        {list.map((b) => {
          const items = tabs.flatMap((t) => t.items.filter((i) => i.barber_id === b.id).map((i) => ({ t, i })));
          const sold = items.reduce((a, x) => a + itemNet(x.t, x.i), 0);
          const earned = items.reduce((a, x) => a + x.i.commission_cents, 0);
          const tips = tabs.filter((t) => t.barber_id === b.id).reduce((a, t) => a + t.tip_cents, 0);
          const out = s.payouts.filter((p) => p.barber_id === b.id).reduce((a, p) => a + p.amount_cents, 0);
          const due = balance(b);
          return (
            <Card key={b.id}>
              <div className="row"><Avatar name={b.name} url={b.photo_url} /><span><strong>{b.name}</strong>
                <small>{b.service_pct === null ? "Comissão não definida" : `${b.service_pct}% em serviços, ${b.product_pct}% em produtos`}</small></span></div>
              <div><p className="muted">{due < 0 ? "Adiantado além do que ganhou" : "Saldo a receber hoje"}</p><strong className={due < 0 ? "big neg" : "big"}>{brl(Math.abs(due))}</strong></div>
              <dl className="sum">
                <div><dt>Produziu no mês</dt><dd>{brl(sold)}</dd></div>
                <div><dt>Comissão no mês</dt><dd>{brl(earned)}</dd></div>
                <div><dt>Gorjetas no mês</dt><dd>{brl(tips)}</dd></div>
                <div><dt>Vales e pagamentos no mês</dt><dd>{out > 0 ? "-" : ""}{brl(out)}</dd></div>
              </dl>
              {s.user.isAdmin && <div className="bar"><button type="button" className="btn" onClick={() => setPay({ b, kind: "advance" })}>Dar vale</button>
                <button type="button" className="btn primary" disabled={due <= 0} onClick={() => setPay({ b, kind: "payment" })}>Pagar comissão</button></div>}
            </Card>
          );
        })}
        {list.length === 0 && <Card><Empty>Seu login ainda não está ligado a um barbeiro.</Empty></Card>}
      </div>
      <Card title="Vales e pagamentos do mês">
        {s.payouts.length === 0 ? <Empty>Nada lançado neste mês.</Empty> : (
          <ul className="list">
            {s.payouts.map((p) => (
              <li key={p.id} className="row"><time>{dm(p.paid_on)}</time>
                <span><strong>{p.kind === "advance" ? "Vale" : "Comissão"} de {s.barbers.find((b) => b.id === p.barber_id)?.name}</strong>{p.note && <small>{p.note}</small>}</span>
                <strong>{brl(p.amount_cents)}</strong></li>
            ))}
          </ul>
        )}
      </Card>
      {pay && <PayoutForm {...pay} onClose={() => setPay(null)} />}
    </>
  );
}

function PayoutForm({ b, kind, onClose }: { b: Barber; kind: "advance" | "payment"; onClose: () => void }) {
  const { s, api } = useGestao();
  const [value, setValue] = useState(kind === "payment" ? balance(b) : 0);
  const [note, setNote] = useState("");
  const [fromCash, setFromCash] = useState(false);
  return (
    <Modal title={kind === "advance" ? `Vale para ${b.name}` : `Pagar ${b.name}`} onClose={onClose}>
      <ActionForm action={() => api.payout({ barberId: b.id, kind, amountCents: value, note, fromCash })} ok={kind === "advance" ? "Vale registrado." : "Pagamento registrado."} onDone={onClose} submit={`Registrar ${brl(value)}`}>
        <Field label="Valor" hint={`Saldo atual: ${brl(balance(b))}`}><MoneyInput value={value} onChange={setValue} autoFocus /></Field>
        <Field label="Observação (opcional)"><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></Field>
        <label className="check"><input type="checkbox" checked={fromCash} disabled={!s.session} onChange={(e) => setFromCash(e.target.checked)} /> Saiu do dinheiro do caixa{s.session ? "" : " (caixa fechado)"}</label>
      </ActionForm>
    </Modal>
  );
}
