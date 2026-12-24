"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { addMinutes } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import { BRT_TZ } from "@/lib/date";
import { totals } from "@/lib/booking/services";
import { Stepper } from "./Stepper";
import { ServicePickerStep } from "./ServicePickerStep";
import { BarberPickerStep } from "./BarberPickerStep";
import { DateTimeStep } from "./DateTimeStep";
import { ConfirmStep } from "./ConfirmStep";
import { BookingSuccess } from "./BookingSuccess";
import { BookingSummaryBar } from "./BookingSummaryBar";
import {
  EMPTY_STATE,
  STEPS,
  type Service,
  type Barber,
  type StepId,
  type BookingState,
} from "@/lib/booking/types";
import type { CurrentUser } from "@/lib/auth/helpers";

/**
 * Orquestrador do fluxo. Mantém o estado em URL search params para suportar
 * refresh, deep-link e back/forward do browser.
 *
 * Search params:
 *   step=servicos|barbeiro|horario|confirmar
 *   service=<id>,<id>,...
 *   barber=any|<uuid>
 *   date=YYYY-MM-DD
 *   time=HH:MM
 */
export function BookingStepper({
  services,
  barbers,
  user,
}: {
  services: Service[];
  barbers: Barber[];
  user: CurrentUser | null;
}) {
  const pathname = usePathname();
  const params = useSearchParams();

  // ----- Hidrata o estado do search params -----
  const initialServices = useMemo(() => {
    // Aceita ?service=ID (singular, vindo do card da Home/serviços) ou plural
    const single = params.get("service");
    const csv = params.get("services");
    const ids = (csv ?? single ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return ids.filter((id) => services.some((s) => s.id === id));
  }, [params, services]);

  const initialBarber = useMemo(() => {
    const b = params.get("barber");
    if (!b) return null;
    if (b === "any") return "any";
    return barbers.some((x) => x.id === b) ? b : null;
  }, [params, barbers]);

  const [state, setState] = useState<BookingState>(() => {
    const date = params.get("date");
    const time = params.get("time");
    const base = {
      ...EMPTY_STATE,
      serviceIds: initialServices,
      barberId: initialBarber,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date ?? "") ? date : null,
    };
    // Reconstrói o horário vindo do link (home) ou de um refresh. A API
    // confere de novo se ele continua livre antes de gravar.
    if (
      base.date &&
      /^\d{2}:\d{2}$/.test(time ?? "") &&
      base.barberId &&
      initialServices.length > 0
    ) {
      const start = fromZonedTime(`${base.date}T${time}:00`, BRT_TZ);
      if (!Number.isNaN(start.getTime()) && start > new Date()) {
        const { minutes } = totals(
          services.filter((s) => initialServices.includes(s.id))
        );
        return {
          ...base,
          time,
          startsAtUtc: start.toISOString(),
          endsAtUtc: addMinutes(start, minutes).toISOString(),
        };
      }
    }
    return base;
  });

  /** Um passo só abre se os anteriores estiverem preenchidos. */
  const isOpen = useCallback(
    (id: StepId) => {
      if (id === "servicos") return true;
      if (state.serviceIds.length === 0) return false;
      if (id === "barbeiro") return true;
      if (!state.barberId) return false;
      if (id === "horario") return true;
      return !!state.startsAtUtc;
    },
    [state]
  );

  const [wanted, setWanted] = useState<StepId>(() => {
    const requested = params.get("step") as StepId | null;
    if (requested && STEPS.some((s) => s.id === requested)) return requested;
    // Sem passo na URL: vai direto para o primeiro que falta preencher
    if (initialServices.length === 0) return "servicos";
    if (!initialBarber) return "barbeiro";
    return state.startsAtUtc ? "confirmar" : "horario";
  });
  // Se o passo pedido depende de algo que falta, cai no último possível
  const step = useMemo<StepId>(() => {
    if (isOpen(wanted)) return wanted;
    return [...STEPS].reverse().find((s) => isOpen(s.id))!.id;
  }, [wanted, isOpen]);

  const [success, setSuccess] = useState<{
    id: string;
    cancelToken: string;
    barberId: string;
  } | null>(null);

  // ----- Sincroniza estado → URL, sem ida ao servidor -----
  const urlFor = useCallback(
    (id: StepId) => {
      const sp = new URLSearchParams();
      sp.set("step", id);
      if (state.serviceIds.length > 0)
        sp.set("services", state.serviceIds.join(","));
      if (state.barberId) sp.set("barber", state.barberId);
      if (state.date) sp.set("date", state.date);
      if (state.time) sp.set("time", state.time);
      return `${pathname}?${sp.toString()}`;
    },
    [state, pathname]
  );

  useEffect(() => {
    if (success) return;
    window.history.replaceState(null, "", urlFor(step));
  }, [urlFor, step, success]);

  // Voltar do celular volta um passo, em vez de sair do agendamento
  useEffect(() => {
    const onPop = () => {
      const id = new URLSearchParams(window.location.search).get("step");
      if (STEPS.some((s) => s.id === id)) setWanted(id as StepId);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ----- Derivações -----
  const selectedServices = services.filter((s) =>
    state.serviceIds.includes(s.id)
  );
  const totalDuration = totals(selectedServices).minutes;
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const reachedIds = STEPS.filter((s) => isOpen(s.id)).map((s) => s.id);

  // ----- Ações -----
  const goTo = useCallback(
    (id: StepId) => {
      window.history.pushState(null, "", urlFor(id));
      setWanted(id);
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [urlFor]
  );

  const next = useCallback(() => {
    // Barbeiro já escolhido (link "Agendar com…"): pula direto ao horário
    if (step === "servicos" && state.barberId) return goTo("horario");
    if (stepIndex < STEPS.length - 1) goTo(STEPS[stepIndex + 1].id);
  }, [step, stepIndex, state.barberId, goTo]);

  function toggleService(id: string) {
    setState((prev) => {
      const has = prev.serviceIds.includes(id);
      return {
        ...prev,
        serviceIds: has
          ? prev.serviceIds.filter((x) => x !== id)
          : [...prev.serviceIds, id],
        // Mudança de serviços invalida horário (duração mudou)
        time: null,
        startsAtUtc: null,
        endsAtUtc: null,
      };
    });
  }

  function selectBarber(id: string) {
    if (id !== state.barberId) {
      setState((p) => ({
        ...p,
        barberId: id,
        // Mudança de barbeiro invalida horário (slots de outro)
        date: null,
        time: null,
        startsAtUtc: null,
        endsAtUtc: null,
      }));
    }
    goTo("horario");
  }

  function selectSlot(date: string, slot: { time: string; startsAtUtc: string; endsAtUtc: string }) {
    setState((p) => ({
      ...p,
      date,
      time: slot.time,
      startsAtUtc: slot.startsAtUtc,
      endsAtUtc: slot.endsAtUtc,
    }));
  }

  function handleSuccess(result: {
    id: string;
    cancelToken: string;
    barberId: string;
  }) {
    setSuccess(result);
    // Limpa a URL: recarregar a página não pode levar a marcar de novo
    window.history.replaceState(null, "", pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ----- Render -----
  if (success) {
    return (
      <BookingSuccess
        appointmentId={success.id}
        cancelToken={success.cancelToken}
        barberId={success.barberId}
        state={state}
        services={services}
        barbers={barbers}
        loggedIn={!!user}
      />
    );
  }

  const canAdvance = stepIndex < STEPS.length - 1 && isOpen(STEPS[stepIndex + 1].id);

  const ctaLabel =
    step === "servicos"
      ? "Continuar"
      : step === "horario"
        ? "Revisar"
        : state.barberId
          ? "Ver horários"
          : null;

  return (
    <div className="space-y-6 md:space-y-10 pb-20">
      <Stepper current={step} reached={reachedIds} onJump={goTo} />

      {step === "servicos" && (
        <ServicePickerStep
          services={services}
          selected={state.serviceIds}
          onToggle={toggleService}
        />
      )}
      {step === "barbeiro" && (
        <BarberPickerStep
          barbers={barbers}
          selected={state.barberId}
          onSelect={selectBarber}
        />
      )}
      {step === "horario" && state.barberId && (
        <DateTimeStep
          barberId={state.barberId}
          durationMinutes={totalDuration}
          selectedDate={state.date}
          selectedTime={state.time}
          onSelectSlot={selectSlot}
        />
      )}
      {step === "confirmar" && (
        <ConfirmStep
          state={state}
          services={services}
          barbers={barbers}
          user={user}
          onSuccess={handleSuccess}
          onChangeTime={() => goTo("horario")}
        />
      )}

      {/* Na confirmação o resumo já está na própria tela */}
      {step !== "confirmar" && (
        <BookingSummaryBar
          services={selectedServices}
          canAdvance={canAdvance}
          ctaLabel={ctaLabel}
          onAdvance={next}
          onBack={stepIndex > 0 ? () => goTo(STEPS[stepIndex - 1].id) : undefined}
        />
      )}
    </div>
  );
}
