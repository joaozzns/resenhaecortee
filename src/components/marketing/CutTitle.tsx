/** Título da home com o texto partido pela navalha (estilos em globals.css). */
export function CutTitle({ children }: { children: string }) {
  return (
    <span className="cut">
      <span className="cut-open-top">
        <span className="cut-half cut-top">{children}</span>
      </span>
      <span aria-hidden className="cut-open-bottom">
        <span className="cut-half cut-bottom">{children}</span>
      </span>
      <span aria-hidden className="cut-blade" />
    </span>
  );
}
