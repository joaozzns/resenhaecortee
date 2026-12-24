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
  heading: Heading = "h3",
  children,
}: {
  barber: Barber;
  cut: Service | null;
  priority?: boolean;
  heading?: "h2" | "h3";
  children?: ReactNode;
}) {
  const first = barber.name.split(" ")[0];
  return (
    <article>
      <div className="relative aspect-[4/5] sm:aspect-square overflow-hidden bg-surface-2">
        {barber.photo_url && (
          <Image
            src={barber.photo_url}
            alt={`Foto de ${barber.name}`}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 570px, 100vw"
            className="object-cover object-[50%_20%]"
          />
        )}
        {/* Garante leitura do nome, que invade a base da foto */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent"
        />
      </div>
      <div className="relative -mt-[0.55em] text-[min(10.4vw,4.1rem)] lg:text-[min(5.1vw,4.1rem)]">
        <Heading className="font-extrabold leading-[0.95] tracking-[-0.045em]">
          {barber.name}
        </Heading>
      </div>
      <div>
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
