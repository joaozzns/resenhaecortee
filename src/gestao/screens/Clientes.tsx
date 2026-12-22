"use client";

import { useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import { brl, dayKey, diffDays, dm, norm } from "../calc";
import { ActionForm, Avatar, Card, Empty, Field, Modal, useGestao } from "../ui";
import type { Customer } from "../types";

const GONE = 45;
const FILTERS = { all: "Todos", gone: `Sumidos há ${GONE}+ dias`, bday: "Aniversariantes do mês" } as const;

export function Clientes() {
  const { s } = useGestao();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  const [limit, setLimit] = useState(50);
  const [edit, setEdit] = useState<Customer | "new" | null>(null);

  const since = (c: Customer) => (c.last_visit_at ? diffDays(s.today, dayKey(c.last_visit_at)) : null);
  const term = norm(q.trim());
  const digits = term.replace(/\D/g, "");
  const list = s.customers.filter((c) => {
    if (filter === "gone" && (since(c) ?? 0) < GONE) return false;
    if (filter === "bday" && c.birthdate?.slice(5, 7) !== s.today.slice(5, 7)) return false;
    return !term || norm(c.name).includes(term) || (digits.length >= 4 && (c.phone ?? "").replace(/\D/g, "").includes(digits));
  });

  return (
    <>
      <header className="page-head">
        <h1>Clientes</h1>
        <button type="button" className="btn" onClick={() => setEdit("new")}><Plus size={17} aria-hidden /> Novo cliente</button>
      </header>
      <Card>
        <div className="bar">
          <input type="search" aria-label="Buscar cliente" placeholder="Nome ou telefone" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="segment" role="group" aria-label="Filtro">
            {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{FILTERS[f]}</button>
            ))}
          </div>
        </div>
        <p className="muted">{list.length} {list.length === 1 ? "cliente" : "clientes"}</p>
        {list.length === 0 ? <Empty>Ninguém neste filtro.</Empty> : (
          <ul className="list">
            {list.slice(0, limit).map((c) => {
              const d = since(c);
              const phone = (c.phone ?? "").replace(/\D/g, "");
              return (
                <li key={c.id} className="row">
                  <Avatar name={c.name} />
                  <span>
                    <button type="button" className="link strong" onClick={() => setEdit(c)}>{c.name}</button>
                    <small>{d === null ? "Ainda não veio" : d <= 0 ? "Veio hoje" : `Última visita há ${d} ${d === 1 ? "dia" : "dias"}`}
                      {filter === "bday" && c.birthdate ? `, aniversário em ${dm(c.birthdate)}` : ""}</small>
                  </span>
                  <span className="end"><strong>{brl(c.spent_cents)}</strong><small>{c.visits} {c.visits === 1 ? "comanda" : "comandas"}</small></span>
                  {phone.length >= 10 && (
                    <a className="icon-btn" href={`https://wa.me/${phone.length <= 11 ? "55" : ""}${phone}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp de ${c.name}`}><MessageCircle size={17} /></a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {list.length > limit && <button type="button" className="btn" onClick={() => setLimit(limit + 50)}>Mostrar mais</button>}
      </Card>
      {edit && <CustomerForm c={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function CustomerForm({ c, onClose }: { c: Customer | null; onClose: () => void }) {
  const { api } = useGestao();
  const [f, setF] = useState({ name: c?.name ?? "", phone: c?.phone ?? "", birthdate: c?.birthdate ?? "", notes: c?.notes ?? "" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={c ? c.name : "Novo cliente"} onClose={onClose}>
      <ActionForm action={() => api.saveCustomer({ id: c?.id, ...f })} ok="Cliente salvo." onDone={onClose} submit="Salvar">
        <Field label="Nome"><input value={f.name} onChange={set("name")} required maxLength={120} /></Field>
        <div className="two">
          <Field label="WhatsApp"><input value={f.phone} onChange={set("phone")} inputMode="tel" maxLength={20} placeholder="(31) 90000-0000" /></Field>
          <Field label="Aniversário"><input type="date" value={f.birthdate} onChange={set("birthdate")} /></Field>
        </div>
        <Field label="Preferências de corte" hint="Aparece quando a comanda dele é aberta."><textarea rows={3} value={f.notes} onChange={set("notes")} maxLength={1000} placeholder="Ex.: degradê baixo, máquina 2, tesoura em cima" /></Field>
      </ActionForm>
    </Modal>
  );
}
