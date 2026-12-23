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
      className="py-20 md:py-32"
    >
      <div className="container-x">
        <h2
          id="team-heading"
          className="text-4xl md:text-6xl font-extrabold tracking-[-0.03em]"
        >
          Quem vai cuidar do seu corte
        </h2>
        <div className="mt-10 md:mt-14 grid lg:grid-cols-2 gap-14 lg:gap-12">
          {barbers.map((b) => (
            <BarberCard key={b.id} barber={b} cut={findCut(services)} />
          ))}
        </div>
      </div>
    </section>
  );
}
