"use client";

import { useSyncExternalStore } from "react";
import type { Service } from "./types";

/**
 * Serviços marcados na tabela de preços do site. Fica em memória para a
 * tabela e a barra fixa do celular mostrarem a mesma soma.
 */
let selected: Service[] = [];
const EMPTY: Service[] = [];
const listeners = new Set<() => void>();

export function toggleSelected(service: Service) {
  selected = selected.some((s) => s.id === service.id)
    ? selected.filter((s) => s.id !== service.id)
    : [...selected, service];
  listeners.forEach((l) => l());
}

export function useSelection(): Service[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => selected,
    () => EMPTY
  );
}
