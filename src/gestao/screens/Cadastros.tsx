"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { brl } from "../calc";
import { ActionForm, Avatar, Card, Empty, Field, Modal, MoneyInput, useGestao } from "../ui";
import type { Barber, Product, Service } from "../types";

const CATS: Record<Service["category"], string> = { cabelo: "Cabelo", barba: "Barba", combo: "Combo", tratamento: "Tratamento" };

export function Servicos() {
  const { s } = useGestao();
  const [edit, setEdit] = useState<Service | "new" | null>(null);
  const [inactive, setInactive] = useState(false);
  const list = s.services.filter((x) => x.active || inactive);
  return (
    <>
      <header className="page-head"><h1>Serviços</h1><button type="button" className="btn primary" onClick={() => setEdit("new")}><Plus size={17} aria-hidden /> Novo serviço</button></header>
      <Card>
        <div className="bar"><p className="muted">É a mesma lista do site: o que mudar aqui muda no agendamento.</p>
          <label className="check"><input type="checkbox" checked={inactive} onChange={(e) => setInactive(e.target.checked)} /> Mostrar inativos</label></div>
        <div className="scroll"><table>
          <thead><tr><th>Serviço</th><th>Categoria</th><th className="r">Duração</th><th className="r">Preço</th></tr></thead>
          <tbody>{list.map((x) => <tr key={x.id} className={x.active ? "" : "off"}><td><button type="button" className="link" onClick={() => setEdit(x)}>{x.name}</button>{!x.active && " (inativo)"}</td>
            <td>{CATS[x.category]}</td><td className="r">{x.duration_minutes} min</td><td className="r"><strong>{brl(x.price_cents)}</strong></td></tr>)}</tbody>
        </table></div>
      </Card>
      {edit && <ServiceForm x={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function ServiceForm({ x, onClose }: { x: Service | null; onClose: () => void }) {
  const { api } = useGestao();
  const [f, setF] = useState({ name: x?.name ?? "", category: x?.category ?? ("cabelo" as Service["category"]), durationMinutes: x?.duration_minutes ?? 30, priceCents: x?.price_cents ?? 0, active: x?.active ?? true });
  return (
    <Modal title={x ? "Editar serviço" : "Novo serviço"} onClose={onClose}>
      <ActionForm action={() => api.saveService({ id: x?.id, ...f })} ok="Serviço salvo." onDone={onClose} submit="Salvar">
        <Field label="Nome"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} /></Field>
        <div className="two">
          <Field label="Preço"><MoneyInput value={f.priceCents} onChange={(v) => setF({ ...f, priceCents: v })} /></Field>
          <Field label="Duração (min)"><input type="number" min={15} max={480} step={15} value={f.durationMinutes} onChange={(e) => setF({ ...f, durationMinutes: Number(e.target.value) })} /></Field>
        </div>
        <Field label="Categoria"><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Service["category"] })}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Ativo (aparece no site e na comanda)</label>
      </ActionForm>
    </Modal>
  );
}

export function Estoque() {
  const { s } = useGestao();
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [move, setMove] = useState<Product | null>(null);
  const active = s.products.filter((p) => p.active);
  const value = active.reduce((a, p) => a + Math.max(0, p.stock) * p.cost_cents, 0);
  return (
    <>
      <header className="page-head"><h1>Estoque</h1><button type="button" className="btn primary" onClick={() => setEdit("new")}><Plus size={17} aria-hidden /> Novo produto</button></header>
      <Card>
        <p className="muted">{active.length} {active.length === 1 ? "produto ativo" : "produtos ativos"}, {brl(value)} parados em estoque pelo custo</p>
        {s.products.length === 0 ? <Empty>Cadastre pomadas, óleos e bebidas para vender na comanda.</Empty> : (
          <div className="scroll"><table>
            <thead><tr><th>Produto</th><th className="r">Estoque</th><th className="r">Custo</th><th className="r">Preço</th><th className="r">Margem</th><th /></tr></thead>
            <tbody>{s.products.map((p) => (
              <tr key={p.id} className={p.active ? "" : "off"}>
                <td><button type="button" className="link" onClick={() => setEdit(p)}>{p.name}</button>{!p.active && " (inativo)"}</td>
                <td className="r">{p.active && p.stock <= p.min_stock ? <span className="pill warn">{p.stock}, repor</span> : p.stock}</td>
                <td className="r">{brl(p.cost_cents)}</td><td className="r">{brl(p.price_cents)}</td>
                <td className="r">{p.price_cents ? `${Math.round(((p.price_cents - p.cost_cents) / p.price_cents) * 100)}%` : ""}</td>
                <td className="r"><button type="button" className="btn small" onClick={() => setMove(p)}>Movimentar</button></td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
      {edit && <ProductForm p={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
      {move && <StockForm p={move} onClose={() => setMove(null)} />}
    </>
  );
}

function ProductForm({ p, onClose }: { p: Product | null; onClose: () => void }) {
  const { api } = useGestao();
  const [f, setF] = useState({ name: p?.name ?? "", priceCents: p?.price_cents ?? 0, costCents: p?.cost_cents ?? 0, minStock: p?.min_stock ?? 2, active: p?.active ?? true });
  return (
    <Modal title={p ? "Editar produto" : "Novo produto"} onClose={onClose}>
      <ActionForm action={() => api.saveProduct({ id: p?.id, ...f })} ok="Produto salvo." onDone={onClose} submit="Salvar">
        <Field label="Nome"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={120} /></Field>
        <div className="two">
          <Field label="Custo"><MoneyInput value={f.costCents} onChange={(v) => setF({ ...f, costCents: v })} /></Field>
          <Field label="Preço de venda"><MoneyInput value={f.priceCents} onChange={(v) => setF({ ...f, priceCents: v })} /></Field>
        </div>
        <Field label="Avisar quando chegar em" hint={p ? undefined : "Depois de salvar, use Movimentar para lançar a quantidade."}><input type="number" min={0} max={9999} value={f.minStock} onChange={(e) => setF({ ...f, minStock: Number(e.target.value) })} /></Field>
        <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Ativo para venda</label>
      </ActionForm>
    </Modal>
  );
}

const REASONS = { in: ["Compra", "Ajuste de contagem"], out: ["Uso na barbearia", "Perda ou vencido", "Ajuste de contagem"] };

function StockForm({ p, onClose }: { p: Product; onClose: () => void }) {
  const { api } = useGestao();
  const [dir, setDir] = useState<"in" | "out">("in");
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState("Compra");
  const pick = (d: "in" | "out") => { setDir(d); setReason(REASONS[d][0]); };
  return (
    <Modal title={p.name} onClose={onClose}>
      <ActionForm action={() => api.stockMove({ productId: p.id, qty: dir === "in" ? qty : -qty, reason })} ok="Estoque atualizado." onDone={onClose} submit="Registrar">
        <div className="segment" role="group" aria-label="Tipo"><button type="button" aria-pressed={dir === "in"} onClick={() => pick("in")}>Entrada</button><button type="button" aria-pressed={dir === "out"} onClick={() => pick("out")}>Saída</button></div>
        <Field label="Quantidade" hint={`De ${p.stock} para ${p.stock + (dir === "in" ? qty : -qty)}`}><input type="number" min={1} max={9999} value={qty} onChange={(e) => setQty(Math.trunc(Number(e.target.value)))} /></Field>
        <Field label="Motivo"><select value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS[dir].map((r) => <option key={r}>{r}</option>)}</select></Field>
      </ActionForm>
    </Modal>
  );
}

export function Equipe() {
  const { s } = useGestao();
  const [edit, setEdit] = useState<Barber | null>(null);
  return (
    <>
      <header className="page-head"><h1>Equipe</h1></header>
      <div className="people">
        {s.barbers.map((b) => (
          <Card key={b.id}>
            <div className="row"><Avatar name={b.name} url={b.photo_url} /><span><strong>{b.name}</strong><small>{b.active ? "Atendendo" : "Inativo"}</small></span></div>
            {b.service_pct === null ? <p className="warn-text">Defina a comissão para poder fechar comandas.</p> : (
              <dl className="stats"><div><dt>Serviços</dt><dd>{b.service_pct}%</dd></div><div><dt>Produtos</dt><dd>{b.product_pct}%</dd></div></dl>
            )}
            <button type="button" className={b.service_pct === null ? "btn primary" : "btn"} onClick={() => setEdit(b)}>{b.service_pct === null ? "Definir comissão" : "Alterar comissão"}</button>
          </Card>
        ))}
      </div>
      <p className="muted">A comissão é calculada sobre o valor já com desconto. Mudanças valem para as próximas comandas, as fechadas não mudam. Foto e horários ficam no painel do site.</p>
      {edit && <CommissionForm b={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function CommissionForm({ b, onClose }: { b: Barber; onClose: () => void }) {
  const { api } = useGestao();
  const [sv, setSv] = useState(b.service_pct === null ? "" : String(b.service_pct));
  const [pr, setPr] = useState(b.product_pct === null ? "" : String(b.product_pct));
  return (
    <Modal title={`Comissão de ${b.name}`} onClose={onClose}>
      <ActionForm action={() => api.saveCommission({ barberId: b.id, servicePct: Number(sv), productPct: Number(pr) })} ok="Comissão salva." onDone={onClose} submit="Salvar">
        <div className="two">
          <Field label="Serviços (%)"><input type="number" min={0} max={100} step="0.01" required value={sv} onChange={(e) => setSv(e.target.value)} /></Field>
          <Field label="Produtos (%)"><input type="number" min={0} max={100} step="0.01" required value={pr} onChange={(e) => setPr(e.target.value)} /></Field>
        </div>
      </ActionForm>
    </Modal>
  );
}
