"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { brl, METHODS } from "./calc";
import type { Api, PayMethod, Result, Snapshot } from "./types";

type Ctx = {
  s: Snapshot;
  api: Api;
  go: (screen: string) => void;
  openTab: (id: string) => void;
  newTab: () => void;
  onMonth: (m: string) => void;
  asset: (url: string | null) => string | null;
};
export const GestaoCtx = createContext<Ctx | null>(null);
export function useGestao() {
  const c = useContext(GestaoCtx);
  if (!c) throw new Error("useGestao fora do GestaoApp");
  return c;
}

/** Executa uma ação e devolve o erro em texto (ou null se deu certo). */
export function useRun() {
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<Result>, opts: { ok?: string; done?: (id?: string) => void; fail?: (e: string) => void } = {}) =>
    start(async () => {
      let r: Result;
      try {
        r = await fn();
      } catch {
        r = { ok: false, error: "Sem conexão. Verifique a internet e tente de novo." };
      }
      if (r.ok) {
        if (opts.ok) toast.success(opts.ok);
        opts.done?.(r.id);
      } else if (opts.fail) opts.fail(r.error);
      else toast.error(r.error);
    });
  return { busy, run };
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "modal wide" : "modal"}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
    >
      <header className="modal-head">
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
      </header>
      {children}
    </dialog>
  );
}

export function ActionForm({ action, ok, onDone, submit, children, danger, extra }: {
  action: () => Promise<Result>;
  ok: string;
  onDone: () => void;
  submit: string;
  children: ReactNode;
  danger?: boolean;
  extra?: ReactNode;
}) {
  const { busy, run } = useRun();
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        run(action, { ok, done: onDone, fail: setError });
      }}
    >
      {children}
      {error && <p className="error" role="alert">{error}</p>}
      <footer className="form-foot">
        {extra}
        <button className={danger ? "btn danger" : "btn primary"} disabled={busy}>{busy ? "Salvando..." : submit}</button>
      </footer>
    </form>
  );
}

export function Confirm({ title, text, submit, ok, action, onClose, danger }: {
  title: string; text: string; submit: string; ok: string; action: () => Promise<Result>; onClose: () => void; danger?: boolean;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <ActionForm action={action} ok={ok} onDone={onClose} submit={submit} danger={danger}><p>{text}</p></ActionForm>
    </Modal>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Campo de dinheiro: digita só números, os dois últimos são centavos. */
export function MoneyInput({ value, onChange, label, autoFocus }: { value: number; onChange: (c: number) => void; label?: string; autoFocus?: boolean }) {
  return (
    <input
      inputMode="numeric"
      aria-label={label}
      autoFocus={autoFocus}
      className="num"
      value={brl(value)}
      onChange={(e) => onChange(Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, 99_999_999))}
    />
  );
}

export function Methods({ value, onChange, only }: { value: PayMethod; onChange: (m: PayMethod) => void; only?: PayMethod[] }) {
  return (
    <div className="segment" role="group" aria-label="Forma de pagamento">
      {(only ?? (Object.keys(METHODS) as PayMethod[])).map((m) => (
        <button key={m} type="button" aria-pressed={value === m} onClick={() => onChange(m)}>{METHODS[m]}</button>
      ))}
    </div>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {title && <header className="card-head"><h2>{title}</h2>{action}</header>}
      {children}
    </section>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;

export function Avatar({ name, url }: { name: string; url?: string | null }) {
  const { asset } = useGestao();
  const src = url ? asset(url) : null;
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img className="avatar" src={src} alt="" />;
  return <span className="avatar" aria-hidden>{name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span>;
}

/** Barras horizontais, do maior para o menor. */
export function Bars({ rows, format = brl }: { rows: { label: string; value: number; note?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}>
          <div><span>{r.label}</span><strong>{format(r.value)}</strong></div>
          <i style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }} />
          {r.note && <small>{r.note}</small>}
        </li>
      ))}
    </ul>
  );
}

/** Colunas verticais (dias do mês, horários). */
export function Columns({ rows, label, format = brl }: { rows: { label: string; value: number; tick?: boolean; now?: boolean }[]; label: string; format?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="cols" role="img" aria-label={label}>
      {rows.map((r) => (
        <div key={r.label} className={r.now ? "now" : ""} title={`${r.label}: ${format(r.value)}`}>
          <i style={{ height: `${(r.value / max) * 100}%` }} />
          <span>{r.tick === false ? "" : r.label}</span>
        </div>
      ))}
    </div>
  );
}
