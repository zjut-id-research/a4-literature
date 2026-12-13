import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, Plus, X } from 'lucide-react';
import { papersByKey } from '../dataLoader';
import { quickTakeaways } from '../editorial';
import { buildHashUrl, useApp } from '../state/AppContext';
import { CategoryBadge } from './Badges';
import { FigurePreview } from './FigurePreview';
import { GlossaryScopeProvider, GlossaryText } from './GlossaryText';
import { Lightbox } from './Lightbox';
import { DesignQuestion, getReadingBrief, PaperReadingBrief } from './PaperReadingBrief';
import { PdfDownloadButton } from './PdfDownloadButton';
import { coreReading, readingGroups } from '../data/coreReading';
import { ReadingMarkdown } from './CoreReadingContent';

export function QuickPeekDrawer() {
  const { route, quickPeekKey, quickPeekKeys, setQuickPeekKey, compareKeys, toggleCompareKey } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const scrollBody = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const paper = quickPeekKey ? papersByKey.get(quickPeekKey) : undefined;
  const opened = Boolean(paper);

  useEffect(() => {
    const element = dialog.current;
    if (!opened || !element) return;
    element.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => element.close();
  }, [opened]);

  useEffect(() => {
    setLightbox(null);
    scrollBody.current?.scrollTo(0, 0);
  }, [quickPeekKey]);

  if (!paper) return null;

  const current = quickPeekKeys.indexOf(paper.zoteroKey);
  const previous = current > 0 ? quickPeekKeys[current - 1] : null;
  const next = current >= 0 ? quickPeekKeys[current + 1] : null;
  const findingIndex = paper.figures.findIndex((figure) =>
    figure.placement?.section === 'finding' && Boolean(figure.src || figure.formulaLatex));
  const figureIndex = findingIndex >= 0 ? findingIndex : paper.figures.findIndex((figure) => Boolean(figure.src));
  const previewIndex = figureIndex >= 0 ? figureIndex : 0;
  const figure = paper.figures[previewIndex];
  const brief = getReadingBrief(paper);
  const reading = coreReading.get(paper.zoteroKey);
  const takeaways = brief ? [] : quickTakeaways(paper);
  const inCompare = compareKeys.includes(paper.zoteroKey);

  return (
    <dialog
      ref={dialog}
      className="peek-drawer"
      aria-labelledby="peek-title"
      onClose={(event) => {
        if (!event.currentTarget.open) setQuickPeekKey(null);
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (lightbox !== null) setLightbox(null);
        else setQuickPeekKey(null);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) setQuickPeekKey(null);
      }}
      onKeyDown={(event) => {
        if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('.glossary-popover'))) return;
        const direction = event.key === 'ArrowUp' ? previous : event.key === 'ArrowDown' ? next : null;
        if (lightbox === null && direction) {
          event.preventDefault();
          setQuickPeekKey(direction);
        }
      }}
    >
      <div className="peek-layout">
        <header className="peek-top">
          <span className="peek-label">文献速览</span>
          <div className="peek-navigation">
            {current >= 0 && (
              <span className="tabular">
                {current + 1} / {quickPeekKeys.length}
              </span>
            )}
            <button
              type="button"
              className="btn btn-icon"
              disabled={!previous}
              aria-label="上一篇（上方向键）"
              onClick={() => previous && setQuickPeekKey(previous)}
            >
              <ArrowUp size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-icon"
              disabled={!next}
              aria-label="下一篇（下方向键）"
              onClick={() => next && setQuickPeekKey(next)}
            >
              <ArrowDown size={16} aria-hidden="true" />
            </button>
            <button
              ref={closeButton}
              type="button"
              className="btn btn-icon"
              aria-label="关闭速览"
              onClick={() => setQuickPeekKey(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="peek-body" ref={scrollBody}>
          <div className="meta-line">
            <CategoryBadge categoryId={paper.categoryId} />
            {reading && <span className="core-reading-label">{readingGroups[reading.group]}</span>}
            <span>
              {paper.year} · {paper.itemType === 'preprint' ? '预印本 · ' : ''}
              {paper.venue}
            </span>
          </div>
          <GlossaryScopeProvider key={paper.zoteroKey} scopeKey={'peek-' + paper.zoteroKey}>
            <h2 id="peek-title" aria-label={paper.titleZh}><GlossaryText text={paper.titleZh} /></h2>
            {paper.titleZh !== paper.title && <p className="english-title">{paper.title}</p>}
            {reading ? (
              <ReadingMarkdown markdown={reading.preview} />
            ) : brief ? (
              <>
                <PaperReadingBrief paper={paper} brief={brief} />
                <DesignQuestion paper={paper} brief={brief} compact />
              </>
            ) : takeaways.length > 0 ? (
              <ul className="quick-takeaways">
                {takeaways.map((bullet) => <li key={bullet}><GlossaryText text={bullet} /></li>)}
              </ul>
            ) : (
              <p className="muted">本条目已收录书目信息和原版 PDF。研究方法与结论可在原文中查阅。</p>
            )}
            {figure && <FigurePreview figure={figure} open={() => setLightbox(previewIndex)} eager />}
            {lightbox !== null && (
              <Lightbox figures={paper.figures} initialIndex={lightbox} onClose={() => setLightbox(null)} />
            )}
          </GlossaryScopeProvider>
        </div>
        <footer className="peek-footer">
          <a
            href={buildHashUrl('paper', {
              paperKey: paper.zoteroKey,
              params: {
                back: route.page === 'library' ? window.location.hash : undefined,
              },
            })}
            className="btn btn-primary"
          >
              {reading || paper.oneLineTakeaway ? '阅读文献' : '条目详情'} <ArrowRight size={16} aria-hidden="true" />
          </a>
          <PdfDownloadButton key={paper.zoteroKey} paper={paper} />
          {paper.experiments.length > 0 && (
            <button
              type="button"
              className="btn"
              aria-pressed={inCompare}
              onClick={() => toggleCompareKey(paper.zoteroKey)}
            >
              {inCompare ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
              {inCompare ? '已加入对比' : '加入对比'}
            </button>
          )}
        </footer>
      </div>
    </dialog>
  );
}
