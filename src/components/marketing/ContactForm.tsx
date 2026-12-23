"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { whatsappHref } from "@/lib/site";

/**
 * Monta a mensagem e abre o WhatsApp da barbearia com o texto pronto.
 * Antes era um mailto:, que não faz nada em celular sem app de e-mail.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      action={() => {
        const text = `Olá! Aqui é ${name.trim()}. ${message.trim()}`;
        window.location.assign(whatsappHref(text));
      }}
      className="space-y-5"
    >
      <div>
        <Label htmlFor="name">Seu nome</Label>
        <Input
          id="name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="message">Mensagem</Label>
        <textarea
          id="message"
          required
          rows={4}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={
            "mt-1.5 w-full rounded-[var(--radius)] bg-surface border border-border px-4 py-3 text-base " +
            "text-foreground transition-colors duration-200 hover:border-border-strong " +
            "focus-visible:outline-none focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent"
          }
        />
      </div>
      <Button type="submit" size="lg" className="w-full sm:w-auto">
        Abrir no WhatsApp
      </Button>
    </form>
  );
}
