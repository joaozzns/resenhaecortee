"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { brl, dayKey, dm, METHODS, norm, subtotal, time } from "../calc";
import { ActionForm, Confirm, Empty, Field, Methods, Modal, MoneyInput, useGestao, useRun } from "../ui";
import type { ItemKind, PayMethod, Tab } from "../types";

export function NewTab({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { s, api } = useGestao();
  const { busy, run } = useRun();
  const barbers = s.barbers.filter((b) => b.active && (s.user.isAdmin || b.id === s.user.barberId));
  const [barber, setBarber] = useState(s.user.barberId ?? (barbers.length === 1 ? barbers[0].id : ""));
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const term = norm(q.trim());
  const found = useMemo(
    () => term.length < 2 ? [] : s.customers.filter((c) => norm(c.name).includes(term) || (/^\d{4,}$/.test(term) && (c.phone ?? "").replace(/\D/g, "").includes(term))).slice(0, 6),
    [term, s.customers]
  );
  const create = (who: { customerId?: string; name?: string }) => {
    if (!barber) return setError("Escolha o barbeiro.");
    setError(null);
    run(() => api.openTab({ barberId: barber, ...who }), { done: (id) => id && onCreated(id), fail: setError });
  };
  const createCustomer = () => {
    if (!barber) return setError("Escolha o barbeiro.");
    setError(null);
    run(async () => {
      const r = await api.saveCustomer({ name: q.trim(), phone: "", birthdate: "", notes: "" });
      return r.ok && r.id ? api.openTab({ barberId: barber, customerId: r.id }) : r;
    }, { done: (id) => id && onCreated(id), fail: setError });
  };

  return (
    <Modal title="Nova comanda" onClose={onClose}>
      <div className="form">
        <div className="field"><span>Barbeiro</span>
          <div className="segment" role="group" aria-label="Barbeiro">
            {barbers.map((b) => <button key={b.id} type="button" aria-pressed={barber === b.id} onClick={() => { setBarber(b.id); setError(null); }}>{b.name}</button>)}
          </div>
          {barbers.length === 0 && <small>Seu login não está ligado a um barbeiro. Peça ao administrador.</small>}
        </div>
        <Field label="Cliente" hint="Busque pelo nome ou telefone.">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou telefone" autoComplete="off" />
        </Field>
        {found.length > 0 && (
          <ul className="list picks">
            {found.map((c) => (
              <li key={c.id}><button type="button" className="row" disabled={busy} onClick={() => create({ customerId: c.id })}>
                <span><strong>{c.name}</strong><small>{c.phone ?? "Sem telefone"}</small></span><Plus size={16} aria-hidden />
              </button></li>
            ))}
          </ul>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <footer className="form-foot">
          <button type="button" className="btn" disabled={busy} onClick={() => create({})}>Abrir sem cliente</button>
          {term.length >= 2 && !/\d/.test(term) && (
            <button type="button" className="btn primary" disabled={busy} onClick={createCustomer}>Cadastrar “{q.trim()}”</button>
          )}
        </footer>
      </div>
    </Modal>
  );
}

export function TabDialog({ tab, onClose }: { tab: Tab; onClose: () => void }) {
  const { s, api } = useGestao();
  const [cancel, setCancel] = useState(false);
  const customer = s.customers.find((c) => c.id === tab.customer_id);
  const paid = tab.status === "paid";

  if (cancel) {
    return (
      <Confirm
        title={paid ? "Estornar comanda" : "Cancelar comanda"} danger
        text={paid
          ? `A comanda ${tab.number} sai do faturamento, a comissão é desfeita e os produtos voltam ao estoque. A devolução do valor ao cliente é feita por você.`
          : `A comanda ${tab.number} de ${tab.customer_name} será cancelada.`}
        submit={paid ? "Estornar" : "Cancelar comanda"} ok={paid ? "Comanda estornada." : "Comanda cancelada."}
        action={() => api.cancelTab({ tabId: tab.id })} onClose={() => setCancel(false)}
      />
    );
  }
  return (
    <Modal title={`Comanda ${tab.number}: ${tab.customer_name}`} onClose={onClose} wide={!paid}>
      {customer?.notes && <p className="note">{customer.notes}</p>}
      {paid ? <Receipt tab={tab} onVoid={() => setCancel(true)} /> : <Checkout tab={tab} onClose={onClose} onCancel={() => setCancel(true)} />}
    </Modal>
  );
}

function Receipt({ tab, onVoid }: { tab: Tab; onVoid: () => void }) {
  const { s } = useGestao();
  return (
    <div className="form">
      <p className="muted">Paga em {dm(dayKey(tab.closed_at!))} às {time(tab.closed_at!)}, com {s.barbers.find((b) => b.id === tab.barber_id)?.name}</p>
      <dl className="sum">
        {tab.items.map((i) => <div key={i.id}><dt>{i.qty > 1 ? `${i.qty}x ` : ""}{i.name}</dt><dd>{brl(i.qty * i.unit_cents)}</dd></div>)}
        {tab.discount_cents > 0 && <div><dt>Desconto</dt><dd>-{brl(tab.discount_cents)}</dd></div>}
        {tab.tip_cents > 0 && <div><dt>Gorjeta</dt><dd>{brl(tab.tip_cents)}</dd></div>}
        <div className="total"><dt>Total</dt><dd>{brl(tab.total_cents)}</dd></div>
        {tab.payments.map((p, i) => <div key={i} className="muted"><dt>{METHODS[p.method]}</dt><dd>{brl(p.amount_cents)}</dd></div>)}
      </dl>
      {s.user.isAdmin && <footer className="form-foot"><button type="button" className="btn danger-text" onClick={onVoid}>Estornar comanda</button></footer>}
    </div>
  );
}

function Checkout({ tab, onClose, onCancel }: { tab: Tab; onClose: () => void; onCancel: () => void }) {
  const { s, api } = useGestao();
  const { busy, run } = useRun();
  const [kind, setKind] = useState<ItemKind>("service");
  const [barber, setBarber] = useState(tab.barber_id);
  const [discount, setDiscount] = useState(0);
  const [tip, setTip] = useState(0);
  const [method, setMethod] = useState<PayMethod>("pix");
  const [split, setSplit] = useState(false);
  const [second, setSecond] = useState<PayMethod>("cash");
  const [firstValue, setFirstValue] = useState(0);
  const [received, setReceived] = useState(0);
  const [itemError, setItemError] = useState<string | null>(null);

  const sub = subtotal(tab);
  const total = Math.max(0, sub - discount) + tip;
  const a = split ? Math.min(firstValue, total) : total;
  const payments = [{ method, amount: a }, { method: second, amount: total - a }].filter((p) => p.amount > 0);
  const cash = payments.filter((p) => p.method === "cash").reduce((x, p) => x + p.amount, 0);
  const catalog = kind === "service"
    ? s.services.filter((x) => x.active).map((x) => ({ id: x.id, name: x.name, price: x.price_cents, note: `${x.duration_minutes} min` }))
    : s.products.filter((x) => x.active).map((x) => ({ id: x.id, name: x.name, price: x.price_cents, note: x.stock > 0 ? `${x.stock} em estoque` : "Sem estoque" }));
  const act = (fn: Parameters<typeof run>[0]) => { setItemError(null); run(fn, { fail: setItemError }); };

  return (
    <div className="checkout">
      <section aria-label="Adicionar itens">
        <div className="bar">
          <div className="segment" role="group" aria-label="Tipo de item">
            <button type="button" aria-pressed={kind === "service"} onClick={() => setKind("service")}>Serviços</button>
            <button type="button" aria-pressed={kind === "product"} onClick={() => setKind("product")}>Produtos</button>
          </div>
          {s.user.isAdmin && (
            <select aria-label="Quem fez ou vendeu" value={barber} onChange={(e) => setBarber(e.target.value)}>
              {s.barbers.filter((b) => b.active || b.id === barber).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          )}
        </div>
        {catalog.length === 0 ? <Empty>Nenhum item cadastrado.</Empty> : (
          <div className="catalog">
            {catalog.map((x) => (
              <button type="button" key={x.id} disabled={busy} onClick={() => act(() => api.addItem({ tabId: tab.id, kind, refId: x.id, barberId: barber }))}>
                <strong>{x.name}</strong><small>{x.note}</small><b>{brl(x.price)}</b>
              </button>
            ))}
          </div>
        )}
      </section>

      <ActionForm
        action={() => api.closeTab({ tabId: tab.id, discountCents: discount, tipCents: tip, payments })}
        ok={`Comanda ${tab.number} paga.`} onDone={onClose} submit={`Receber ${brl(total)}`}
        extra={<button type="button" className="btn danger-text" onClick={onCancel}>Cancelar comanda</button>}
      >
        {tab.items.length === 0 ? <Empty>Toque em um serviço para começar.</Empty> : (
          <ul className="list">
            {tab.items.map((i) => (
              <li key={i.id} className="row">
                <span><strong>{i.qty > 1 ? `${i.qty}x ` : ""}{i.name}</strong><small>{s.barbers.find((b) => b.id === i.barber_id)?.name}</small></span>
                <strong>{brl(i.qty * i.unit_cents)}</strong>
                <button type="button" className="icon-btn" disabled={busy} aria-label={`Remover ${i.name}`} onClick={() => act(() => api.removeItem({ itemId: i.id }))}><Minus size={16} /></button>
              </li>
            ))}
          </ul>
        )}
        {itemError && <p className="error" role="alert">{itemError}</p>}
        <div className="two">
          <Field label="Desconto"><MoneyInput value={discount} onChange={(v) => setDiscount(Math.min(v, sub))} /></Field>
          <Field label="Gorjeta"><MoneyInput value={tip} onChange={setTip} /></Field>
        </div>
        <div className="field"><span>Pagamento</span><Methods value={method} onChange={setMethod} /></div>
        <label className="check"><input type="checkbox" checked={split} onChange={(e) => { setSplit(e.target.checked); setFirstValue(Math.round(total / 2)); }} /> Dividir em duas formas</label>
        {split && (
          <>
            <Field label={`Valor em ${METHODS[method].toLowerCase()}`}><MoneyInput value={a} onChange={setFirstValue} /></Field>
            <div className="field"><span>Restante de {brl(total - a)} em</span><Methods value={second} onChange={setSecond} /></div>
          </>
        )}
        {cash > 0 && (
          <Field label="Valor entregue em dinheiro" hint={received > cash ? `Troco: ${brl(received - cash)}` : `A receber em dinheiro: ${brl(cash)}`}>
            <MoneyInput value={received} onChange={setReceived} />
          </Field>
        )}
        {cash > 0 && !s.session && <p className="warn-text">O caixa está fechado. Abra o caixa para receber em dinheiro.</p>}
      </ActionForm>
    </div>
  );
}
