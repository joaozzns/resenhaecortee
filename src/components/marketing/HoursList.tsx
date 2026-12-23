"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/site";
import { fmtBRT } from "@/lib/date";
import { cn } from "@/lib/utils";

const noop = () => () => {};

/** Horário de funcionamento com a linha de hoje em destaque. */
export function HoursList({ className }: { className?: string }) {
  // "i" = dia ISO (1 = segunda ... 7 = domingo). No servidor fica sem destaque.
  const today = useSyncExternalStore(
    noop,
    () => Number(fmtBRT(new Date(), "i")) % 7,
    () => -1
  );
  return (
    <dl className={cn("space-y-1.5", className)}>
      {siteConfig.hours.map((h) => {
        const isToday = (h.days as readonly number[]).includes(today);
        return (
          <div
            key={h.label}
            className={cn(
              "flex justify-between gap-6",
              isToday ? "text-accent font-semibold" : "text-foreground/75"
            )}
          >
            <dt>{h.label}</dt>
            <dd className="tabular-nums">{h.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
