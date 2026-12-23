"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";

/** Cancela só quando a pessoa aperta o botão, nunca ao abrir o link. */
export async function cancelByToken(formData: FormData) {
  const token = String(formData.get("token") ?? "").trim();
  if (!token) redirect("/agendar/cancelar");

  const admin = createAdminClient();
  const { error } = await admin
    .from("appointments")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("cancel_token", token)
    .in("status", ["pending", "confirmed"])
    .gt("starts_at", new Date().toISOString());
  if (error) console.error("[cancelByToken]", error);

  redirect(
    `/agendar/cancelar?token=${encodeURIComponent(token)}${error ? "&erro=1" : ""}`
  );
}
