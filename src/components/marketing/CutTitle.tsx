/**
 * Título da home partido pela navalha (estilos em globals.css). As linhas são
 * fixas para o fio cruzar sempre a mesma altura em qualquer tela.
 */
export function CutTitle({ lines }: { lines: readonly string[] }) {
  const text = lines.map((l) => (
    <span key={l} className="block whitespace-nowrap">
      {l}{" "}
    </span>
  ));
  return (
    <span className="cut">
      <span className="cut-open-top">
        <span className="cut-half cut-top">{text}</span>
      </span>
      <span aria-hidden className="cut-open-bottom">
        <span className="cut-half cut-bottom">{text}</span>
      </span>
      <span aria-hidden className="cut-blade" />
    </span>
  );
}
