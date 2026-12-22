"use client";

import { brl, dayKey, group, itemNet, METHODS, summary, time } from "../calc";
import { Bars, Card, Columns, Empty, useGestao } from "../ui";
import { MonthPicker } from "./MonthPicker";

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function Relatorios() {
  const { s } = useGestao();
  const m = summary(s, s.month);
  const items = m.tabs.flatMap((t) => t.items.map((i) => ({ i, net: itemNet(t, i) })));
  const top = (kind: "service" | "product") =>
    group(items.filter((x) => x.i.kind === kind), (x) => x.i.name, (x) => x.net).slice(0, 8)
      .map((g) => { const n = items.filter((x) => x.i.kind === kind && x.i.name === g.label).reduce((a, x) => a + x.i.qty, 0); return { ...g, note: `${n} ${n === 1 ? "venda" : "vendas"}` }; });
  const services = top("service");
  const products = top("product");
  const barbers = group(items, (x) => s.barbers.find((b) => b.id === x.i.barber_id)?.name ?? "", (x) => x.net);
  const methods = group(m.tabs.flatMap((t) => t.payments), (p) => METHODS[p.method], (p) => p.amount_cents);

  const hours = m.tabs.map((t) => Number(time(t.opened_at).slice(0, 2)));
  const lo = Math.min(8, ...hours);
  const hi = Math.max(19, ...hours);
  const byHour = Array.from({ length: hi - lo + 1 }, (_, i) => ({ label: `${lo + i}h`, value: hours.filter((h) => h === lo + i).length }));
  const week = m.tabs.map((t) => new Date(`${dayKey(t.opened_at)}T12:00:00Z`).getUTCDay());
  const byWeek = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ label: DAYS[d], value: week.filter((x) => x === d).length }));
  const count = (n: number) => `${n} ${n === 1 ? "atendimento" : "atendimentos"}`;

  return (
    <>
      <header className="page-head"><h1>Relatórios</h1><MonthPicker /></header>
      {m.count === 0 ? <Card><Empty>Sem comandas pagas neste mês.</Empty></Card> : (
        <>
          <Card><dl className="stats four"><div><dt>Faturamento</dt><dd>{brl(m.income)}</dd></div><div><dt>Atendimentos</dt><dd>{m.count}</dd></div><div><dt>Ticket médio</dt><dd>{brl(m.ticket)}</dd></div><div><dt>Comissões</dt><dd>{brl(m.commission)}</dd></div></dl></Card>
          <div className="split even">
            <Card title="Serviços"><Bars rows={services} /></Card>
            <Card title="Produtos">{products.length === 0 ? <Empty>Nenhum produto vendido.</Empty> : <Bars rows={products} />}</Card>
            <Card title="Barbeiros"><Bars rows={barbers} /></Card>
            <Card title="Formas de pagamento, com gorjetas"><Bars rows={methods} /></Card>
            <Card title="Movimento por horário"><Columns rows={byHour} label="Atendimentos por horário" format={count} /></Card>
            <Card title="Movimento por dia da semana"><Columns rows={byWeek} label="Atendimentos por dia da semana" format={count} /></Card>
          </div>
        </>
      )}
    </>
  );
}
