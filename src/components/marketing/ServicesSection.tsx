import type { Service } from "@/lib/booking/types";
import { PriceBoard } from "./PriceBoard";

export function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section
      id="servicos"
      aria-labelledby="services-heading"
      className="py-20 md:py-32"
    >
      <div className="container-x">
        <h2
          id="services-heading"
          className="mb-10 md:mb-14 text-5xl md:text-8xl font-extrabold tracking-[-0.045em]"
        >
          Tabela de preços
        </h2>
        <PriceBoard services={services} />
      </div>
    </section>
  );
}
