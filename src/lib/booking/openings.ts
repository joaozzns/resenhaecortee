import "server-only";
import { cache } from "react";
import { getAvailabilityRange, todayBR, type Slot } from "./availability";

export type Opening = { date: string; slots: Slot[] };

/** Com menos vagas que isso no primeiro dia, mostra também o dia seguinte. */
const FEW = 3;

/**
 * Próximos dias com vaga (até 7 dias à frente) para um barbeiro, ou "any":
 * um dia, ou dois quando o primeiro está quase cheio. Vazio se não houver
 * vaga ou se a agenda não puder ser lida; o bloco simplesmente não aparece.
 */
export const getNextOpenings = cache(
  async (barberId: string, durationMinutes: number): Promise<Opening[]> => {
    try {
      const days = await getAvailabilityRange({
        barberId,
        date: todayBR(),
        days: 7,
        durationMinutes,
      });
      const free = days.filter((d) => d.slots.length > 0);
      return free
        .slice(0, (free[0]?.slots.length ?? 0) < FEW ? 2 : 1)
        .map(({ date, slots }) => ({ date, slots }));
    } catch (e) {
      console.error("[getNextOpenings]", e);
      return [];
    }
  }
);

/** Escolhe até n horários, preferindo os cheios (:00 e :30). */
export function pickSlots(slots: Slot[], n: number): Slot[] {
  const round = slots.filter((s) => /:(00|30)$/.test(s.time));
  return (round.length >= n ? round : slots).slice(0, n);
}
