import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

// Fonte única do site — Syne. É variável (400–800), então uma só instância
// cobre corpo (peso normal) e títulos (bold). Arquivo local: carrega sem
// depender do Google Fonts no build e mantém os algarismos alinhados (lnum).
const syne = localFont({
  src: "../fonts/syne-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--font-syne",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Resenha e Corte, barbearia em Itabira",
    template: "%s | Resenha e Corte",
  },
  description:
    "Barbearia em Itabira/MG. Corte, barba, freestyle, luzes e nevou com horário marcado pelo site. Rua João Rodrigues Bragança, 33.",
  keywords: [
    "barbearia",
    "barbearia premium",
    "Itabira",
    "corte masculino",
    "barba",
    "agendamento online",
    "Resenha e Corte",
  ],
  authors: [{ name: "Resenha e Corte" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "Resenha e Corte",
    title: "Resenha e Corte, barbearia em Itabira",
    description:
      "O corte que define seu estilo. Veja os horários livres e marque pelo site.",
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resenha e Corte",
    description:
      "Barbearia em Itabira/MG. Veja os horários livres e marque pelo site.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0E0E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${syne.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
            },
          }}
        />
      </body>
    </html>
  );
}
