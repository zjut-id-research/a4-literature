import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Pin, PinOff, X } from 'lucide-react';
import { glossaryTerms } from '../dataLoader';
import { useApp } from '../state/AppContext';
import type { GlossaryTerm } from '../types';
import { countQuantities, HighlightedText } from './HighlightedText';

const surfaces = new Map<string, GlossaryTerm>();
for (const item of glossaryTerms) {
  for (const surface of [item.term, ...item.aliases].map((text) => text.trim().toLowerCase())) {
    if (surface.length >= 2 && !surfaces.has(surface)) surfaces.set(surface, item);
  }
}
const pattern = [...surfaces.keys()]
  .sort((a, b) => b.length - a.length)
  .map((surface) => {
    const escaped = surface.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    return /^[A-Za-z0-9\s\-/().]+$/.test(surface)
      ? '(?<![A-Za-z0-9])' + escaped + '(?![A-Za-z0-9])'
      : escaped;
  })
  .join('|');

interface PopoverState {
  term: GlossaryTerm;
  anchor: HTMLElement;
  rect: DOMRect;
  pinned: boolean;
}
interface GlossaryScope {
  claimedBy: Map<string, string>;
  active: PopoverState | null;
  popoverId: string;
  request: (term: GlossaryTerm, anchor: HTMLElement, pinned: boolean) => void;
  leave: () => void;
  close: (returnFocus?: boolean) => void;
}

const GlossaryContext = createContext<GlossaryScope | null>(null);
const MOBILE_QUERY = '(max-width: 767px)';

export function GlossaryScopeProvider({ scopeKey, children }: { scopeKey: string; children: ReactNode }) {
  const [active, setActive] = useState<PopoverState | null>(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  const openTimer = useRef<number>();
  const closeTimer = useRef<number>();
  const popover = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const { glossaryEnabled } = useApp();

  // The same instance can claim its term again during StrictMode's second render.
  const claims = useRef({ scopeKey, map: new Map<string, string>() });
  if (claims.current.scopeKey !== scopeKey) claims.current = { scopeKey, map: new Map() };

  function cancelTimers() {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }
  function close(returnFocus = false) {
    cancelTimers();
    if (returnFocus) active?.anchor.focus({ preventScroll: true });
    setActive(null);
  }
  function request(term: GlossaryTerm, anchor: HTMLElement, pinned: boolean) {
    cancelTimers();
    function open() {
      const rect = anchor.getBoundingClientRect();
      setActive((previous) => (!pinned && previous?.pinned ? previous : { term, anchor, rect, pinned }));
    }
    if (pinned) open();
    else openTimer.current = window.setTimeout(open, 120);
  }
  function leave() {
    cancelTimers();
    closeTimer.current = window.setTimeout(
      () => setActive((previous) => (previous?.pinned ? previous : null)),
      175,
    );
  }

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!glossaryEnabled) {
      cancelTimers();
      setActive(null);
    }
    return cancelTimers;
  }, [scopeKey, glossaryEnabled]);

  useEffect(() => {
    if (!active) return;
    function onPointer(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest('.glossary-popover, .glossary-term'))
        close();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close(active?.pinned);
    }
    function onMove() {
      setActive((previous) => {
        if (!previous?.pinned || !previous.anchor.getClientRects().length) return null;
        return { ...previous, rect: previous.anchor.getBoundingClientRect() };
      });
    }
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
    };
  }, [active]);

  useEffect(() => {
    if (active?.pinned) popover.current?.focus({ preventScroll: true });
  }, [active?.term.id, active?.pinned]);

  const left = active ? Math.min(Math.max(active.rect.left, 12), window.innerWidth - 358 - 12) : 0;
  const above = active && active.rect.bottom + 270 > window.innerHeight && active.rect.top > 250;
  const position =
    active && !isMobile
      ? {
          left: Math.max(left, 12),
          ...(above
            ? { bottom: window.innerHeight - active.rect.top + 9 }
            : { top: Math.min(active.rect.bottom + 9, window.innerHeight - 170) }),
        }
      : undefined;

  return (
    <GlossaryContext.Provider
      value={{ claimedBy: claims.current.map, active, popoverId, request, leave, close }}
    >
      {children}
      {active &&
        glossaryEnabled &&
        createPortal(
          <div
            ref={popover}
            className={'glossary-popover' + (isMobile ? ' glossary-sheet-mobile' : '')}
            id={popoverId}
            role="dialog"
            tabIndex={-1}
            aria-label={active.term.term + ' · 术语解释'}
            style={position}
            onPointerEnter={cancelTimers}
            onPointerLeave={leave}
          >
            <div className="glossary-heading">
              <div>
                <strong>{active.term.term}</strong>
                <small>{active.term.english}</small>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-icon"
                  aria-label={active.pinned ? '取消固定术语' : '固定术语'}
                  aria-pressed={active.pinned}
                  onClick={() => (active.pinned ? close(true) : request(active.term, active.anchor, true))}
                >
                  {active.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                </button>
                <button
                  type="button"
                  className="btn btn-icon"
                  aria-label="关闭术语提示"
                  onClick={() => close(true)}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            <p>{active.term.plainExplain}</p>
            <div className="glossary-relevance">
              <strong>在智能眼镜中</strong>
              <p>{active.term.whyMattersForGlasses}</p>
            </div>
          </div>,
          document.body,
        )}
    </GlossaryContext.Provider>
  );
}

export function GlossaryText({ text, highlight = false }: { text: string; highlight?: boolean }) {
  const { glossaryEnabled } = useApp();
  const scope = useContext(GlossaryContext);
  const instanceId = useId();
  if (!text) return null;
  if (!glossaryEnabled || !scope || !pattern)
    return highlight ? <HighlightedText text={text} /> : <>{text}</>;

  const nodes: ReactNode[] = [];
  const seen = new Set<string>();
  let start = 0;
  let remaining = 2;

  function addText(end: number) {
    if (end <= start) return;
    const part = text.slice(start, end);
    nodes.push(highlight ? <HighlightedText key={'text-' + start} text={part} limit={remaining} /> : part);
    if (highlight && remaining > 0) remaining = Math.max(0, remaining - countQuantities(part));
  }

  for (const match of text.matchAll(new RegExp(pattern, 'giu'))) {
    const term = surfaces.get(match[0].toLowerCase());
    if (!term || seen.has(term.id)) continue;
    const owner = scope.claimedBy.get(term.id);
    if (owner && owner !== instanceId) continue;
    addText(match.index);
    start = match.index + match[0].length;
    seen.add(term.id);
    scope.claimedBy.set(term.id, instanceId);
    const open = scope.active?.term.id === term.id;
    nodes.push(
      <button
        type="button"
        key={term.id}
        className="glossary-term"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? scope.popoverId : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch' && !window.matchMedia(MOBILE_QUERY).matches)
            scope.request(term, event.currentTarget, false);
        }}
        onPointerLeave={scope.leave}
        onClick={(event) =>
          open && scope.active?.pinned ? scope.close() : scope.request(term, event.currentTarget, true)
        }
      >
        {match[0]}
      </button>,
    );
  }
  addText(text.length);
  return <>{nodes}</>;
}
