import { ArrowLeft, ArrowUpRight, List, RotateCcw, X } from 'lucide-react';
import {
  useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent,
} from 'react';
import { paperCitation } from '../editorial';
import { buildHashUrl } from '../state/AppContext';
import type { PaperRecord } from '../types';
import { createGalaxyLayout, galaxyGroups, type GalaxyLayout, type GalaxyMode, type Position } from './literatureGalaxyLayout';
import type { createGalaxyScene } from './literatureGalaxyScene';
import './LiteratureGalaxy.css';

type Scene = NonNullable<ReturnType<typeof createGalaxyScene>>;
type Graphics = 'static' | 'webgl' | 'reduced' | 'unavailable';
const modeNames: Record<GalaxyMode, string> = { fields: '研究领域', teams: '研究团队' };
const modes: GalaxyMode[] = ['fields', 'teams'];
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const paperUrl = (paper: PaperRecord) => buildHashUrl('paper', { paperKey: paper.zoteroKey });

function pointStyle([x, y]: Position, color: string): CSSProperties {
  return { left: `${50 + x * 50}%`, top: `${50 - y * 50}%`, '--lg-tint': color } as CSSProperties;
}

function drawStatic(canvas: HTMLCanvasElement, layout: GalaxyLayout, width: number, height: number, light: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (!light) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
  }
  const { positions, colors, sizes, strength } = layout.dust;
  for (let i = 0; !light && i < strength.length; i++) {
    const offset = i * 3;
    const x = width * (0.5 + positions[offset] * 0.5);
    const y = height * (0.5 - positions[offset + 1] * 0.5);
    if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;
    const radius = sizes[i] * 0.43;
    const tint = `${Math.round(colors[offset] * 255)},${Math.round(colors[offset + 1] * 255)},${Math.round(colors[offset + 2] * 255)}`;
    const opacity = Math.min(0.72, strength[i] * 2.6);
    if (radius > 2) {
      const haze = ctx.createRadialGradient(x, y, 0, x, y, radius);
      haze.addColorStop(0, `rgba(${tint},${opacity})`);
      haze.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = haze;
    } else {
      ctx.fillStyle = `rgba(${tint},${opacity})`;
    }
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.23;
  for (const [from, to] of layout.edges) {
    const start = layout.papers[from];
    const end = layout.papers[to];
    ctx.strokeStyle = start.group.color;
    ctx.beginPath();
    ctx.moveTo(width * (0.5 + start.position[0] * 0.5), height * (0.5 - start.position[1] * 0.5));
    ctx.lineTo(width * (0.5 + end.position[0] * 0.5), height * (0.5 - end.position[1] * 0.5));
    ctx.stroke();
  }
}

function positionNode(node: HTMLElement, x: number, y: number) {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
}

export function LiteratureGalaxy({ initialMode = 'fields' }: { initialMode?: GalaxyMode }) {
  const [mode, setMode] = useState(initialMode);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [graphics, setGraphics] = useState<Graphics>('static');
  const [listOpen, setListOpen] = useState(false);
  const [inspected, setInspected] = useState<PaperRecord | null>(null);
  const [activeNode, setActiveNode] = useState('');
  const [dragging, setDragging] = useState(false);
  const descriptionId = useId();
  const listId = useId();
  const layout = useMemo(() => createGalaxyLayout(mode, selectedId), [mode, selectedId]);
  const groups = galaxyGroups[mode];
  const selected = groups.find((group) => group.id === selectedId);
  const defaultNode = selected?.papers[0]?.zoteroKey ?? `group-${groups[0]?.id}`;
  const active = activeNode || defaultNode;
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const staticRef = useRef<HTMLCanvasElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listButtonRef = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<string | null>(null);
  const suppressClick = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; pitch: number; yaw: number; moved: boolean } | null>(null);
  const desired = useRef({ pitch: 0, yaw: 0 });
  const layoutRef = useRef(layout);
  const requestFrame = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    layoutRef.current = layout;
    requestFrame.current();
    const key = focusTarget.current;
    if (!key) return;
    focusTarget.current = null;
    graphRef.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }, [layout]);

  useLayoutEffect(() => {
    if (listOpen) listRef.current?.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true });
  }, [listOpen]);

  useEffect(() => {
    const stage = stageRef.current!;
    const host = hostRef.current!;
    const poster = staticRef.current!;
    const graph = graphRef.current!;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let scene: Scene | null = null;
    let frame = 0;
    let generation = 0;
    let visible = true;
    let shown = false;
    let lastLayout: GalaxyLayout | null = null;
    let pitch = 0;
    let yaw = 0;
    let roll = 0;
    let frameTime = 0;
    let scroll = 0;
    let usesPageScroll = false;

    const isLight = () => document.documentElement.dataset.theme === 'light';

    function updateStatic(next: GalaxyLayout) {
      drawStatic(poster, next, width, height, isLight());
      graph.querySelectorAll<HTMLElement>('[data-star-index]').forEach((node) => {
        const [x, y] = next.papers[Number(node.dataset.starIndex)].position;
        positionNode(node, width * (0.5 + x * 0.5), height * (0.5 - y * 0.5));
      });
      graph.querySelectorAll<HTMLElement>('[data-cluster-index]').forEach((node) => {
        const [x, y] = next.clusters[Number(node.dataset.clusterIndex)].position;
        positionNode(node, width * (0.5 + x * 0.5), height * (0.5 - y * 0.5));
        node.style.removeProperty('opacity');
      });
    }

    function render(time: number) {
      frame = 0;
      if (!width || !height) return;
      const next = layoutRef.current;
      if (!scene) {
        if (next !== lastLayout) updateStatic(next);
        lastLayout = next;
        return;
      }
      if (!visible || document.hidden) return;
      if (next !== lastLayout) scene.setLayout(next);
      lastLayout = next;
      const targetPitch = desired.current.pitch + scroll * 1.23;
      const targetYaw = desired.current.yaw - scroll * 0.31;
      const targetRoll = scroll * 0.32;
      const elapsed = time - frameTime;
      const approach = 1 - Math.exp(-(elapsed > 350 ? 16 : clamp(elapsed, 16, 120)) / 74);
      frameTime = time;
      pitch += (targetPitch - pitch) * approach;
      yaw += (targetYaw - yaw) * approach;
      roll += (targetRoll - roll) * approach;
      let progress: number;
      try {
        const disperse = clamp((scroll - .24) / .76, 0, 1);
        progress = scene.draw(time, pitch, yaw, roll, disperse, isLight());
      } catch (error) {
        console.warn('Literature galaxy could not render WebGL.', error);
        showStatic('unavailable');
        return;
      }

      graph.querySelectorAll<HTMLElement>('[data-star-index]').forEach((node) => {
        const { x, y } = scene!.projectStar(Number(node.dataset.starIndex));
        positionNode(node, x, y);
      });
      graph.querySelectorAll<HTMLElement>('[data-cluster-index]').forEach((node) => {
        const point = next.clusters[Number(node.dataset.clusterIndex)].position;
        const { x, y } = scene!.project(point);
        positionNode(node, x, y);
        node.style.opacity = String(clamp(progress * 2 - 0.62, 0.12, 1));
      });
      if (!shown) {
        shown = true;
        setGraphics('webgl');
      }
      if (progress < 1 || Math.abs(targetPitch - pitch) + Math.abs(targetYaw - yaw) + Math.abs(targetRoll - roll) > 0.001) {
        schedule();
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function onScroll() {
      if (!height) return;
      const top = stage.getBoundingClientRect().top;
      // Keep the initial composition front-facing until the page moves toward the next section.
      const start = Math.min(window.innerHeight * 0.23, top + window.scrollY);
      const next = clamp((start - top) / (height * 0.80), 0, 1);
      if (next === scroll) return;
      scroll = next;
      schedule();
    }

    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!width || !height) return;
      lastLayout = null;
      if (scene) scene.resize(width, height);
      else updateStatic(layoutRef.current);
      onScroll();
      schedule();
    }

    function showStatic(reason: Graphics) {
      scene?.dispose();
      scene = null;
      shown = false;
      if (usesPageScroll) {
        window.removeEventListener('scroll', onScroll);
        usesPageScroll = false;
      }
      setGraphics(reason);
      if (width && height) updateStatic(layoutRef.current);
      lastLayout = layoutRef.current;
    }

    async function startGraphics() {
      const attempt = ++generation;
      if (preference.matches) {
        showStatic('reduced');
        return;
      }
      try {
        const { createGalaxyScene: mountScene } = await import('./literatureGalaxyScene');
        if (attempt !== generation) return;
        scene = mountScene(host, layoutRef.current, () => showStatic('unavailable'));
        if (!scene) {
          showStatic('unavailable');
          return;
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        usesPageScroll = true;
        resize();
      } catch (error) {
        if (attempt !== generation) return;
        console.warn('Literature galaxy could not initialize WebGL.', error);
        showStatic('unavailable');
      }
    }

    const themeObserver = new MutationObserver(() => {
      if (!scene && width && height) updateStatic(layoutRef.current);
      schedule();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    intersection.observe(stage);
    requestFrame.current = schedule;
    document.addEventListener('visibilitychange', schedule);
    preference.addEventListener('change', startGraphics);
    resize();
    void startGraphics();

    return () => {
      generation++;
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      window.removeEventListener('scroll', onScroll);
      preference.removeEventListener('change', startGraphics);
      scene?.dispose();
      requestFrame.current = () => {};
    };
  }, []);

  function resetView() {
    desired.current = { pitch: 0, yaw: 0 };
    requestFrame.current();
  }

  function chooseMode(next: GalaxyMode) {
    if (mode === next) return;
    setMode(next);
    setSelectedId(null);
    setActiveNode('');
    setInspected(null);
    resetView();
  }

  function drill(id: string, keyboard: boolean) {
    const first = groups.find((group) => group.id === id)?.papers[0];
    if (keyboard && first) focusTarget.current = first.zoteroKey;
    setSelectedId(id);
    setActiveNode(first?.zoteroKey ?? '');
    setInspected(null);
    resetView();
  }

  function goBack() {
    if (!selectedId) return;
    focusTarget.current = `group-${selectedId}`;
    setActiveNode(focusTarget.current);
    setSelectedId(null);
    setInspected(null);
    resetView();
  }

  function closeList() {
    setListOpen(false);
    listButtonRef.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && (listOpen || selectedId)) {
      event.preventDefault();
      if (listOpen) closeList();
      else goBack();
      return;
    }
    const node = (event.target as HTMLElement).closest<HTMLElement>('[data-node]');
    if (!node || listOpen || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Home' && graphics === 'webgl') {
      event.preventDefault();
      resetView();
      return;
    }
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    if (event.shiftKey && graphics === 'webgl') {
      desired.current = {
        pitch: clamp(desired.current.pitch + direction[1] * 0.15, -0.72, 0.72),
        yaw: clamp(desired.current.yaw + direction[0] * 0.15, -0.86, 0.86),
      };
      requestFrame.current();
      return;
    }
    const bounds = node.getBoundingClientRect();
    let closest: HTMLElement | undefined;
    let score = Infinity;
    graphRef.current?.querySelectorAll<HTMLElement>('[data-node]').forEach((candidate) => {
      if (candidate === node) return;
      const rect = candidate.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - bounds.left - bounds.width / 2;
      const dy = rect.top + rect.height / 2 - bounds.top - bounds.height / 2;
      const forward = dx * direction[0] + dy * direction[1];
      const sideways = Math.abs(dx * direction[1] - dy * direction[0]);
      if (forward <= 1) return;
      const cost = Math.hypot(dx, dy) + sideways * 1.8;
      if (cost < score) {
        score = cost;
        closest = candidate;
      }
    });
    closest?.focus({ preventScroll: true });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    if (graphics !== 'webgl' || listOpen || !event.isPrimary || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('[data-galaxy-control]')) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, ...desired.current, moved: false };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved) {
      if ((event.pointerType === 'touch' ? Math.abs(dx) : Math.hypot(dx, dy)) < 6) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.moved = true;
      setDragging(true);
      setInspected(null);
    }
    desired.current = {
      pitch: clamp(gesture.pitch + dy * 0.006, -0.72, 0.72),
      yaw: clamp(gesture.yaw + dx * 0.006, -0.86, 0.86),
    };
    requestFrame.current();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    suppressClick.current = drag.current.moved;
    drag.current = null;
    setDragging(false);
  }

  function choosePoint(event: MouseEvent<HTMLDivElement>) {
    if (event.detail === 0) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (listOpen || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = event.target as Element;
    if (target.closest('button,[data-galaxy-control]')) return;

    // Resolve overlapping tap targets by distance to the visible star, independent of DOM order.
    let nearest: HTMLAnchorElement | undefined;
    let distance = selected ? 20 : 15;
    graphRef.current?.querySelectorAll<HTMLAnchorElement>('.lg-star').forEach((star) => {
      const rect = star.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      const candidate = Math.hypot(dx, dy);
      if (candidate < distance) {
        nearest = star;
        distance = candidate;
      }
    });
    if (!nearest || nearest === target.closest('.lg-star')) return;
    event.preventDefault();
    event.stopPropagation();
    nearest.click();
  }

  const visibleGroups = selected ? [selected] : groups;
  const count = visibleGroups.reduce((total, group) => total + group.papers.length, 0);
  const note = selected?.independent ? '来自不同团队的论文' : '细线连接同组论文';

  return (
    <section className="literature-galaxy" aria-label="文献聚类" data-graphics={graphics} onKeyDown={onKeyDown}>
      <p id={descriptionId} className="lg-sr-only">
        每颗星对应一篇论文。方向键移动焦点，Enter 打开论文或展开聚类，Esc 返回。
        {graphics === 'webgl' && 'Shift 加方向键旋转星图，Home 重置视角。'}
      </p>
      <div
        className="lg-stage" ref={stageRef} data-dragging={dragging || undefined}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}
        onLostPointerCapture={endDrag} onPointerLeave={(event) => {
          if (drag.current && !drag.current.moved) endDrag(event);
        }}
        onClickCapture={choosePoint}
      >
        <canvas className="lg-poster" ref={staticRef} aria-hidden="true" />
        <div className="lg-scene" ref={hostRef} aria-hidden="true" />
        <div className="lg-graph" ref={graphRef} hidden={listOpen} data-expanded={Boolean(selected)} role="group" aria-label="论文星图" aria-describedby={descriptionId}>
          {layout.papers.map(({ paper, group, position, visible }, index) => visible && (
            <a
              key={paper.zoteroKey} className="lg-star" href={paperUrl(paper)} data-node={paper.zoteroKey}
              data-star-index={index} style={pointStyle(position, group.color)} tabIndex={active === paper.zoteroKey ? 0 : -1}
              aria-label={`${paper.titleZh}，${paper.year}`} onFocus={() => { setActiveNode(paper.zoteroKey); setInspected(paper); }}
              onBlur={() => setInspected(null)} onPointerEnter={(event) => {
                if (!drag.current?.moved && event.pointerType === 'mouse') setInspected(paper);
              }} onPointerLeave={(event) => {
                if (document.activeElement !== event.currentTarget) setInspected(null);
              }}
            />
          ))}
          {!selected && layout.clusters.map(({ group, position }, index) => (
            <button
              key={group.id} type="button" className="lg-cluster" data-node={`group-${group.id}`} data-cluster-index={index}
              tabIndex={active === `group-${group.id}` ? 0 : -1} style={pointStyle(position, group.color)}
              title={group.name} aria-label={`${group.name}，${group.papers.length} 篇论文，展开`}
              onFocus={() => setActiveNode(`group-${group.id}`)} onClick={(event) => drill(group.id, event.detail === 0)}
            >
              <span>{group.label}</span><small>{group.papers.length}</small>
            </button>
          ))}
        </div>

        {!listOpen && selected && (
          <div className="lg-breadcrumb" data-galaxy-control>
            <button className="lg-icon" type="button" aria-label="返回全部聚类" title="返回全部聚类" onClick={goBack}>
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <span>{selected.label}</span>
          </div>
        )}
        {listOpen && (
          <div className="lg-list" ref={listRef} id={listId} aria-label="文献列表" role="region">
            <header className="lg-list-header">
              <strong>{selected ? selected.label : '文献列表'}</strong>
              <button type="button" className="lg-icon" aria-label="关闭文献列表" onClick={closeList}>
                <X size={17} aria-hidden="true" />
              </button>
            </header>
            {visibleGroups.map((group) => (
              <div className="lg-list-group" key={group.id}>
                {!selected && <h3>{group.label} <small>{group.papers.length} 篇</small></h3>}
                <ul>
                  {group.papers.map((paper) => (
                    <li key={paper.zoteroKey}>
                      <a href={paperUrl(paper)}>
                        <span>{paper.titleZh}</span><small>{paperCitation(paper)}</small>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg-footer">
        <div className="lg-caption">
          {inspected && !listOpen ? (
            <><strong>{inspected.titleZh}</strong><span>{paperCitation(inspected)}</span></>
          ) : (
            <>
              <strong>{count} 篇论文{!selected && ` · ${groups.length} ${mode === 'fields' ? '个领域' : '组'}`}</strong>
              <span>{note}{graphics === 'webgl' && !listOpen && ' · 拖动旋转'}</span>
            </>
          )}
        </div>
        <div className="lg-controls">
          <div className="lg-mode" role="group" aria-label="聚类方式">
            {modes.map((value) => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => chooseMode(value)}>
                {modeNames[value]}
              </button>
            ))}
          </div>
          <div className="lg-actions">
            {!listOpen && graphics === 'webgl' && (
              <button className="lg-icon lg-reset" type="button" aria-label="重置视角" title="重置视角" onClick={resetView}>
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            )}
            <button
              className="lg-icon lg-list-toggle" type="button" ref={listButtonRef} aria-label="文献列表" title="文献列表"
              aria-expanded={listOpen} aria-controls={listOpen ? listId : undefined}
              onClick={() => { setInspected(null); setListOpen(!listOpen); }}
            >
              <List size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
