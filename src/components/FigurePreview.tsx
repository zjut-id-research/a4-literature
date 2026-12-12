import { Maximize2 } from 'lucide-react';
import { getFigureUrl } from '../config/assets';
import type { PaperFigure } from '../types';

export function FigurePreview({ figure, open, eager = false }: { figure: PaperFigure; open: () => void; eager?: boolean }) {
  const src = getFigureUrl(figure.src);
  return (
    <figure className="figure-preview">
      <button type="button" className="figure-image" onClick={open} aria-label={'放大查看 ' + figure.caption}>
        {src ? <img src={src} loading={eager ? 'eager' : 'lazy'} alt={figure.caption} /> : <span className="mono">{figure.formulaLatex || figure.caption}</span>}
        <span className="figure-zoom"><Maximize2 size={17} aria-hidden="true" /> 放大</span>
      </button>
      <figcaption>
        <strong>{figure.caption}</strong>
        <span>{figure.oneLineRead}</span>
        {figure.sourceAnchor && <small className="anchor-chip">{figure.sourceAnchor}</small>}
      </figcaption>
    </figure>
  );
}
