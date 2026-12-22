import { loadSnapshot } from "@/gestao/server";
import { GestaoClient } from "./GestaoClient";

export const dynamic = "force-dynamic";

export default async function GestaoPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { mes } = await searchParams;
  return <GestaoClient data={await loadSnapshot(typeof mes === "string" ? mes : undefined)} />;
}
