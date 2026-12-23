import Link from "next/link";
import { getNextOpenings, pickSlots } from "@/lib/booking/openings";
import { bookingHref } from "@/lib/booking/link";
import type { Service } from "@/lib/booking/types";
import { relativeDay } from "@/lib/date";
import { cn } from "@/lib/utils";

/**
 * Próximos horários livres de verdade, lidos da agenda. Tocar em um deles
 * abre o agendamento já na confirmação.
 */
export async function NextOpenings({
  service,
  barber,
}: {
  service: Service;
  barber?: { id: string; name: string };
}) {
  const barberId = barber?.id ?? "any";
  const openings = await getNextOpenings(barberId, service.duration_minutes);
  if (openings.length === 0) return null;

  // Quatro botões no total, somando os dias mostrados
  const [first, second] = openings;
  const firstSlots = pickSlots(first.slots, 4);
  const groups = [
    { date: first.date, slots: firstSlots, day: relativeDay(first.date) },
    ...(second
      ? [
          {
            date: second.date,
            slots: pickSlots(second.slots, 4 - firstSlots.length),
            day: relativeDay(second.date),
          },
        ]
      : []),
  ];

  return (
    <div>
      <p className="text-[0.9375rem] text-foreground/80">
        {groups.length === 1 ? (
          <>
            Livre para corte{" "}
            <strong className="font-semibold text-foreground">
              {groups[0].day}
            </strong>
          </>
        ) : (
          "Próximos horários para corte"
        )}
      </p>
      <ul className="mt-3 grid grid-cols-4 gap-2 max-w-md">
        {groups.flatMap((g) =>
          g.slots.map((s) => (
            <li key={g.date + s.time}>
              <Link
                href={bookingHref({
                  services: [service.id],
                  barber: barberId,
                  date: g.date,
                  time: s.time,
                })}
                prefetch={false}
                aria-label={`Agendar corte ${g.day} às ${s.time}${barber ? ` com ${barber.name}` : ""}`}
                className={cn(
                  "group/slot flex flex-col items-center justify-center rounded-[var(--radius-sm)] border border-border-strong",
                  "font-semibold leading-tight tabular-nums transition-colors",
                  "hover:bg-accent hover:border-accent hover:text-background",
                  groups.length > 1 ? "h-14" : "h-12"
                )}
              >
                {groups.length > 1 && (
                  <span className="text-xs font-normal text-foreground/75 group-hover/slot:text-background">
                    {g.day.split(",")[0]}
                  </span>
                )}
                {s.time}
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export function NextOpeningsSkeleton() {
  return (
    <div aria-hidden>
      <span className="block h-6 w-44 rounded-[var(--radius-sm)] bg-surface-2" />
      <div className="mt-3 grid grid-cols-4 gap-2 max-w-md">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-12 rounded-[var(--radius-sm)] bg-surface-2" />
        ))}
      </div>
    </div>
  );
}
