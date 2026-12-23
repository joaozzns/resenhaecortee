import type { ReactNode } from "react";

export function StepTitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <header>
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-[-0.03em]">
        {children}
      </h1>
      {hint && <p className="mt-2 md:mt-3 text-foreground/70">{hint}</p>}
    </header>
  );
}
