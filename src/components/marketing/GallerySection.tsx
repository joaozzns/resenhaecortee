import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { galleryImages } from "@/lib/site";
import { bookingHref } from "@/lib/booking/link";
import { totals } from "@/lib/booking/services";
import type { Service } from "@/lib/booking/types";
import { formatBRL, formatDuration } from "@/lib/utils";

/**
 * Trabalhos da casa em tela cheia, cada um cobrindo o anterior ao rolar.
 * O botão leva para o agendamento com os serviços que dão aquele resultado.
 */
export function GallerySection({ services }: { services: Service[] }) {
  return (
    <section id="galeria" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading" className="sr-only">
        Cortes feitos aqui
      </h2>
      <ul role="list">
        {galleryImages.map((img) => {
          const items = services.filter((s) => img.services.includes(s.name));
          // Só mostra preço se todos os serviços do visual existirem no catálogo
          const complete = items.length === img.services.length;
          const sum = totals(items);
          return (
            <li
              key={img.src}
              className="sticky top-0 h-svh min-h-[560px] overflow-hidden bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,46vw)]"
            >
              <div className="absolute inset-0 lg:relative lg:order-3">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  className="object-cover object-[50%_30%]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-background from-10% via-background/60 via-35% to-transparent to-60% lg:hidden"
                />
              </div>
              <div aria-hidden className="pole hidden lg:block lg:order-2 w-4" />
              <div className="relative h-full lg:order-1 flex flex-col justify-end px-5 md:px-8 lg:pl-[max(3rem,calc((100vw-1280px)/2+3rem))] lg:pr-12 pb-28 lg:pb-20">
                <h3 className="text-[clamp(3rem,15vw,5rem)] lg:text-[clamp(4rem,7.2vw,8rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
                  {img.title}
                </h3>
                <p className="mt-4 lg:mt-6 text-lg md:text-xl text-foreground/85">
                  {img.detail}
                </p>
                {complete && (
                  <div className="mt-6 lg:mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Button asChild size="lg">
                      <Link href={bookingHref({ services: items.map((s) => s.id) })}>
                        Quero um assim
                      </Link>
                    </Button>
                    <p className="font-semibold tabular-nums">
                      {formatBRL(sum.cents)}, {formatDuration(sum.minutes)}
                    </p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
