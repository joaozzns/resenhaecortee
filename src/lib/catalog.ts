import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** Serviços e barbeiros ativos, na ordem definida no painel. */
export const getCatalog = cache(async () => {
  const supabase = await createClient();
  const [services, barbers] = await Promise.all([
    supabase.from("services").select("*").eq("active", true).order("sort_order"),
    supabase.from("barbers").select("*").eq("active", true).order("sort_order"),
  ]);
  if (services.error) console.error("[getCatalog] serviços", services.error);
  if (barbers.error) console.error("[getCatalog] barbeiros", barbers.error);
  return { services: services.data ?? [], barbers: barbers.data ?? [] };
});
