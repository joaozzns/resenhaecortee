"use client";

import Image from "next/image";
import type { Barber } from "@/lib/booking/types";
import { cn } from "@/lib/utils";
import { StepTitle } from "./StepTitle";

/** Passo 2: tocar no barbeiro já leva para os horários. */
export function BarberPickerStep({
  barbers,
  selected,
  onSelect,
}: {
  barbers: Barber[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <StepTitle hint="Toque para ver os horários livres.">Com quem?</StepTitle>

      <ul className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl">
        {barbers.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              onClick={() => onSelect(b.id)}
              aria-pressed={selected === b.id}
              className="group block w-full text-left"
            >
              <span
                className={cn(
                  "relative block aspect-[4/5] overflow-hidden bg-surface-2 outline-2 -outline-offset-2 transition-[outline-color]",
                  selected === b.id
                    ? "outline outline-accent"
                    : "outline outline-transparent group-hover:outline-muted"
                )}
              >
                {b.photo_url && (
                  <Image
                    src={b.photo_url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 290px, 45vw"
                    className="-z-0 object-cover grayscale contrast-[1.08]"
                  />
                )}
              </span>
              <span
                className={cn(
                  "block mt-3 font-bold text-lg md:text-xl leading-tight",
                  selected === b.id && "text-accent"
                )}
              >
                {b.name}
              </span>
            </button>
          </li>
        ))}
        <li className="col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={() => onSelect("any")}
            aria-pressed={selected === "any"}
            className={cn(
              "w-full text-left p-5 lg:aspect-[4/5] flex flex-col justify-end border transition-colors",
              selected === "any"
                ? "border-accent bg-accent-soft"
                : "border-border-strong bg-surface hover:border-muted"
            )}
          >
            <span className="font-bold text-lg md:text-xl leading-tight">
              Tanto faz
            </span>
            <span className="mt-1 text-foreground/70">
              Mostra os horários de todos
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}
