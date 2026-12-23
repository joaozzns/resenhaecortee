import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Barber, Service } from "@/lib/booking/types";
import { bookingHref } from "@/lib/booking/link";
import { NextOpenings, NextOpeningsSkeleton } from "./NextOpenings";

/** Barbeiro com foto e os próximos horários livres dele. */
export function BarberCard({
  barber,
  cut,
  priority = false,
  children,
}: {
  barber: Barber;
  cut: Service | null;
  priority?: boolean;
  children?: ReactNode;
}) {
  const first = barber.name.split(" ")[0];
  return (
    <article className="grid sm:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] gap-6 md:gap-8 items-end">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-2">
        {barber.photo_url && (
          <Image
            src={barber.photo_url}
            alt={`Foto de ${barber.name}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 280px, (min-width: 1024px) 560px, (min-width: 640px) 45vw, 100vw"
            className="object-cover grayscale contrast-[1.08]"
          />
        )}
      </div>
      <div>
        <h3 className="text-3xl md:text-4xl font-extrabold leading-[1] tracking-[-0.03em]">
          {barber.name}
        </h3>
        {children}
        {cut && (
          <div className="mt-5 min-h-[6.25rem]">
            <Suspense fallback={<NextOpeningsSkeleton />}>
              <NextOpenings service={cut} barber={barber} />
            </Suspense>
          </div>
        )}
        <Button asChild variant="outline" className="mt-5 w-full max-w-md">
          <Link href={bookingHref({ barber: barber.id })}>
            Agendar com {first}
          </Link>
        </Button>
      </div>
    </article>
  );
}
