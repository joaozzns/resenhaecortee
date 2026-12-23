"use client";

import { STEPS, type StepId } from "@/lib/booking/types";
import { cn } from "@/lib/utils";

/**
 * Progresso do agendamento: o poste de barbeiro deitado, que enche a cada
 * passo. Os passos já feitos são clicáveis para corrigir uma escolha.
 */
export function Stepper({
  current,
  reached,
  onJump,
}: {
  current: StepId;
  reached: StepId[];
  onJump: (id: StepId) => void;
}) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Passos do agendamento">
      <div aria-hidden className="h-2 bg-surface-2 overflow-hidden">
        <div
          className="pole pole-x h-full transition-[width] duration-500 ease-[var(--ease-refined)]"
          style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <ol className="mt-1 grid grid-cols-4">
        {STEPS.map((s) => {
          const active = s.id === current;
          const canJump = reached.includes(s.id) && !active;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onJump(s.id)}
                disabled={!canJump}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "min-h-11 w-full text-left text-sm md:text-base",
                  active && "font-bold text-foreground",
                  canJump && "text-accent hover:underline underline-offset-4",
                  !active && !canJump && "text-muted"
                )}
              >
                {s.label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
