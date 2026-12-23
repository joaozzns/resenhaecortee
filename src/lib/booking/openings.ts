import "server-only";
import { cache } from "react";
import { getAvailabilityRange, todayBR, type Slot } from "./availability";

export type Opening = { date: string; slots: Slot[] };

/**
 * Primeiro dia com vaga (até 7 dias) para um barbeiro, ou para "any".
 * Devolve null se a agenda não puder ser lida: a página segue funcionando
 * e o bloco de horários simplesmente não aparece.
 */
export const getNextOpening = cache(
  async (barberId: string, durationMinutes: number): Promise<Opening | null> => {
    try {
      const days = await getAvailabilityRange({
        barberId,
        date: todayBR(),
        days: 7,
        durationMinutes,
      });
      const day = days.find((d) => d.slots.length > 0);
      return day ? { date: day.date, slots: day.slots } : null;
    } catch (e) {
      console.error("[getNextOpening]", e);
      return null;
    }
  }
);

/** Escolhe até n horários, preferindo os cheios (:00 e :30). */
export function pickSlots(slots: Slot[], n: number): Slot[] {
  const round = slots.filter((s) => /:(00|30)$/.test(s.time));
  return (round.length >= n ? round : slots).slice(0, n);
}
