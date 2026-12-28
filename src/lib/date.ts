import { formatInTimeZone } from "date-fns-tz";
import { ptBR } from "date-fns/locale";

/**
 * Timezone canônico de exibição. O banco guarda TIMESTAMPTZ, então o valor
 * "verdadeiro" é UTC; renderizamos sempre em BRT (Brasil sem DST desde 2019).
 *
 * IMPORTANTE: nunca use `format(new Date(starts_at), 'HH:mm')` direto, pois
 * o resultado depende do TZ do runtime (Vercel = UTC, browser do user = local).
 * Use `fmtBRT(...)` sempre que exibir hora de TIMESTAMPTZ.
 */
export const BRT_TZ = "America/Sao_Paulo";

export function fmtBRT(date: Date | string, pattern: string): string {
  return formatInTimeZone(date, BRT_TZ, pattern, { locale: ptBR });
}

/** Data de hoje no Brasil, "YYYY-MM-DD" (o servidor roda em UTC). */
export const todayYmdBRT = () => fmtBRT(new Date(), "yyyy-MM-dd");

/** "hoje", "amanhã" ou "sexta, 26/12" a partir de "YYYY-MM-DD". */
export function relativeDay(ymd: string): string {
  const today = todayYmdBRT();
  const diff = Math.round(
    (Date.parse(`${ymd}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 864e5
  );
  if (diff === 0) return "hoje";
  if (diff === 1) return "amanhã";
  return fmtBRT(`${ymd}T12:00:00Z`, "EEEE, dd/MM").replace("-feira", "");
}
