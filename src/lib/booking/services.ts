import type { Service } from "./types";

/** "Nevou (Sem corte)" → nome limpo + aviso de que o corte é à parte. */
export function serviceLabel(name: string): { name: string; note: string | null } {
  const m = name.match(/^(.*?)\s*\(sem corte\)\s*$/i);
  return m ? { name: m[1], note: "não inclui o corte" } : { name, note: null };
}

export const findCut = (services: Service[]) =>
  services.find((s) => /^corte$/i.test(s.name.trim())) ?? null;

/** Corte a sugerir quando só há química "sem corte" na seleção. */
export function suggestCut(all: Service[], selected: Service[]): Service | null {
  const needs = selected.some((s) => serviceLabel(s.name).note);
  const cut = findCut(all);
  return needs && cut && !selected.some((s) => s.id === cut.id) ? cut : null;
}

export const totals = (services: Service[]) => ({
  cents: services.reduce((n, s) => n + s.price_cents, 0),
  minutes: services.reduce((n, s) => n + s.duration_minutes, 0),
});
