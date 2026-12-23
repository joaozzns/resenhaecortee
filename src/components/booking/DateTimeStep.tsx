"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { format, addDays, startOfToday } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "react-day-picker/style.css";
import type { DayAvailability, Slot } from "@/lib/booking/availability";
import { fmtBRT } from "@/lib/date";
import { cn } from "@/lib/utils";
import { StepTitle } from "./StepTitle";
import { TimeSlotPicker } from "./TimeSlotPicker";

const MAX_LEAD_DAYS = Number(
  process.env.NEXT_PUBLIC_BOOKING_MAX_LEAD_DAYS ?? 60
);

const noon = (ymd: string) => new Date(`${ymd}T12:00:00Z`);

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  // no-store: a agenda muda a cada marcação; nunca servir do cache do
  // navegador, senão um horário recém-ocupado aparece livre.
  const r = await fetch(url, { signal, cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

/**
 * Passo 3: dia e horário na mesma tela.
 *  - As próximas duas semanas vêm numa única consulta, então trocar de dia
 *    é instantâneo e dá para ver de cara o que está fechado ou cheio
 *  - Abre já no primeiro dia com vaga
 *  - Datas mais distantes ficam no calendário ("Outra data")
 */
export function DateTimeStep({
  barberId,
  durationMinutes,
  selectedDate,
  selectedTime,
  onSelectSlot,
  hideHeader = false,
}: {
  barberId: string;
  durationMinutes: number;
  selectedDate: string | null;
  selectedTime: string | null;
  onSelectSlot: (date: string, slot: Slot) => void;
  /** Oculta o título, usado ao reaproveitar no reagendamento. */
  hideHeader?: boolean;
}) {
  const [days, setDays] = useState<DayAvailability[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<string | null>(selectedDate);
  const [calendar, setCalendar] = useState(false);
  // Dias fora da régua, buscados sob demanda
  const [extra, setExtra] = useState<{ date: string; slots: Slot[] } | null>(null);
  const strip = useRef<HTMLOListElement>(null);

  const query = `barberId=${encodeURIComponent(barberId)}&durationMinutes=${durationMinutes}`;

  useEffect(() => {
    const ctrl = new AbortController();
    getJson<{ days: DayAvailability[] }>(
      `/api/availability/range?${query}`,
      ctrl.signal
    )
      .then((d) => {
        setDays(d.days);
        setFailed(false);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [query, attempt]);

  // Dia em exibição: o escolhido ou o primeiro com vaga
  const date =
    picked ?? days?.find((d) => d.slots.length > 0)?.date ?? days?.[0]?.date ?? null;
  const inStrip = days?.find((d) => d.date === date);
  const needsExtra = !!days && !!date && !inStrip;

  useEffect(() => {
    if (!needsExtra || !date) return;
    const ctrl = new AbortController();
    getJson<{ slots: Slot[] }>(
      `/api/availability?${query}&date=${date}`,
      ctrl.signal
    )
      .then((d) => setExtra({ date, slots: d.slots }))
      .catch((e) => {
        if (e.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [needsExtra, date, query, attempt]);

  // Traz o dia ativo para dentro da área visível da régua
  useEffect(() => {
    const list = strip.current;
    const el = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (list && el) list.scrollLeft = el.offsetLeft - 20;
  }, [date, days]);

  const closedWeekdays = useMemo(() => {
    const open = new Set<number>();
    days?.forEach((d) => !d.closed && open.add(noon(d.date).getUTCDay()));
    return days ? [0, 1, 2, 3, 4, 5, 6].filter((n) => !open.has(n)) : [];
  }, [days]);

  const slots = inStrip?.slots ?? (extra?.date === date ? extra?.slots : undefined);
  const today = startOfToday();
  const nextFree = days?.find(
    (d) => d.slots.length > 0 && (!date || d.date > date)
  );

  return (
    <div>
      {!hideHeader && (
        <StepTitle hint="Só aparecem os horários que estão livres.">
          Que dia e hora?
        </StepTitle>
      )}

      {failed ? (
        <div className={cn(!hideHeader && "mt-6")} role="alert">
          <p>Não deu para carregar a agenda. Confira sua internet.</p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
            className="mt-2 py-2 text-accent font-semibold underline underline-offset-4"
          >
            Carregar de novo
          </button>
        </div>
      ) : !days ? (
        <div className={cn(!hideHeader && "mt-6")} role="status">
          <span className="sr-only">Carregando horários…</span>
          <div className="pole pole-x h-2 w-full" aria-hidden />
        </div>
      ) : (
        <>
          <ol
            ref={strip}
            className={cn(
              "no-scrollbar relative flex gap-2 overflow-x-auto",
              !hideHeader && "mt-6 -mx-5 px-5 md:mx-0 md:px-0"
            )}
          >
            {days.map((d, i) => {
              const on = d.date === date;
              const full = d.slots.length === 0;
              const status = d.closed ? "fechado" : full ? "cheio" : null;
              return (
                <li key={d.date} className="shrink-0">
                  <button
                    type="button"
                    disabled={full}
                    aria-pressed={on}
                    aria-label={`${fmtBRT(noon(d.date), "EEEE, d 'de' MMMM")}${status ? `, ${status}` : ""}`}
                    onClick={() => {
                      setPicked(d.date);
                      setCalendar(false);
                    }}
                    className={cn(
                      "w-[4.25rem] h-[5.5rem] flex flex-col items-center justify-center rounded-[var(--radius-sm)] border transition-colors duration-150",
                      on && !full && "bg-foreground text-background border-foreground",
                      !on && !full && "border-border-strong hover:border-accent",
                      full && "border-border text-muted"
                    )}
                  >
                    <span className="text-sm leading-none">
                      {i === 0
                        ? "hoje"
                        : fmtBRT(noon(d.date), "EEE").replace(".", "")}
                    </span>
                    <span
                      className={cn(
                        "mt-1.5 text-2xl font-bold leading-none tabular-nums",
                        full && "font-medium"
                      )}
                    >
                      {fmtBRT(noon(d.date), "d")}
                    </span>
                    <span className="mt-1.5 text-xs leading-none">
                      {status ?? fmtBRT(noon(d.date), "MMM").replace(".", "")}
                    </span>
                  </button>
                </li>
              );
            })}
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => setCalendar((v) => !v)}
                aria-expanded={calendar}
                className="w-[4.25rem] h-[5.5rem] rounded-[var(--radius-sm)] border border-border-strong text-sm leading-tight text-accent hover:border-accent transition-colors"
              >
                Outra data
              </button>
            </li>
          </ol>

          {calendar && (
            <div className="mt-4 max-w-sm border border-border-strong bg-surface p-4">
              <DayPicker
                mode="single"
                locale={ptBR}
                selected={date ? new Date(`${date}T12:00:00`) : undefined}
                onSelect={(d) => {
                  if (!d) return;
                  setPicked(format(d, "yyyy-MM-dd"));
                  setCalendar(false);
                }}
                disabled={[
                  { before: today },
                  { after: addDays(today, MAX_LEAD_DAYS) },
                  { dayOfWeek: closedWeekdays },
                ]}
                showOutsideDays={false}
                weekStartsOn={1}
                classNames={dayPickerClasses}
                components={{ Chevron: NavChevron }}
              />
            </div>
          )}

          {date && (
            <div className="mt-8" aria-live="polite">
              <h2 className="mb-5 text-xl md:text-2xl font-bold first-letter:uppercase">
                {fmtBRT(noon(date), "EEEE, d 'de' MMMM")}
              </h2>
              {!slots ? (
                <div className="pole pole-x h-2 w-full" aria-hidden />
              ) : slots.length > 0 ? (
                <TimeSlotPicker
                  slots={slots}
                  selected={selectedDate === date ? selectedTime : null}
                  onSelect={(slot) => onSelectSlot(date, slot)}
                />
              ) : (
                <p className="text-foreground/80">
                  Nenhum horário livre nesse dia.{" "}
                  {nextFree && (
                    <button
                      type="button"
                      onClick={() => setPicked(nextFree.date)}
                      className="py-1 text-accent font-semibold underline underline-offset-4"
                    >
                      Ver {fmtBRT(noon(nextFree.date), "EEEE, dd/MM")}
                    </button>
                  )}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Setinhas de navegação entre meses. Usamos ícones lucide (currentColor) para
 * herdarem a cor do botão (foreground → accent no hover) e ficarem sempre
 * visíveis — sem isso o cliente não consegue avançar para o mês seguinte.
 */
function NavChevron({
  orientation,
}: {
  orientation?: "left" | "right" | "up" | "down";
}) {
  const Icon = orientation === "right" ? ChevronRight : ChevronLeft;
  return <Icon className="h-4 w-4" aria-hidden />;
}

/**
 * react-day-picker v9 aceita classNames por slot. Sobrescrevemos com
 * tokens da marca. Os data-attributes (selected/disabled/today) entram via
 * variants básicas — mantenho minimalista, leitura em primeiro lugar.
 *
 * Importante: sobrescrever um slot REMOVE a classe `rdp-*` padrão (e o CSS de
 * posicionamento que vem com ela). Por isso a barra de navegação e as setas
 * são posicionadas manualmente aqui — a `nav` fica sobreposta ao topo (mês
 * centralizado, setas nas pontas) e continua clicável.
 */
const dayPickerClasses: React.ComponentProps<typeof DayPicker>["classNames"] = {
  root: "[--rdp-cell-size:38px] text-foreground",
  months: "relative flex flex-col gap-4",
  month: "w-full",
  month_grid: "block w-full [&>thead]:block",
  month_caption: "flex items-center justify-center h-10 mb-2",
  caption_label:
    "font-display text-base capitalize text-foreground tracking-tight",
  nav: "absolute inset-x-0 top-0 z-10 flex h-10 items-center justify-between",
  button_previous:
    "grid place-items-center h-8 w-8 rounded-full border border-border text-foreground hover:border-accent hover:text-accent transition-colors aria-disabled:opacity-30 aria-disabled:pointer-events-none",
  button_next:
    "grid place-items-center h-8 w-8 rounded-full border border-border text-foreground hover:border-accent hover:text-accent transition-colors aria-disabled:opacity-30 aria-disabled:pointer-events-none",
  weekdays: "grid grid-cols-7 gap-1 text-center mb-1",
  weekday:
    "text-xs text-muted font-medium pb-2",
  weeks: "flex flex-col gap-1",
  week: "grid grid-cols-7 gap-1",
  day: "group/day aspect-square",
  day_button:
    "w-full h-full grid place-items-center rounded-full text-sm tabular-nums " +
    "text-foreground hover:bg-surface-2 transition-colors " +
    "group-data-[selected=true]/day:!bg-accent group-data-[selected=true]/day:!text-background " +
    "group-data-[today=true]/day:font-semibold group-data-[today=true]/day:text-accent " +
    "group-data-[disabled=true]/day:text-muted/40 group-data-[disabled=true]/day:hover:bg-transparent group-data-[disabled=true]/day:cursor-not-allowed",
  outside: "opacity-30",
  hidden: "hidden",
};
