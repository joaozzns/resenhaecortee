"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  BarChart3, CalendarRange, HandCoins, LayoutDashboard, LogOut, Menu, Moon, Package, Plus, Receipt, Scissors, Search, Sun, UserCog, UsersRound, Wallet, X, Landmark,
} from "lucide-react";
import { norm } from "./calc";
import { Avatar, GestaoCtx } from "./ui";
import type { Api, Snapshot } from "./types";
import { Painel } from "./screens/Painel";
import { Comandas } from "./screens/Comandas";
import { NewTab, TabDialog } from "./screens/TabDialog";
import { Clientes } from "./screens/Clientes";
import { Caixa } from "./screens/Caixa";
import { Financeiro } from "./screens/Financeiro";
import { Comissoes } from "./screens/Comissoes";
import { Equipe, Estoque, Servicos } from "./screens/Cadastros";
import { Relatorios } from "./screens/Relatorios";

const SCREENS = [
  { id: "painel", label: "Painel", group: "Atendimento", Icon: LayoutDashboard, View: Painel },
  { id: "comandas", label: "Comandas", group: "Atendimento", Icon: Receipt, View: Comandas },
  { id: "clientes", label: "Clientes", group: "Atendimento", Icon: UsersRound, View: Clientes },
  { id: "caixa", label: "Caixa", group: "Dinheiro", Icon: Wallet, View: Caixa },
  { id: "financeiro", label: "Financeiro", group: "Dinheiro", Icon: Landmark, View: Financeiro, admin: true },
  { id: "comissoes", label: "Comissões", group: "Dinheiro", Icon: HandCoins, View: Comissoes },
  { id: "relatorios", label: "Relatórios", group: "Dinheiro", Icon: BarChart3, View: Relatorios, admin: true },
  { id: "servicos", label: "Serviços", group: "Cadastros", Icon: Scissors, View: Servicos, admin: true },
  { id: "estoque", label: "Estoque", group: "Cadastros", Icon: Package, View: Estoque, admin: true },
  { id: "equipe", label: "Equipe", group: "Cadastros", Icon: UserCog, View: Equipe, admin: true },
];

const NAV = "gestao-tela";
const onHash = (cb: () => void) => {
  const events = ["hashchange", "popstate", NAV];
  events.forEach((e) => addEventListener(e, cb));
  return () => events.forEach((e) => removeEventListener(e, cb));
};
/** pushState (e não location.hash) porque o Next só acompanha a URL por ele:
 *  com location.hash, salvar algo recarregava os dados e voltava ao Painel. */
const setHash = (id: string) => {
  history.pushState(null, "", `#${id}`);
  dispatchEvent(new Event(NAV));
};
const MODE = "gestao-tema";
const onMode = (cb: () => void) => {
  addEventListener(MODE, cb);
  return () => removeEventListener(MODE, cb);
};
let memoryMode: string | null = null;
const readMode = () => {
  try {
    memoryMode = localStorage.getItem(MODE) ?? memoryMode;
  } catch { /* armazenamento bloqueado: vale só nesta visita */ }
  return memoryMode ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
};

export function GestaoApp({ data, api, logo, onMonth, signOut, siteAdmin, asset = (u) => u }: {
  data: Snapshot;
  api: Api;
  logo: string;
  onMonth: (m: string) => void;
  signOut?: string;
  siteAdmin?: string;
  asset?: (url: string | null) => string | null;
}) {
  const hash = useSyncExternalStore(onHash, () => location.hash.slice(1), () => "");
  const mode = useSyncExternalStore(onMode, readMode, () => "light");
  const [menu, setMenu] = useState(false);
  const [tabId, setTabId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const screens = SCREENS.filter((x) => data.user.isAdmin || !x.admin);
  const screen = screens.find((x) => x.id === hash) ?? screens[0];
  const openCount = data.tabs.filter((t) => t.status === "open").length;
  const tab = data.tabs.find((t) => t.id === tabId);

  const go = (id: string) => {
    setHash(id);
    setMenu(false);
    scrollTo({ top: 0 });
  };
  const toggleMode = () => {
    memoryMode = mode === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(MODE, memoryMode);
    } catch { /* idem */ }
    dispatchEvent(new Event(MODE));
  };

  return (
    <GestaoCtx.Provider value={{ s: data, api, go, openTab: setTabId, newTab: () => setCreating(true), onMonth, asset }}>
      <div className="g" data-mode={mode}>
        <aside className={menu ? "side open" : "side"} id="menu">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo" src={logo} alt="Barbearia Resenha e Corte" />
          <nav aria-label="Menu principal">
            {["Atendimento", "Dinheiro", "Cadastros"].map((g) => {
              const items = screens.filter((x) => x.group === g);
              return items.length > 0 && (
                <div key={g}>
                  <p>{g}</p>
                  {items.map(({ id, label, Icon }) => (
                    <button key={id} type="button" onClick={() => go(id)} aria-current={screen.id === id ? "page" : undefined}>
                      <Icon size={18} aria-hidden /> {label}
                      {id === "comandas" && openCount > 0 && <b>{openCount}</b>}
                    </button>
                  ))}
                </div>
              );
            })}
          </nav>
          <footer>
            {siteAdmin && <a href={siteAdmin}><CalendarRange size={18} aria-hidden /> Agenda do site</a>}
            <div className="me">
              <Avatar name={data.user.name} url={data.barbers.find((b) => b.id === data.user.barberId)?.photo_url} />
              <span><strong>{data.user.name}</strong><small>{data.user.isAdmin ? "Administrador" : "Barbeiro"}</small></span>
              {signOut && (
                <form action={signOut} method="POST"><button className="icon-btn" aria-label="Sair"><LogOut size={17} /></button></form>
              )}
            </div>
          </footer>
        </aside>
        {menu && <button type="button" className="scrim" aria-label="Fechar menu" onClick={() => setMenu(false)} />}

        <div className="main">
          <header className="top">
            <button type="button" className="icon-btn only-mobile" aria-label="Menu" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
              {menu ? <X size={20} /> : <Menu size={20} />}
            </button>
            <GlobalSearch key={screen.id} screens={screens} go={go} openTab={setTabId} data={data} />
            <button type="button" className="icon-btn" onClick={toggleMode} aria-label={mode === "dark" ? "Usar tema claro" : "Usar tema escuro"}>
              {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className="btn primary" onClick={() => setCreating(true)}>
              <Plus size={18} aria-hidden /> <span>Nova comanda</span>
            </button>
          </header>
          <main key={screen.id}><screen.View /></main>
        </div>

        {creating && <NewTab onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); setTabId(id); }} />}
        {tab && <TabDialog key={tab.id} tab={tab} onClose={() => setTabId(null)} />}
      </div>
    </GestaoCtx.Provider>
  );
}

function GlobalSearch({ screens, go, openTab, data }: {
  screens: { id: string; label: string }[]; go: (s: string) => void; openTab: (id: string) => void; data: Snapshot;
}) {
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const term = norm(q.trim());

  const hits = useMemo(() => {
    if (term.length < 2) return [];
    const has = (x: string) => norm(x).includes(term);
    return [
      ...data.tabs.filter((t) => has(t.customer_name) || String(t.number) === term).slice(0, 4)
        .map((t) => ({ key: t.id, label: `Comanda ${t.number} · ${t.customer_name}`, tag: t.status === "open" ? "Aberta" : "Paga", run: () => openTab(t.id) })),
      ...data.customers.filter((c) => has(c.name) || (/^\d{4,}$/.test(term) && (c.phone ?? "").replace(/\D/g, "").includes(term))).slice(0, 5)
        .map((c) => ({ key: c.id, label: c.name, tag: "Cliente", run: () => go("clientes") })),
      ...screens.filter((x) => has(x.label)).map((x) => ({ key: x.id, label: x.label, tag: "Tela", run: () => go(x.id) })),
    ];
  }, [term, data, screens, go, openTab]);

  useEffect(() => {
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setQ(""); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, []);

  return (
    <div className="search" ref={box} role="search">
      <Search size={17} aria-hidden />
      <input
        type="search" placeholder="Buscar cliente, comanda ou tela" aria-label="Buscar" value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQ("");
          if (e.key === "Enter" && hits[0]) { hits[0].run(); setQ(""); }
        }}
      />
      {term.length >= 2 && (
        <ul>
          {hits.map((h) => (
            <li key={h.key}><button type="button" onClick={() => { h.run(); setQ(""); }}>{h.label}<small>{h.tag}</small></button></li>
          ))}
          {hits.length === 0 && <li className="empty">Nada encontrado.</li>}
        </ul>
      )}
    </div>
  );
}
