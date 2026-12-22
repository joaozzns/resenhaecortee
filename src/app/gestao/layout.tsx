import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "@/gestao/gestao.css";

const font = Inter({ variable: "--font-gestao", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Gestão", robots: { index: false, follow: false } };

export default function GestaoLayout({ children }: { children: ReactNode }) {
  return <div className={font.variable}>{children}</div>;
}
