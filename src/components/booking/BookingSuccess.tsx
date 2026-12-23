"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Service, Barber, BookingState } from "@/lib/booking/types";
import { serviceLabel, totals } from "@/lib/booking/services";
import { siteConfig, whatsappHref } from "@/lib/site";
import { formatBRL, formatDuration } from "@/lib/utils";
import { fmtBRT } from "@/lib/date";

/**
 * Horário marcado. Quem agenda sem conta só tem este momento para guardar o
 * link de cancelamento, então ele aparece com destaque e botão de copiar.
 */
export function BookingSuccess({
  appointmentId,
  cancelToken,
  barberId,
  state,
  services,
  barbers,
  loggedIn,
}: {
  appointmentId: string;
  cancelToken: string;
  /** Barbeiro gravado, que pode ter sido escolhido pelo sistema. */
  barberId: string;
  state: BookingState;
  services: Service[];
  barbers: Barber[];
  loggedIn: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const selected = services.filter((s) => state.serviceIds.includes(s.id));
  const { cents, minutes } = totals(selected);
  const startsAt = new Date(state.startsAtUtc!);
  const endsAt = new Date(state.endsAtUtc!);
  const barber = barbers.find((b) => b.id === barberId);
  const shortId = appointmentId.slice(0, 8).toUpperCase();
  const summary = selected.map((s) => serviceLabel(s.name).name).join(" + ");
  const cancelPath = `/agendar/cancelar?token=${cancelToken}`;

  const stamp = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calendarUrl = `https://www.google.com/calendar/render?${new URLSearchParams(
    {
      action: "TEMPLATE",
      text: `${summary} na ${siteConfig.name}`,
      dates: `${stamp(startsAt)}/${stamp(endsAt)}`,
      details: `Agendamento #${shortId}\nBarbeiro: ${barber?.name ?? "a definir"}\nTotal: ${formatBRL(cents)}`,
      location: siteConfig.address.full,
    }
  )}`;
  const waUrl = whatsappHref(
    `Olá! Marquei pelo site: ${summary}, ${fmtBRT(startsAt, "dd/MM 'às' HH:mm")}${barber ? ` com ${barber.name}` : ""}. Agendamento #${shortId}.`
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        new URL(cancelPath, window.location.origin).toString()
      );
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div aria-hidden className="pole pole-x h-2" />
      <h1 className="mt-8 text-5xl md:text-7xl font-extrabold tracking-[-0.035em]">
        Tá marcado.
      </h1>
      <p className="mt-5 text-xl md:text-2xl leading-snug">
        <strong className="block font-bold first-letter:uppercase">
          {fmtBRT(startsAt, "EEEE, d 'de' MMMM")}, às {fmtBRT(startsAt, "HH:mm")}
        </strong>
        {barber && `Com ${barber.name}`}
      </p>

      <dl className="mt-8 border-t border-border-strong">
        {[
          ["Serviço", summary],
          ["Duração", formatDuration(minutes)],
          ["Total", formatBRL(cents)],
          ["Endereço", siteConfig.address.full],
          ["Número", `#${shortId}`],
        ].map(([k, v]) => (
          <div
            key={k}
            className="py-3 border-b border-border-strong flex justify-between gap-6"
          >
            <dt className="text-foreground/65">{k}</dt>
            <dd className="text-right font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid sm:grid-cols-2 gap-3">
        <Button asChild className="h-12">
          <a href={calendarUrl} target="_blank" rel="noreferrer noopener">
            Salvar no Google Agenda
          </a>
        </Button>
        <Button asChild variant="outline" className="h-12">
          <a href={waUrl} target="_blank" rel="noreferrer noopener">
            Enviar no WhatsApp
          </a>
        </Button>
      </div>

      <div className="mt-10 bg-surface p-5 md:p-6">
        <h2 className="text-xl font-bold">Se precisar cancelar</h2>
        {loggedIn ? (
          <p className="mt-2 text-foreground/75">
            Você cancela ou troca o horário em{" "}
            <Link
              href="/minha-conta/agendamentos"
              className="text-accent underline underline-offset-4"
            >
              Meus agendamentos
            </Link>
            .
          </p>
        ) : (
          <>
            <p className="mt-2 text-foreground/75">
              Guarde este link. Ele só aparece agora e é por ele que você
              cancela sem precisar de conta.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button type="button" variant="outline" onClick={copy}>
                {copied ? "Link copiado" : "Copiar link"}
              </Button>
              <a
                href={cancelPath}
                className="py-2 text-foreground/75 underline underline-offset-4"
              >
                Abrir agora
              </a>
            </div>
          </>
        )}
      </div>

      <Link
        href="/"
        className="mt-8 inline-block py-2 text-accent underline underline-offset-4"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
