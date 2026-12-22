"use client";

import { AlertTriangle, ArrowUpRight, ChevronRight } from "lucide-react";
import { brl, daysIn, diffDays, dm, group, itemNet, balance, paidIn, revenue, dayKey, summary, time } from "../calc";
import { Avatar, Card, Columns, Empty, useGestao, useRun } from "../ui";

const WEEK = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

export function Painel() {
  const { s, go, openTab, api } = useGestao();
  const { busy, run } = useRun();
  const month = s.today.slice(0, 7);
  const today = summary(s, s.today);
  const m = summary(s, month);
  const open = s.tabs.filter((t) => t.status === "open");
  const barber = (id: string) => s.barbers.find((b) => b.id === id)?.name.split(" ")[0] ?? "";
  const pending = s.appointments.filter((a) => a.status !== "completed" && !s.tabs.some((t) => t.appointment_id === a.id));
  const bills = s.expenses.filter((e) => !e.paid_at).slice(0, 5);
  const low = s.products.filter((p) => p.active && p.stock <= p.min_stock);
  const noPct = s.user.isAdmin ? s.barbers.filter((b) => b.active && b.service_pct === null) : [];
  const ranking = group(m.tabs.flatMap((t) => t.items.map((i) => ({ t, i }))), (x) => x.i.barber_id, (x) => itemNet(x.t, x.i));
  const mine = s.barbers.find((b) => b.id === s.user.barberId);

  const byDay = new Map<string, number>();
  for (const t of paidIn(s, month)) byDay.set(dayKey(t.closed_at!), (byDay.get(dayKey(t.closed_at!)) ?? 0) + revenue(t));
  const days = Array.from({ length: daysIn(month) }, (_, i) => {
    const d = `${month}-${String(i + 1).padStart(2, "0")}`;
    return { label: String(i + 1), value: byDay.get(d) ?? 0, tick: i === 0 || (i + 1) % 5 === 0, now: d === s.today };
  });

  return (
    <>
      <header className="hello">
        <div>
          <h1>Olá, {s.user.name.split(" ")[0]}</h1>
          <p>{WEEK[new Date(`${s.today}T12:00:00Z`).getUTCDay()]}, {dm(s.today)}</p>
        </div>
        <button type="button" className={s.session ? "pill good" : "pill warn"} onClick={() => go("caixa")}>
          {s.session ? `Caixa aberto às ${time(s.session.opened_at)}` : "Caixa fechado. Abrir"}
        </button>
      </header>

      {(noPct.length > 0 || low.length > 0) && (
        <div className="alerts">
          {noPct.length > 0 && (
            <button type="button" onClick={() => go("equipe")}><AlertTriangle size={17} aria-hidden /> Defina a comissão de {noPct.map((b) => b.name).join(" e ")} <ChevronRight size={16} aria-hidden /></button>
          )}
          {low.length > 0 && s.user.isAdmin && (
            <button type="button" onClick={() => go("estoque")}><AlertTriangle size={17} aria-hidden /> Estoque baixo: {low.map((p) => p.name).slice(0, 3).join(", ")} <ChevronRight size={16} aria-hidden /></button>
          )}
        </div>
      )}

      <div className="dash">
        <section className="card hero">
          <header><h2>{s.user.isAdmin ? "Faturamento de hoje" : "Meu faturamento de hoje"}</h2>
            <button type="button" className="icon-btn" aria-label="Ver comandas" onClick={() => go("comandas")}><ArrowUpRight size={18} /></button></header>
          <strong className="big">{brl(today.income)}</strong>
          <p>{today.count} {today.count === 1 ? "atendimento" : "atendimentos"}, ticket médio de {brl(today.ticket)}</p>
        </section>

        <Card title="Comandas abertas" className="open-tabs">
          <strong className="big">{open.length}</strong>
          {open.length === 0 ? <Empty>Nenhuma no momento.</Empty> : (
            <ul className="list tight">
              {open.slice(0, 3).map((t) => (
                <li key={t.id}><button type="button" className="row" onClick={() => openTab(t.id)}>
                  <span><strong>{t.customer_name}</strong><small>{barber(t.barber_id)}, desde {time(t.opened_at)}</small></span><ChevronRight size={16} aria-hidden />
                </button></li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Resumo do mês" className="month">
          <dl className="stats">
            <div><dt>Faturamento</dt><dd>{brl(m.income)}</dd></div>
            <div><dt>Atendimentos</dt><dd>{m.count}</dd></div>
            <div><dt>Ticket médio</dt><dd>{brl(m.ticket)}</dd></div>
            {s.user.isAdmin
              ? <div><dt>Resultado do mês</dt><dd className={m.profit < 0 ? "neg" : ""}>{brl(m.profit)}</dd></div>
              : <div><dt>Minha comissão</dt><dd>{brl(m.commission)}</dd></div>}
          </dl>
        </Card>

        <Card title="Próximos da agenda do site" className="agenda">
          {pending.length === 0 ? <Empty>Ninguém aguardando comanda hoje.</Empty> : (
            <ul className="list">
              {pending.slice(0, 7).map((a) => (
                <li key={a.id} className="row">
                  <time>{time(a.starts_at)}</time>
                  <span><strong>{a.client_name}</strong><small>{a.services.join(" + ")}, com {barber(a.barber_id)}</small></span>
                  <button type="button" className="btn small" disabled={busy}
                    onClick={() => run(() => api.openTab({ barberId: a.barber_id, appointmentId: a.id }), { done: (id) => id && openTab(id) })}>
                    Abrir comanda
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {s.user.isAdmin ? (
          <Card title="Contas a pagar" className="bills" action={<button type="button" className="link" onClick={() => go("financeiro")}>Ver todas</button>}>
            {bills.length === 0 ? <Empty>Nenhuma conta em aberto.</Empty> : (
              <ul className="list">
                {bills.map((e) => {
                  const d = diffDays(e.due_date, s.today);
                  return (
                    <li key={e.id} className="row">
                      <span><strong>{e.description}</strong>
                        <small className={d < 0 ? "neg" : ""}>{d < 0 ? `Venceu em ${dm(e.due_date)}` : d === 0 ? "Vence hoje" : `Vence em ${dm(e.due_date)}`}</small></span>
                      <strong>{brl(e.amount_cents)}</strong>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        ) : (
          <Card title="Meu saldo a receber" className="bills">
            <strong className="big">{brl(mine ? balance(mine) : 0)}</strong>
            <button type="button" className="link" onClick={() => go("comissoes")}>Ver extrato</button>
          </Card>
        )}

        <Card title="Faturamento por dia" className="days">
          <Columns rows={days} label={`Faturamento por dia, total de ${brl(m.income)} no mês`} />
        </Card>

        {s.user.isAdmin && (
          <Card title="Barbeiros no mês" className="ranking">
            {ranking.length === 0 ? <Empty>Sem atendimentos neste mês.</Empty> : (
              <ul className="list">
                {ranking.map((r) => {
                  const b = s.barbers.find((x) => x.id === r.label);
                  return <li key={r.label} className="row"><Avatar name={b?.name ?? "?"} url={b?.photo_url} />
                    <span><strong>{b?.name}</strong><small>{Math.round((r.value / Math.max(1, m.income)) * 100)}% do faturamento</small></span><strong>{brl(r.value)}</strong></li>;
                })}
              </ul>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
