"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonth, monthLabel } from "../calc";
import { useGestao } from "../ui";

export function MonthPicker() {
  const { s, onMonth } = useGestao();
  return (
    <div className="months">
      <button type="button" className="icon-btn" aria-label="Mês anterior" onClick={() => onMonth(addMonth(s.month, -1))}><ChevronLeft size={18} /></button>
      <span aria-live="polite">{monthLabel(s.month)}</span>
      <button type="button" className="icon-btn" aria-label="Próximo mês" disabled={s.month >= s.today.slice(0, 7)} onClick={() => onMonth(addMonth(s.month, 1))}><ChevronRight size={18} /></button>
    </div>
  );
}
