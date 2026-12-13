import { Maximize2 } from 'lucide-react';
import { getFigureUrl } from '../config/assets';
import type { PaperFigure } from '../types';
import { GlossaryText } from './GlossaryText';
import { ReadingFormula } from './ReadingFormula';

export function FigurePreview({ figure, open, eager = false }: { figure: PaperFigure; open: () => void; eager?: boolean }) {
  const src = getFigureUrl(figure.src);
  const formula = !src ? figure.formulaLatex : null;
  return (
    <figure className="figure-preview">
      <button type="button" className={'figure-image' + (formula ? ' figure-image-formula' : '')} onClick={open} aria-label={'放大查看 ' + figure.caption}>
        {src ? <img src={src} loading={eager ? 'eager' : 'lazy'} alt={figure.caption} />
          : formula ? <ReadingFormula latex={formula} /> : <span>{figure.caption}</span>}
        <span className="figure-zoom"><Maximize2 size={17} aria-hidden="true" /> 放大</span>
      </button>
      <figcaption>
        <strong><GlossaryText text={figure.caption} /></strong>
        <span><GlossaryText text={figure.oneLineRead} /></span>
        {figure.sourceAnchor && <small className="anchor-chip">{figure.sourceAnchor}</small>}
      </figcaption>
    </figure>
  );
}
