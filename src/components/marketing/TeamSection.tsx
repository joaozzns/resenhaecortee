import type { Barber, Service } from "@/lib/booking/types";
import { findCut } from "@/lib/booking/services";
import { BarberCard } from "./BarberCard";

export function TeamSection({
  barbers,
  services,
}: {
  barbers: Barber[];
  services: Service[];
}) {
  return (
    <section
      id="equipe"
      aria-labelledby="team-heading"
      className="py-14 md:py-24"
    >
      <div className="container-x">
        <h2
          id="team-heading"
          className="text-5xl md:text-8xl font-bold tracking-[-0.02em] text-balance"
        >
          Quem corta aqui
        </h2>
        <div className="mt-7 md:mt-10 grid lg:grid-cols-2 gap-12">
          {barbers.map((b) => (
            <BarberCard key={b.id} barber={b} cut={findCut(services)} />
          ))}
        </div>
      </div>
    </section>
  );
}
