import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getFigureUrl } from '../config/assets';
import type { PaperFigure } from '../types';
import { GlossaryScopeProvider, GlossaryText } from './GlossaryText';
import { FormulaSymbol, ReadingFormula } from './ReadingFormula';

const TIER_LABELS: Record<PaperFigure['tier'], string> = {
  A_original_crop: '原文图表', B_concept_svg: '机制示意', C_formula_card: '光学公式',
};

export function Lightbox({ figures, initialIndex, onClose }: { figures: PaperFigure[]; initialIndex: number; onClose: () => void }) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const figure = figures[index];
  const src = getFigureUrl(figure?.src ?? null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    close.current?.focus({ preventScroll: true });
    return () => element?.close();
  }, []);

  if (!figure) return null;

  function advance(step: number) {
    setZoomed(false);
    setIndex((current) => (current + step + figures.length) % figures.length);
  }

  return (
    <dialog ref={dialog} className="lightbox-dialog" aria-label="配图查看器" onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.target instanceof Element && event.target.closest('.glossary-popover')) return;
        if (figures.length <= 1 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        advance(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <div className="lightbox-topbar">
        <div className="button-row"><strong>{TIER_LABELS[figure.tier]}</strong><span className="anchor-chip">{figure.sourceAnchor}</span><span>{index + 1} / {figures.length}</span></div>
        <div className="button-row">
          {src && <button type="button" className="btn btn-icon" aria-label={zoomed ? '恢复原比例' : '放大图表'} aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>{zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}</button>}
          {figures.length > 1 && <>
            <button className="btn btn-icon" type="button" aria-label="上一张图" onClick={() => advance(-1)}><ChevronLeft size={18} /></button>
            <button className="btn btn-icon" type="button" aria-label="下一张图" onClick={() => advance(1)}><ChevronRight size={18} /></button>
          </>}
          <button type="button" className="btn btn-icon" ref={close} onClick={onClose} aria-label="关闭图表"><X size={19} /></button>
        </div>
      </div>
      <GlossaryScopeProvider scopeKey={String(index)}>
        <div className={'lightbox-stage' + (zoomed ? ' is-zoomed' : '')}>
          {src ? (
            <img src={src} alt={figure.caption} />
          ) : (
            <div className="lightbox-formula">
              <h3><GlossaryText text={figure.caption} /></h3>
              {figure.formulaLatex && <ReadingFormula latex={figure.formulaLatex} />}
              {Boolean(figure.formulaVariables?.length) && (
                <dl className="method-list">
                  {figure.formulaVariables?.map(({ symbol, meaning, unit }) => (
                    <div key={symbol}>
                      <dt><FormulaSymbol symbol={symbol} /></dt>
                      <dd><GlossaryText text={meaning} />{' · '}<GlossaryText text={unit} /></dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </div>
        <div className="lightbox-captionbar">
          {src && <strong><GlossaryText text={figure.caption} /></strong>}
          <p><GlossaryText text={figure.oneLineRead} /></p>
          <small><GlossaryText text={figure.boundaryNote} /></small>
        </div>
      </GlossaryScopeProvider>
    </dialog>
  );
}
