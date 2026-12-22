"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { brl, dayKey, dm, METHODS, time } from "../calc";
import { ActionForm, Card, Empty, Field, Modal, MoneyInput, useGestao } from "../ui";
import type { PayMethod } from "../types";

export function Caixa() {
  const { s } = useGestao();
  const [dialog, setDialog] = useState<"open" | "in" | "out" | "close" | null>(null);
  const x = s.session;
  const since = x ? s.tabs.filter((t) => t.status === "paid" && t.closed_at! >= x.opened_at) : [];
  const by = (m: PayMethod) => since.flatMap((t) => t.payments).filter((p) => p.method === m).reduce((a, p) => a + p.amount_cents, 0);

  return (
    <>
      <header className="page-head"><h1>Caixa</h1>
        {x && s.user.isAdmin && (
          <div className="bar">
            <button type="button" className="btn" onClick={() => setDialog("in")}>Entrada</button>
            <button type="button" className="btn" onClick={() => setDialog("out")}>Sangria</button>
            <button type="button" className="btn primary" onClick={() => setDialog("close")}>Fechar caixa</button>
          </div>
        )}
      </header>

      {!x ? (
        <Card><div className="blank"><Wallet size={28} aria-hidden /><p>O caixa está fechado. Abra informando o troco que está na gaveta.</p>
          <button type="button" className="btn primary" onClick={() => setDialog("open")}>Abrir caixa</button></div></Card>
      ) : !s.user.isAdmin ? (
        <Card><p>Caixa aberto em {dm(dayKey(x.opened_at))} às {time(x.opened_at)}. Você já pode receber em dinheiro.</p></Card>
      ) : (
        <div className="split">
          <section className="card hero">
            <h2>Dinheiro na gaveta</h2>
            <strong className="big">{brl(x.expected_cents)}</strong>
            <p>Aberto em {dm(dayKey(x.opened_at))} às {time(x.opened_at)} com {brl(x.opening_cents)}</p>
          </section>
          <Card title="Recebido neste caixa">
            <dl className="stats">{(Object.keys(METHODS) as PayMethod[]).map((m) => <div key={m}><dt>{METHODS[m]}</dt><dd>{brl(by(m))}</dd></div>)}</dl>
          </Card>
        </div>
      )}

      {x && s.user.isAdmin && (
        <Card title="Entradas e saídas em dinheiro">
          {x.moves.length === 0 ? <Empty>Nenhuma movimentação além das comandas.</Empty> : (
            <ul className="list">
              {[...x.moves].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((m) => (
                <li key={m.id} className="row">
                  {m.kind === "in" ? <ArrowDownLeft size={18} aria-hidden /> : <ArrowUpRight size={18} aria-hidden />}
                  <span><strong>{m.reason}</strong><small>{dm(dayKey(m.created_at))} às {time(m.created_at)}</small></span>
                  <strong>{m.kind === "in" ? "+" : "-"}{brl(m.amount_cents)}</strong>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {s.user.isAdmin && (
        <Card title="Fechamentos anteriores">
          {s.sessions.length === 0 ? <Empty>Os fechamentos aparecem aqui.</Empty> : (
            <div className="scroll"><table>
              <thead><tr><th>Fechado em</th><th className="r">Esperado</th><th className="r">Contado</th><th className="r">Diferença</th><th>Observação</th></tr></thead>
              <tbody>{s.sessions.map((c) => {
                const d = c.counted_cents - c.expected_cents;
                return <tr key={c.id}><td>{dm(dayKey(c.closed_at))} {time(c.closed_at)}</td><td className="r">{brl(c.expected_cents)}</td><td className="r">{brl(c.counted_cents)}</td>
                  <td className={d < 0 ? "r neg" : "r"}>{d === 0 ? "Certo" : brl(d)}</td><td>{c.notes ?? ""}</td></tr>;
              })}</tbody>
            </table></div>
          )}
        </Card>
      )}
      {dialog && <CashDialog kind={dialog} expected={x?.expected_cents ?? 0} onClose={() => setDialog(null)} />}
    </>
  );
}

function CashDialog({ kind, expected, onClose }: { kind: "open" | "in" | "out" | "close"; expected: number; onClose: () => void }) {
  const { api } = useGestao();
  const [value, setValue] = useState(0);
  const [text, setText] = useState("");
  const diff = value - expected;
  const c = {
    open: { title: "Abrir caixa", label: "Troco inicial na gaveta", ok: "Caixa aberto.", run: () => api.openCash({ openingCents: value }) },
    in: { title: "Entrada de dinheiro", label: "Valor", ok: "Entrada registrada.", run: () => api.cashMove({ kind: "in", amountCents: value, reason: text }) },
    out: { title: "Sangria", label: "Valor retirado", ok: "Saída registrada.", run: () => api.cashMove({ kind: "out", amountCents: value, reason: text }) },
    close: { title: "Fechar caixa", label: "Dinheiro contado na gaveta", ok: "Caixa fechado.", run: () => api.closeCash({ countedCents: value, notes: text }) },
  }[kind];
  return (
    <Modal title={c.title} onClose={onClose}>
      <ActionForm action={c.run} ok={c.ok} onDone={onClose} submit={kind === "open" ? "Abrir caixa" : kind === "close" ? "Fechar caixa" : "Registrar"}>
        {kind === "close" && <p>O sistema espera <strong>{brl(expected)}</strong> em dinheiro.</p>}
        <Field label={c.label} hint={kind === "close" ? (diff === 0 ? "Bateu certinho." : diff > 0 ? `Sobrando ${brl(diff)}` : `Faltando ${brl(-diff)}`) : undefined}><MoneyInput value={value} onChange={setValue} autoFocus /></Field>
        {(kind === "in" || kind === "out") && <Field label="Motivo"><input value={text} onChange={(e) => setText(e.target.value)} required minLength={2} maxLength={120} /></Field>}
        {kind === "close" && <Field label="Observação (opcional)"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} /></Field>}
      </ActionForm>
    </Modal>
  );
}
