"use client";

import { Check } from "lucide-react";
import type { Service } from "@/lib/booking/types";
import { serviceLabel, suggestCut } from "@/lib/booking/services";
import { cn, formatBRL, formatDuration } from "@/lib/utils";
import { StepTitle } from "./StepTitle";

/** Passo 1: um ou mais serviços, em linhas compactas que cabem na tela. */
export function ServicePickerStep({
  services,
  selected,
  onToggle,
}: {
  services: Service[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const cut = suggestCut(
    services,
    services.filter((s) => selected.includes(s.id))
  );

  return (
    <div>
      <StepTitle hint="Pode marcar mais de um. Não precisa criar conta.">
        O que vai fazer?
      </StepTitle>

      <ul className="mt-6 grid md:grid-cols-2 gap-2">
        {services.map((s) => {
          const checked = selected.includes(s.id);
          const { name, note } = serviceLabel(s.name);
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onToggle(s.id)}
                aria-pressed={checked}
                className={cn(
                  "h-full w-full flex items-center gap-4 text-left px-4 py-3 md:py-4 rounded-[var(--radius-sm)]",
                  "border transition-colors duration-150",
                  checked
                    ? "border-accent bg-accent-soft"
                    : "border-border-strong bg-surface hover:border-muted"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "shrink-0 grid place-items-center h-6 w-6 rounded-[3px] border",
                    checked
                      ? "bg-accent border-accent text-background"
                      : "border-muted"
                  )}
                >
                  {checked && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-lg leading-tight">
                    {name}
                  </span>
                  <span className="block text-sm leading-snug text-foreground/65">
                    {formatDuration(s.duration_minutes)}
                    {note && `, ${note}`}
                  </span>
                </span>
                <span className="font-semibold tabular-nums whitespace-nowrap">
                  {formatBRL(s.price_cents)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {cut && (
        <p className="mt-5 text-foreground/80" role="status">
          O corte é à parte nesse serviço.{" "}
          <button
            type="button"
            onClick={() => onToggle(cut.id)}
            className="py-1 text-accent font-semibold underline underline-offset-4"
          >
            Somar corte por {formatBRL(cut.price_cents)}
          </button>
        </p>
      )}
    </div>
  );
}
