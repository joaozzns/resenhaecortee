import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { findCut } from "@/lib/booking/services";
import type { Service } from "@/lib/booking/types";
import { CutTitle } from "./CutTitle";
import { NextOpenings, NextOpeningsSkeleton } from "./NextOpenings";

/**
 * Topo do site: vídeo real da barbearia e os próximos horários livres.
 * Quem já sabe o que quer marca daqui, sem passar pelo resto da página.
 */
export function Hero({ services }: { services: Service[] }) {
  const cut = findCut(services);

  return (
    <section
      aria-label="Apresentação"
      className="relative lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,40vw)] lg:min-h-[min(100svh,1200px)]"
    >
      <div className="relative h-[42svh] min-h-[280px] lg:h-auto lg:min-h-0 lg:order-3 overflow-hidden bg-surface">
        <video
          src="/videos/videojoben.mp4"
          poster="/videos/poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label="Joben cortando o cabelo de um cliente na barbearia"
          className="absolute inset-0 h-full w-full object-cover object-[50%_38%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-background/60 lg:from-background/50 lg:via-transparent lg:to-background/50"
        />
      </div>

      <div aria-hidden className="pole hidden lg:block lg:order-2 w-4" />

      <div className="relative -mt-24 lg:mt-0 lg:order-1 flex flex-col justify-end px-5 md:px-8 lg:pl-[max(3rem,calc((100vw-1280px)/2+3rem))] lg:pr-8 pb-14 lg:pb-[6svh] lg:pt-[max(6.75rem,12svh)]">
        {/* Tamanho medido pela coluna (cqw), não pela janela: nunca quebra linha */}
        <div className="@container">
          <h1 className="font-extrabold text-[min(16.4cqw,6rem)] lg:text-[min(16.4cqw,14svh,9rem)] leading-[0.92] tracking-[-0.045em]">
            <CutTitle lines={siteConfig.taglineLines} />
          </h1>
        </div>
        <p className="mt-5 lg:mt-[2.8svh] max-w-[42ch] lg:max-w-[37rem] text-base md:text-lg text-pretty text-foreground/80 leading-relaxed">
          Chegue na hora marcada, sente na cadeira e saia com o visual em dia.
          Escolha seu horário agora, sem precisar ligar.
        </p>

        <div className="mt-7 lg:mt-[3svh] flex flex-wrap gap-3">
          <Button asChild size="lg" className="flex-1 sm:flex-none px-4 sm:px-8">
            <Link href="/agendar">Agendar horário</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="px-5 sm:px-8">
            <a href="#servicos">Ver preços</a>
          </Button>
        </div>

        {cut && (
          <div className="mt-9 lg:mt-[4svh] min-h-[6.25rem]">
            <Suspense fallback={<NextOpeningsSkeleton />}>
              <NextOpenings service={cut} />
            </Suspense>
          </div>
        )}
      </div>
    </section>
  );
}
