"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GestaoApp } from "@/gestao/GestaoApp";
import type { Snapshot } from "@/gestao/types";
import * as api from "./actions";

export function GestaoClient({ data }: { data: Snapshot }) {
  const router = useRouter();

  // Dois aparelhos em uso: atualiza ao voltar para a aba e a cada minuto.
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return (
    <GestaoApp
      data={data}
      api={api}
      logo="/logor.png"
      onMonth={(m) => router.push(`/gestao?mes=${m}${location.hash}`, { scroll: false })}
      signOut="/auth/signout"
      siteAdmin="/admin"
    />
  );
}
