import { Button } from "@/components/ui/button";
import { siteConfig, whatsappHref } from "@/lib/site";
import { HoursList } from "./HoursList";

/** A casa, onde fica e quando abre. */
export function VisitSection() {
  return (
    <section
      id="sobre"
      aria-labelledby="visit-heading"
      className="border-t border-border"
    >
      <div className="grid lg:grid-cols-2">
        <div className="px-5 md:px-8 lg:pl-[max(3rem,calc((100vw-1280px)/2+3rem))] lg:pr-16 py-20 md:py-32">
          <h2
            id="visit-heading"
            className="text-5xl md:text-7xl font-extrabold leading-[0.95] tracking-[-0.045em] text-balance"
          >
            A resenha vem junto com o corte
          </h2>
          <p className="mt-6 max-w-[52ch] text-lg text-foreground/80 leading-relaxed">
            Mais que barbearia, aqui é ponto de encontro em Itabira. Tem
            cerveja gelada e conversa boa enquanto a gente deixa seu visual em
            dia.
          </p>
          <address className="not-italic mt-10 text-xl md:text-2xl font-bold leading-snug">
            {siteConfig.address.street}
            <br />
            {siteConfig.address.city}, {siteConfig.address.state}
          </address>
          <HoursList className="mt-6 max-w-sm" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <a
                href={siteConfig.address.mapsLink}
                target="_blank"
                rel="noreferrer noopener"
              >
                Traçar rota
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={whatsappHref()} target="_blank" rel="noreferrer noopener">
                Chamar no WhatsApp
              </a>
            </Button>
          </div>
        </div>
        <div className="relative h-[380px] lg:h-auto bg-surface">
          <iframe
            title="Mapa da Resenha e Corte"
            src={siteConfig.address.mapsEmbed}
            className="map-dark absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
