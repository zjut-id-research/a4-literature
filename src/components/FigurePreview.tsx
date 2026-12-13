import { Maximize2 } from 'lucide-react';
import { getFigureUrl } from '../config/assets';
import type { PaperFigure } from '../types';
import { GlossaryText } from './GlossaryText';
import { ReadingFormula } from './ReadingFormula';

export function FigurePreview({ figure, open, eager = false, showBoundary = false }: {
  figure: PaperFigure;
  open: () => void;
  eager?: boolean;
  showBoundary?: boolean;
}) {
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
        {figure.sourceAnchor && <small className="anchor-chip">
          {figure.tier === 'A_original_crop' ? '原图 · ' : figure.tier === 'B_concept_svg' ? '机制示意 · ' : '公式 · '}
          {figure.sourceAnchor}
        </small>}
        {showBoundary && figure.boundaryNote && <small><GlossaryText text={figure.boundaryNote} /></small>}
      </figcaption>
    </figure>
  );
}
