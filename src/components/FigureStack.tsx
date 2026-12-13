import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { PaperFigure } from '../types';
import { FigurePreview } from './FigurePreview';
import './FigureStack.css';

interface FigureStackProps {
  figures: PaperFigure[];
  onOpen: (figure: PaperFigure) => void;
  index?: number;
  onIndexChange?: (index: number) => void;
}

export function FigureStack({ figures, onOpen, index, onIndexChange }: FigureStackProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = Math.max(0, Math.min(index ?? internalIndex, figures.length - 1));
  const figure = figures[activeIndex];
  if (!figure) return null;

  function select(nextIndex: number) {
    if (index === undefined) setInternalIndex(nextIndex);
    onIndexChange?.(nextIndex);
  }

  return (
    <div className="figure-stack">
      <div className={figures.length > 1 ? 'figure-stack-sheet is-stacked' : 'figure-stack-sheet'}>
        <FigurePreview key={figure.id} figure={figure} open={() => onOpen(figure)} eager showBoundary />
      </div>
      {figures.length > 1 && (
        <div className="figure-stack-pages" role="group" aria-label="论文插图切换">
          <button type="button" aria-label="上一张图" disabled={activeIndex === 0} onClick={() => select(activeIndex - 1)}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          {figures.map((item, itemIndex) => {
            const figureNumber = item.sourceAnchor.match(/(?:\bFig(?:ure)?\.?|图)\s*([A-Za-z]?\d+[a-z]?)/i)?.[1];
            const label = figureNumber ? '图 ' + figureNumber : String(itemIndex + 1);
            return (
              <button
                key={item.id}
                type="button"
                aria-current={itemIndex === activeIndex ? 'true' : undefined}
                aria-label={'查看' + (figureNumber ? label : '第 ' + label + ' 张图')}
                onClick={() => select(itemIndex)}
              >
                {label}
              </button>
            );
          })}
          <button type="button" aria-label="下一张图" disabled={activeIndex === figures.length - 1} onClick={() => select(activeIndex + 1)}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
