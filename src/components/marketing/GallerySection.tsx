"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import { galleryImages } from "@/lib/site";
import { bookingHref } from "@/lib/booking/link";
import { totals } from "@/lib/booking/services";
import type { Service } from "@/lib/booking/types";
import { formatBRL } from "@/lib/utils";

/**
 * Trabalhos da casa. Cada foto leva para o agendamento com os serviços que
 * dão aquele resultado, já com o preço somado.
 */
export function GallerySection({ services }: { services: Service[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);

  return (
    <section
      id="galeria"
      aria-labelledby="gallery-heading"
      className="py-20 md:py-32 bg-surface overflow-hidden"
    >
      <div className="container-x">
        <h2
          id="gallery-heading"
          className="text-4xl md:text-6xl font-extrabold tracking-[-0.03em]"
        >
          Saiu da cadeira assim
        </h2>
      </div>

      <ul
        role="list"
        className="no-scrollbar mt-10 md:mt-14 flex md:grid md:grid-cols-3 gap-3 md:gap-1 overflow-x-auto snap-x snap-mandatory scroll-px-5 px-5 md:px-0"
      >
        {galleryImages.map((img, i) => {
          const items = services.filter((s) => img.services.includes(s.name));
          // Só mostra preço se todos os serviços do visual existirem no catálogo
          const complete = items.length === img.services.length;
          return (
            <li key={img.src} className="shrink-0 w-[80vw] md:w-auto snap-start">
              <button
                type="button"
                onClick={() => {
                  setOpen(i);
                  dialog.current?.showModal();
                }}
                aria-label={`Ampliar foto: ${img.alt}`}
                className="group relative block w-full aspect-[4/5] overflow-hidden bg-surface-2"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 34vw, 80vw"
                  className="object-cover"
                />
              </button>
              <div className="pt-4 md:px-6">
                <h3 className="text-lg md:text-xl font-bold">{img.title}</h3>
                {complete && (
                  <Link
                    href={bookingHref({ services: items.map((s) => s.id) })}
                    className="mt-1 inline-block py-1 text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent"
                  >
                    Fazer um assim por {formatBRL(totals(items).cents)}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        aria-label={galleryImages[open].title}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        className="m-auto max-h-[92dvh] max-w-[min(92vw,42rem)] bg-transparent backdrop:bg-background/90"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={galleryImages[open].src}
          alt={galleryImages[open].alt}
          width={1200}
          height={1600}
          loading="lazy"
          className="block h-auto w-auto max-h-[92dvh] max-w-full"
        />
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Fechar"
          className="absolute top-3 right-3 grid place-items-center h-11 w-11 rounded-full bg-background text-foreground"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </dialog>
    </section>
  );
}
