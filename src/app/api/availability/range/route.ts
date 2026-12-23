import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAvailabilityRange, todayBR } from "@/lib/booking/availability";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  barberId: z
    .string()
    .refine((v) => v === "any" || /^[0-9a-f-]{36}$/i.test(v), "barberId inválido"),
  durationMinutes: z.coerce
    .number()
    .int()
    .min(15)
    .max(8 * 60)
    .refine((n) => n % 15 === 0, "duração deve ser múltiplo de 15"),
});

/** Quantos dias a régua do agendamento mostra de uma vez. */
const DAYS = 14;

export async function GET(req: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams)
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "params_invalidos" }, { status: 400 });
  }
  try {
    const days = await getAvailabilityRange({
      ...parsed.data,
      date: todayBR(),
      days: DAYS,
    });
    return NextResponse.json({ days });
  } catch (e) {
    console.error("[/api/availability/range]", e);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
