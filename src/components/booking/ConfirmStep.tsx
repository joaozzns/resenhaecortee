"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/auth/PhoneInput";
import { createClient } from "@/lib/supabase/client";
import type { Service, Barber, BookingState } from "@/lib/booking/types";
import type { CurrentUser } from "@/lib/auth/helpers";
import { serviceLabel, totals } from "@/lib/booking/services";
import { formatBRL, formatDuration } from "@/lib/utils";
import { fmtBRT } from "@/lib/date";
import { StepTitle } from "./StepTitle";

const loggedSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escreva seu nome")
    .max(120, "Nome muito longo"),
  email: z.string().trim().email("Confira o e-mail, parece incompleto"),
  phone: z.string().min(14, "Coloque o celular com DDD"),
  notes: z.string().max(500).optional(),
  acceptTerms: z.boolean().refine((v) => v === true, "Marque para aceitar os termos"),
});

type LoggedForm = z.infer<typeof loggedSchema>;

export function ConfirmStep({
  state,
  services,
  barbers,
  user,
  onSuccess,
  onChangeTime,
}: {
  state: BookingState;
  services: Service[];
  barbers: Barber[];
  user: CurrentUser | null;
  onSuccess: (r: {
    id: string;
    cancelToken: string;
    barberId: string;
  }) => void;
  onChangeTime: () => void;
}) {
  const selectedServices = services.filter((s) =>
    state.serviceIds.includes(s.id)
  );
  const { cents, minutes } = totals(selectedServices);
  const barber =
    state.barberId && state.barberId !== "any"
      ? barbers.find((b) => b.id === state.barberId)
      : null;
  const startsAtDate = state.startsAtUtc ? new Date(state.startsAtUtc) : null;

  const loggedForm = useForm<LoggedForm>({
    resolver: zodResolver(loggedSchema),
    defaultValues: {
      name: user?.profile?.full_name ?? "",
      email: user?.email ?? "",
      phone: user?.profile?.phone ?? "",
      notes: "",
      acceptTerms: false,
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    /** O horário deixou de estar livre: a saída é escolher outro. */
    taken: boolean;
  } | null>(null);

  async function submit(values: LoggedForm) {
    if (!state.startsAtUtc) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceIds: state.serviceIds,
          barberId: state.barberId,
          startsAtUtc: state.startsAtUtc,
          client: {
            name: values.name,
            email: values.email,
            phone: values.phone,
          },
          notes: values.notes || undefined,
          acceptTerms: values.acceptTerms,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setSubmitError({
          message:
            res.status === 409
              ? json.error
              : "Não deu para marcar agora. Tente de novo ou chame no WhatsApp.",
          taken: res.status === 409,
        });
        return;
      }
      onSuccess({
        id: json.appointment.id,
        cancelToken: json.appointment.cancelToken,
        barberId: json.appointment.barberId,
      });
    } catch {
      setSubmitError({
        message: "Sem conexão. Confira sua internet e tente de novo.",
        taken: false,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <StepTitle>Confira e confirme</StepTitle>

      <div className="mt-6 md:mt-8 grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        <aside className="lg:col-span-5 lg:order-2 lg:sticky lg:top-32 bg-foreground text-background p-6 md:p-7 torn">
          {startsAtDate && (
            <p className="text-2xl md:text-3xl font-bold leading-tight tracking-[-0.02em]">
              <span className="block first-letter:uppercase">
                {fmtBRT(startsAtDate, "EEEE, d 'de' MMMM")}
              </span>
              às {fmtBRT(startsAtDate, "HH:mm")}
            </p>
          )}
          <p className="mt-2 text-background/75">
            {barber ? `Com ${barber.name}` : "Com o barbeiro que estiver livre"}
            , {formatDuration(minutes)}
          </p>
          <button
            type="button"
            onClick={onChangeTime}
            className="mt-1 py-1.5 text-sm font-semibold underline underline-offset-4 decoration-background/40 hover:decoration-background"
          >
            Trocar horário
          </button>
          <ul className="mt-4 pt-4 border-t border-dashed border-background/40 space-y-2">
            {selectedServices.map((s) => (
              <li key={s.id} className="flex justify-between gap-4">
                <span>{serviceLabel(s.name).name}</span>
                <span className="tabular-nums">{formatBRL(s.price_cents)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 pt-4 border-t border-dashed border-background/40 flex items-end justify-between">
            <span className="text-background/75">Total</span>
            <span className="text-3xl font-bold tabular-nums tracking-[-0.02em]">
              {formatBRL(cents)}
            </span>
          </p>
        </aside>

        <div className="lg:col-span-7 lg:order-1">
          <BookingForm
            form={loggedForm}
            onSubmit={submit}
            submitting={submitting}
            user={user}
            error={
              submitError && (
                <div
                  role="alert"
                  className="border border-danger bg-danger/15 p-4"
                >
                  <p>{submitError.message}</p>
                  {submitError.taken && (
                    <button
                      type="button"
                      onClick={onChangeTime}
                      className="mt-1 py-1 font-semibold text-accent underline underline-offset-4"
                    >
                      Escolher outro horário
                    </button>
                  )}
                </div>
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Sub: formulário de agendamento (visitante ou logado)
// ============================================================================

function BookingForm({
  form,
  onSubmit,
  submitting,
  user,
  error,
}: {
  form: ReturnType<typeof useForm<LoggedForm>>;
  onSubmit: (v: LoggedForm) => void;
  submitting: boolean;
  user: CurrentUser | null;
  error: React.ReactNode;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <p className="text-foreground/75">
          {user ? (
            <>
              Agendando como{" "}
              <strong className="text-foreground">
                {user.profile?.full_name ?? user.email}
              </strong>
              .{" "}
              <button
                type="button"
                onClick={async () => {
                  await createClient().auth.signOut();
                  // Recarrega como visitante mantendo a seleção (search params).
                  window.location.reload();
                }}
                className="text-accent hover:underline"
              >
                não é você?
              </button>
            </>
          ) : (
            <>
              Não precisa de conta.{" "}
              <Link
                href="/entrar"
                className="text-accent underline underline-offset-4 decoration-accent/40"
              >
                Já tenho uma, entrar
              </Link>
            </>
          )}
      </p>

      <div className="grid md:grid-cols-2 gap-4">
        <Field id="name" label="Nome" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </Field>
        <Field id="phone" label="Celular" error={errors.phone?.message}>
          <PhoneInput
            id="phone"
            aria-invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
      </div>
      <Field id="email" label="E-mail" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </Field>

      <Field id="notes" label="Observações (opcional)" error={errors.notes?.message}>
        <textarea
          id="notes"
          rows={2}
          maxLength={500}
          placeholder="Algo que o barbeiro precise saber"
          className="w-full rounded-[var(--radius)] bg-surface border border-border px-4 py-3 text-base md:text-sm focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent focus-visible:outline-none"
          {...register("notes")}
        />
      </Field>

      <Terms register={register} error={errors.acceptTerms?.message} />

      {error}

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        )}
        Confirmar agendamento
      </Button>
    </form>
  );
}

// ============================================================================
// Sub-helpers
// ============================================================================

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p className="mt-1.5 text-sm text-[#E58A73]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function Terms({ register, error }: { register: any; error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 text-sm cursor-pointer">
        <input
          type="checkbox"
          {...register("acceptTerms")}
          className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
        />
        <span className="text-foreground/85">
          Aceito os{" "}
          <Link href="/termos" target="_blank" className="text-accent hover:underline">
            termos
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" target="_blank" className="text-accent hover:underline">
            política de privacidade
          </Link>
          .
        </span>
      </label>
      {error && (
        <p className="mt-1.5 text-sm text-[#E58A73]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
