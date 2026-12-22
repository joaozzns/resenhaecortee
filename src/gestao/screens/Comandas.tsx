"use client";

import { useState } from "react";
import { Receipt } from "lucide-react";
import { brl, dayKey, dm, METHODS, paidIn, subtotal, time } from "../calc";
import { Card, Empty, useGestao } from "../ui";
import { MonthPicker } from "./MonthPicker";

export function Comandas() {
  const { s, openTab, newTab } = useGestao();
  const [barber, setBarber] = useState("");
  const name = (id: string) => s.barbers.find((b) => b.id === id)?.name ?? "";
  const mine = (t: { barber_id: string }) => !barber || t.barber_id === barber;
  const open = s.tabs.filter((t) => t.status === "open" && mine(t));
  const paid = paidIn(s, s.month).filter(mine);

  return (
    <>
      <header className="page-head">
        <h1>Comandas</h1>
        {s.user.isAdmin && (
          <select aria-label="Barbeiro" value={barber} onChange={(e) => setBarber(e.target.value)}>
            <option value="">Todos os barbeiros</option>
            {s.barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        )}
      </header>

      {open.length === 0 ? (
        <Card><div className="blank"><Receipt size={28} aria-hidden /><p>Nenhuma comanda aberta. Abra uma quando o cliente sentar na cadeira.</p>
          <button type="button" className="btn" onClick={newTab}>Nova comanda</button></div></Card>
      ) : (
        <div className="tickets">
          {open.map((t) => (
            <button type="button" key={t.id} className="card ticket" onClick={() => openTab(t.id)}>
              <span className="muted">Comanda {t.number}, desde {time(t.opened_at)}</span>
              <strong>{t.customer_name}</strong>
              <span className="muted">{t.items.map((i) => (i.qty > 1 ? `${i.qty}x ${i.name}` : i.name)).join(", ") || "Sem itens ainda"}</span>
              <span className="ticket-foot"><span>{name(t.barber_id)}</span><b>{brl(subtotal(t))}</b></span>
            </button>
          ))}
        </div>
      )}

      <Card title="Pagas no mês" action={<MonthPicker />}>
        {paid.length === 0 ? <Empty>Nenhuma comanda paga neste mês.</Empty> : (
          <div className="scroll"><table>
            <thead><tr><th>Nº</th><th>Cliente</th><th>Itens</th><th>Barbeiro</th><th>Pagamento</th><th>Quando</th><th className="r">Total</th></tr></thead>
            <tbody>
              {paid.map((t) => (
                <tr key={t.id}>
                  <td>{t.number}</td>
                  <td><button type="button" className="link" onClick={() => openTab(t.id)}>{t.customer_name}</button></td>
                  <td>{t.items.map((i) => i.name).join(", ")}</td>
                  <td>{name(t.barber_id)}</td>
                  <td>{t.payments.map((p) => METHODS[p.method]).join(" + ") || "Cortesia"}</td>
                  <td>{dm(dayKey(t.closed_at!))} {time(t.closed_at!)}</td>
                  <td className="r"><strong>{brl(t.total_cents)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Card>
    </>
  );
}
