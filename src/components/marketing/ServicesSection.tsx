import type { Service } from "@/lib/booking/types";
import { PriceBoard } from "./PriceBoard";

export function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section
      id="servicos"
      aria-labelledby="services-heading"
      className="py-14 md:py-24"
    >
      <div className="container-x">
        <h2
          id="services-heading"
          className="mb-7 md:mb-10 text-5xl md:text-8xl font-bold tracking-[-0.02em]"
        >
          Tabela de preços
        </h2>
        <PriceBoard services={services} />
      </div>
    </section>
  );
}
