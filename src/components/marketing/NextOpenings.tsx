import Link from "next/link";
import { getNextOpening, pickSlots } from "@/lib/booking/openings";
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
  count = 4,
}: {
  service: Service;
  barber?: { id: string; name: string };
  count?: number;
}) {
  const barberId = barber?.id ?? "any";
  const opening = await getNextOpening(barberId, service.duration_minutes);
  if (!opening) return null;

  const day = relativeDay(opening.date);
  return (
    <div>
      <p className="text-[0.9375rem] text-foreground/70">
        {barber ? "Livre" : "Livre para corte"}{" "}
        <strong className="font-semibold text-foreground">{day}</strong>
      </p>
      <ul className="mt-3 grid grid-cols-4 gap-2 max-w-md">
        {pickSlots(opening.slots, count).map((s) => (
          <li key={s.time}>
            <Link
              href={bookingHref({
                services: [service.id],
                barber: barberId,
                date: opening.date,
                time: s.time,
              })}
              prefetch={false}
              aria-label={`Agendar corte ${day} às ${s.time}${barber ? ` com ${barber.name}` : ""}`}
              className={cn(
                "grid place-items-center h-12 rounded-[var(--radius-sm)] border border-border-strong",
                "font-semibold tabular-nums transition-colors",
                "hover:bg-accent hover:border-accent hover:text-background"
              )}
            >
              {s.time}
            </Link>
          </li>
        ))}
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
