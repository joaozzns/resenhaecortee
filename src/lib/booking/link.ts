/** Monta links para /agendar já com as escolhas preenchidas. */
export function bookingHref(p: {
  services?: string[];
  barber?: string;
  date?: string;
  time?: string;
} = {}): string {
  const sp = new URLSearchParams();
  if (p.services?.length) sp.set("services", p.services.join(","));
  if (p.barber) sp.set("barber", p.barber);
  if (p.date) sp.set("date", p.date);
  if (p.time) sp.set("time", p.time);
  const q = sp.toString();
  return q ? `/agendar?${q}` : "/agendar";
}
