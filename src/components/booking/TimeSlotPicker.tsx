"use client";

import { useState } from "react";
import type { Slot } from "@/lib/booking/availability";
import { cn } from "@/lib/utils";

const PERIODS = [
  { label: "Manhã", test: (h: number) => h < 12 },
  { label: "Tarde", test: (h: number) => h >= 12 && h < 18 },
  { label: "Noite", test: (h: number) => h >= 18 },
];

/** Acima disso a grade de 15 em 15 min vira uma parede de botões. */
const MANY = 16;

/**
 * Horários livres por período. Com muita vaga, mostra primeiro os cheios
 * (:00 e :30) e deixa os quebrados a um toque.
 */
export function TimeSlotPicker({
  slots,
  selected,
  onSelect,
}: {
  slots: Slot[];
  selected: string | null; // "HH:MM"
  onSelect: (s: Slot) => void;
}) {
  const [all, setAll] = useState(false);
  const many = slots.length > MANY;
  const visible =
    many && !all
      ? slots.filter((s) => /:(00|30)$/.test(s.time) || s.time === selected)
      : slots;

  return (
    <div className="space-y-6">
      {PERIODS.map(({ label, test }) => {
        const list = visible.filter((s) => test(Number(s.time.slice(0, 2))));
        if (list.length === 0) return null;
        return (
          <div key={label}>
            <h3 className="mb-2.5 font-medium text-foreground/70">{label}</h3>
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
              {list.map((s) => {
                const active = s.time === selected;
                return (
                  <button
                    key={s.startsAtUtc}
                    type="button"
                    onClick={() => onSelect(s)}
                    aria-pressed={active}
                    className={cn(
                      "h-12 rounded-[var(--radius-sm)] font-semibold tabular-nums border transition-colors duration-150",
                      active
                        ? "bg-accent text-background border-accent"
                        : "border-border-strong hover:border-accent hover:text-accent"
                    )}
                  >
                    {s.time}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {many && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          className="py-2 text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent"
        >
          {all ? "Mostrar só os horários cheios" : "Ver também :15 e :45"}
        </button>
      )}
    </div>
  );
}
