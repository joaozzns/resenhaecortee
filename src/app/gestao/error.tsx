"use client";

export default function GestaoError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeContent: "center", gap: 16, textAlign: "center", padding: 24 }}>
      <h1>Não deu para carregar o sistema</h1>
      <p>Verifique a internet e tente de novo. Se continuar, avise quem cuida do sistema.</p>
      <button type="button" onClick={reset} style={{ textDecoration: "underline", cursor: "pointer" }}>Tentar de novo</button>
    </main>
  );
}
