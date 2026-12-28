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
        <div className="px-5 md:px-8 edge-l lg:pr-16 py-14 md:py-24">
          <h2
            id="visit-heading"
            className="text-5xl md:text-7xl font-bold leading-[0.95] tracking-[-0.02em] text-balance"
          >
            A resenha vem junto com o corte
          </h2>
          <address className="not-italic mt-7 md:mt-8 text-[clamp(1rem,4.7vw,1.25rem)] md:text-2xl whitespace-nowrap font-bold leading-snug">
            {siteConfig.businessName}
            <br />
            {siteConfig.address.street}
            <br />
            {siteConfig.address.city}, {siteConfig.address.state}
          </address>
          <HoursList className="mt-5 max-w-sm" />
          <div className="mt-7 flex flex-wrap gap-3">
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
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
