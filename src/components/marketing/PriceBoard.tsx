"use client";

import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Service } from "@/lib/booking/types";
import { serviceLabel, suggestCut, totals } from "@/lib/booking/services";
import { toggleSelected, useSelection } from "@/lib/booking/selection";
import { bookingHref } from "@/lib/booking/link";
import { cn, formatBRL, formatDuration } from "@/lib/utils";

/**
 * Tabela de preços que também é o primeiro passo do agendamento: o cliente
 * toca no que quer fazer, vê a soma e segue direto para o barbeiro.
 */
export function PriceBoard({ services }: { services: Service[] }) {
  const selected = useSelection();
  const cut = suggestCut(services, selected);

  return (
    <div className="grid lg:grid-cols-12 gap-x-16 gap-y-10 items-start">
      <ul className="lg:col-span-8 -mx-3 md:-mx-5 border-t border-border-strong">
        {services.map((s) => {
          const on = selected.some((x) => x.id === s.id);
          const { name, note } = serviceLabel(s.name);
          return (
            <li key={s.id} className="border-b border-border-strong">
              <button
                type="button"
                onClick={() => toggleSelected(s)}
                aria-pressed={on}
                className={cn(
                  "w-full grid grid-cols-[1fr_auto_auto] items-center gap-x-4 md:gap-x-8 text-left",
                  "py-4 md:py-5 px-3 md:px-5 transition-colors duration-150",
                  on ? "bg-accent text-background" : "hover:bg-surface"
                )}
              >
                <span className="min-w-0">
                  <span className="block font-bold text-2xl md:text-[2.75rem] leading-[1.05] tracking-[-0.03em]">
                    {name}
                  </span>
                  <span
                    className={cn(
                      "block mt-1 text-sm leading-snug",
                      on ? "text-background/80" : "text-muted"
                    )}
                  >
                    {formatDuration(s.duration_minutes)}
                    {note && `, ${note}`}
                  </span>
                </span>
                <span className="font-semibold text-lg md:text-2xl tabular-nums whitespace-nowrap">
                  {formatBRL(s.price_cents)}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid place-items-center h-8 w-8 rounded-[var(--radius-sm)] border",
                    on ? "border-background" : "border-border-strong text-accent"
                  )}
                >
                  {on ? <Check className="h-5 w-5" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <aside
        aria-live="polite"
        className={cn(
          "lg:col-span-4 lg:sticky lg:top-32 bg-foreground text-background p-6 md:p-7 torn",
          // No celular a barra fixa já faz esse papel até haver algo marcado
          selected.length === 0 && "hidden lg:block"
        )}
      >
        <h2 className="text-xl font-bold tracking-[-0.01em]">Sua comanda</h2>
        {selected.length === 0 ? (
          <p className="mt-3 text-background/75 leading-relaxed">
            Toque no que você quer fazer. A gente soma o preço e o tempo de
            cadeira.
          </p>
        ) : (
          <>
            <ul className="mt-4 space-y-2">
              {selected.map((s) => (
                <li key={s.id} className="ticket-line flex justify-between gap-4">
                  <span>{serviceLabel(s.name).name}</span>
                  <span className="tabular-nums whitespace-nowrap">
                    {formatBRL(s.price_cents)}
                  </span>
                </li>
              ))}
            </ul>
            {cut && (
              <button
                type="button"
                onClick={() => toggleSelected(cut)}
                className="mt-4 text-left text-sm font-semibold underline underline-offset-4 decoration-background/40 hover:decoration-background"
              >
                O corte é à parte. Somar por {formatBRL(cut.price_cents)}
              </button>
            )}
            <div className="mt-5 pt-4 border-t border-dashed border-background/40 flex items-end justify-between gap-4">
              <span className="text-background/75">
                {formatDuration(totals(selected).minutes)}
              </span>
              <span className="text-3xl font-bold tabular-nums tracking-[-0.02em]">
                {formatBRL(totals(selected).cents)}
              </span>
            </div>
            <Button
              asChild
              size="lg"
              className="mt-5 w-full bg-background text-foreground hover:bg-surface-2"
            >
              <Link href={bookingHref({ services: selected.map((s) => s.id) })}>
                Escolher horário
              </Link>
            </Button>
          </>
        )}
      </aside>
    </div>
  );
}
