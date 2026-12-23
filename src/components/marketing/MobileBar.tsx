"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappHref } from "@/lib/site";
import { totals } from "@/lib/booking/services";
import { useSelection } from "@/lib/booking/selection";
import { bookingHref } from "@/lib/booking/link";
import { cn, formatBRL, formatDuration } from "@/lib/utils";

/** Ação fixa no celular: agendar, ou seguir com o que já foi marcado. */
export function MobileBar() {
  const selected = useSelection();
  const [past, setPast] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const has = selected.length > 0;
  const show = past || has;
  const sum = totals(selected);

  return (
    <div
      inert={!show}
      className={cn(
        "lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-background",
        "px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
        "transition-transform duration-300 ease-[var(--ease-refined)]",
        !show && "translate-y-full"
      )}
    >
      {has ? (
        <div className="flex items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="block text-xl font-bold tabular-nums">
              {formatBRL(sum.cents)}
            </span>
            <span className="text-sm text-foreground/70">
              {selected.length === 1 ? "1 serviço" : `${selected.length} serviços`}
              , {formatDuration(sum.minutes)}
            </span>
          </p>
          <Button asChild className="h-12">
            <Link href={bookingHref({ services: selected.map((s) => s.id) })}>
              Escolher horário
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex gap-3">
          <Button asChild className="flex-1 h-12 text-base">
            <Link href="/agendar">Agendar horário</Link>
          </Button>
          <Button asChild variant="outline" className="h-12 w-12 px-0">
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Chamar no WhatsApp"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
