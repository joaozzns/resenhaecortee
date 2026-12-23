"use client";

import { Button } from "@/components/ui/button";
import type { Service } from "@/lib/booking/types";
import { serviceLabel, totals } from "@/lib/booking/services";
import { formatBRL, formatDuration } from "@/lib/utils";

/** Barra fixa com o total e o próximo passo (passos 1 a 3). */
export function BookingSummaryBar({
  services,
  canAdvance,
  ctaLabel,
  onAdvance,
  onBack,
}: {
  services: Service[];
  canAdvance: boolean;
  /** Sem rótulo, a barra só mostra o resumo (passo que avança no toque). */
  ctaLabel: string | null;
  onAdvance: () => void;
  onBack?: () => void;
}) {
  const { cents, minutes } = totals(services);

  return (
    <div
      role="region"
      aria-label="Resumo do agendamento"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="container-x py-3 flex items-center justify-between gap-4">
        <div className="min-w-0 leading-tight">
          {services.length === 0 ? (
            <p className="text-foreground/70">Marque pelo menos um serviço</p>
          ) : (
            <>
              <p className="text-xl font-bold tabular-nums">{formatBRL(cents)}</p>
              <p className="text-sm text-foreground/70 truncate">
                {formatDuration(minutes)},{" "}
                {services.map((s) => serviceLabel(s.name).name).join(" + ")}
              </p>
            </>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-2">
          {onBack && (
            <Button
              type="button"
              variant="ghost"
              onClick={onBack}
              className="hidden md:inline-flex h-12"
            >
              Voltar
            </Button>
          )}
          {ctaLabel && (
            <Button
              type="button"
              onClick={onAdvance}
              disabled={!canAdvance}
              className="h-12"
            >
              {ctaLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
