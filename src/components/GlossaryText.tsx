import { createContext, Fragment, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Pin, PinOff, X } from 'lucide-react';
import { glossaryTerms } from '../dataLoader';
import { useApp } from '../state/AppContext';
import { HighlightedText, splitFindingPhrases } from './HighlightedText';
import './reading-explanations.css';

interface Explanation {
  title: string;
  english?: string;
  description: string;
  relevance?: string;
}

const readerTerms: (Explanation & { aliases: string[] })[] = [
  {
    title: 'C 形缺口',
    aliases: [],
    description: '视力表上的圆环留了一个开口。参与者判断开口朝哪边，能辨认的开口越小，说明能分辨的细节越细。',
  },
  {
    title: '界面明暗搭配',
    aliases: [],
    description: '也叫对比极性。这里比较亮符号配暗底和暗符号配亮底。',
  },
  {
    title: 'HSB',
    aliases: [],
    description: 'HSB 用色相、饱和度和亮度设置描述颜色。这里的亮度百分比是设备设置值。',
  },
  {
    title: '色块大小',
    aliases: [],
    description: '色块占眼前视野的范围，用水平和垂直视角表示。同样大小的图案，离眼睛越近，占的视角越大。',
  },
  {
    title: '色轴',
    aliases: [],
    description: '描述颜色偏向的坐标。Li 等用 a′ 表示从偏绿到偏红的方向，用 b′ 表示从偏蓝到偏黄的方向。',
  },
  {
    title: '入瞳',
    english: 'Entrance pupil',
    aliases: [],
    description: '从被测头显那一侧看，光线进入测光仪的有效开口。把它放到设计眼位，测到的光更接近眼睛所在位置收到的光。',
  },
  {
    title: '非注意盲视',
    english: 'Inattentional blindness',
    aliases: [],
    description: '注意力集中在别的任务上时，可能漏掉进入视野的意外事件。驾驶视频研究以受试者是否对行人、红灯或前车事件按键回应作为观测指标。',
  },
  {
    title: '色调映射',
    english: 'Tone Mapping',
    aliases: ['Tone Mapping', '色调映射算法'],
    description: '重新分配图像里各部分的亮度，让有限亮度的屏幕尽量保留明暗层次和细节。',
    relevance: 'AROMA 比较了调整前后的静态图片，看在相同观感下能把显示亮度调低多少。',
  },
  {
    title: '加光对比度',
    english: 'Additive Contrast',
    aliases: ['Additive Contrast', '有效加光对比度'],
    description: '先把透过镜片的背景亮度分别加到显示的最亮与最暗处，再用两者相除。这个比值描述眼睛实际接收到的明暗反差。',
    relevance: '背景越亮，亮处和暗处的比值通常越接近 1，叠加的文字更容易被背景冲淡。',
  },
  {
    title: '对比度检测阈值',
    english: 'Contrast Detection Threshold',
    aliases: ['对比度阈值', '检测阈值'],
    description: '在指定观看条件下，刚能察觉明暗差异所需的最低对比度。它会随亮度和图案大小等条件改变。',
    relevance: 'AROMA 用它作为衡量对比度有多明显的参照。刚能察觉差异只是可见性的起点。',
  },
  {
    title: '超阈值对比度',
    english: 'Suprathreshold Contrast',
    aliases: ['超阈对比度', '超阈值感知对比度'],
    description: '超过刚能察觉的门槛的明暗差异。AROMA 用物理对比度除以检测阈值来表示它，结果为 1 时刚好达到检测门槛。',
    relevance: '这个比值可以比较不同亮度下的可见反差。要判断文字是否读得清、读得舒服，还需要做识读和体验测试。',
  },
  {
    title: 'castleCSF',
    aliases: [],
    description: '一种估计人眼对明暗或颜色变化有多敏感的模型。它会考虑亮度、图案粗细等观看条件。',
    relevance: 'AROMA 用模型估算当前亮度下刚能被眼睛察觉的最小明暗差异。',
  },
  {
    title: '环境光传感器',
    english: 'Ambient Light Sensor (ALS)',
    aliases: ['ALS'],
    description: '量测设备周围环境光的传感器。AROMA 用一个估计值代表透过镜片进入眼睛的平均环境光亮度。',
    relevance: '这个平均值用于调整整幅显示，单个传感器读数无法描述文字背后每个位置的亮度。',
  },
  {
    title: '恰可察觉差异',
    english: 'Just Noticeable Difference (JND)',
    aliases: ['JND', 'JND 尺度'],
    description: '在特定条件下，人刚能感觉到的最小变化量。这里把检测阈值作为一份，用物理对比度除以它。',
    relevance: '结果表示画面的物理对比度相当于检测阈值的多少倍。',
  },
  {
    title: 'C 字缺口视标',
    english: 'Landolt C',
    aliases: ['Landolt C', 'C 字视标', 'C 形视标', 'C 形缺口', 'C 字环'],
    description: '一个带缺口的圆环。研究用参与者能正确辨认缺口方向的最小尺寸来衡量细节辨认能力。',
    relevance: '这个任务提供了小细节能否看清的证据。连续阅读的速度和理解率需要用阅读任务测量。',
  },
  {
    title: '调制传递函数',
    english: 'Modulation Transfer Function (MTF)',
    aliases: ['MTF'],
    description: '衡量由粗到细的明暗条纹经过光学系统后，还能保留多少明暗反差。数值越低，条纹越难分开。',
    relevance: 'Read-AR 用它标定光学模糊的程度。细条纹的反差损失越多，细小笔画就越容易发糊。',
  },
  {
    title: '角分辨率',
    english: 'Pixels Per Degree (ppd)',
    aliases: ['ppd'],
    description: '眼前每一度视角里有多少像素。数值越高，同样大小的字可以用更多像素来画。',
  },
  {
    title: '每度视角的周期数',
    english: 'Cycles Per Degree (cpd)',
    aliases: ['cpd'],
    description: '眼前每一度视角里能排下几组明暗条纹。一组由一亮一暗组成，数值越大，条纹越细密。',
  },
  {
    title: '视疲劳问卷',
    english: 'Convergence Insufficiency Symptom Survey (CISS)',
    aliases: ['CISS'],
    description: '一组由参与者报告眼睛疲劳等症状的题目。Magic Leap 2 研究用的是修订版，分数越高表示报告的症状越多或越频繁。',
  },
  {
    title: '简版用户体验问卷',
    english: 'User Experience Questionnaire – Short (UEQ-S)',
    aliases: ['UEQ-S'],
    description: '请参与者评价使用是否方便、体验是否愉快等。Magic Leap 2 研究中，分数越高表示体验评价越好。',
  },
];

const surfaces = new Map<string, Explanation>();
for (const item of [
  ...readerTerms,
  ...glossaryTerms.map(({ term, english, aliases, plainExplain, whyMattersForGlasses }) => ({
    title: term, english, aliases, description: plainExplain, relevance: whyMattersForGlasses,
  })),
]) {
  for (const surface of [item.title, ...item.aliases]) {
    const normalized = surface.trim().toLowerCase();
    if (normalized.length >= 2 && !surfaces.has(normalized)) surfaces.set(normalized, item);
  }
}

const abstractSurfaces = new Map(surfaces);
for (const [title, description] of [
  ['字符感知亮度', '这篇论文用 HSB 颜色设置中的 B 值区分字色明暗。百分比表示软件设置，不能直接当作进入眼睛的光强。'],
  ['环境照度', '落在测量平面上的环境光有多少，用勒克斯（lx）表示。本研究在眼睛所在位置测量。'],
  ['MNREAD', '一种逐级减小字号、同时记录阅读用时和错误的阅读视力测试。这里借用它的流程测试汉字。'],
  ['阅读视力', '考虑读错的字数后，估计读者能读清多小的字。这里用 logMAR 表示，数值越小，能读的字越小。'],
  ['临界字号', '仍能保持最大阅读速度的最小字号。字再小，可能还认得出，但阅读速度会下降。'],
  ['最大阅读速度', '读者能达到的最快阅读速度。本文用五个字的朗读时间和正确率计算。'],
  ['交互作用', '一个因素的影响会随另一个因素变化。例如房间变亮时，较暗和较亮的绿字对字号的要求变化不同。'],
  ['背景未对齐', '虚拟色块比背后的实体色面小，二者边缘不重合，色块周围还能看到一圈背景。'],
  ['加光式 AR', '显示器的光和透过镜片的环境光一起进入眼睛。虚拟图形越暗，背后的实景就越明显。'],
  ['颜色外观', '人眼实际感受到的明暗、色相和鲜艳程度。同样的光放在不同背景上，看起来可能不同。'],
  ['颜色匹配', '调节一个参照色块，直到它与目标色块看起来相同，再记录调出的颜色。'],
  ['广义线性混合效应模型', '一种能同时估计实验条件影响和个体差异的统计模型，适合分析同一个人多次完成任务的数据。'],
  ['CIECAM16-UCS', '一种用三个坐标描述颜色的空间。三个方向分别表示明暗、红绿和黄蓝，坐标距离用来估计人眼感受到的色差。'],
  ['颜色诱导', '周围环境的颜色改变了中心色块看起来的颜色。'],
  ['线性相加模型', '把前景和背景各自的光学测量值直接相加，用来预测叠加后的颜色。'],
  ['暗色模式', '本文指在暗底上显示亮色符号。透视头显中的暗底仍能透出真实环境。'],
  ['视敏度', '分辨细小视觉细节的能力。本文让参与者辨认 C 形圆环的缺口方向。'],
  ['可用性', '用户对操作是否方便、体验是否良好的评价。研究通过问卷收集，与视力表成绩分开记录。'],
]) abstractSurfaces.set(title.toLowerCase(), { title, description });

function termPattern(dictionary: typeof surfaces) {
  return [...dictionary.keys()]
  .sort((a, b) => b.length - a.length)
  .map((surface) => {
    const escaped = surface.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return escaped.replace(/^[A-Za-z0-9]/, '(?<![A-Za-z0-9])$&')
      .replace(/[A-Za-z0-9]$/, '$&(?![A-Za-z0-9])');
  })
  .join('|');

}
const pattern = termPattern(surfaces);
const abstractPattern = termPattern(abstractSurfaces);

interface ActiveExplanation {
  explanation: Explanation;
  anchor: HTMLButtonElement;
  host: HTMLElement;
  pinned: boolean;
}

interface ExplanationControls {
  active: ActiveExplanation | null;
  id: string;
  open: (explanation: Explanation, anchor: HTMLButtonElement, pinned?: boolean) => void;
  previewOnHover: (explanation: Explanation, anchor: HTMLButtonElement) => void;
  leaveAnchor: (anchor: HTMLButtonElement) => void;
  dismissSoon: () => void;
  close: (returnFocus?: boolean) => void;
}

const ExplanationContext = createContext<ExplanationControls | null>(null);
const SHEET_QUERY = '(max-width: 767px)';
const EXPLANATION_OPEN = 'a4-explanation-open';

export function ExplanationScope({ children, disabled = false }: { children: ReactNode; disabled?: boolean }) {
  const [active, setActive] = useState<ActiveExplanation | null>(null);
  const timer = useRef<number>();
  const panel = useRef<HTMLDivElement>(null);
  const dismissedAnchor = useRef<HTMLButtonElement>();
  const id = useId();

  function keepOpen() {
    window.clearTimeout(timer.current);
  }

  function close(returnFocus = false) {
    dismissedAnchor.current = active?.anchor;
    keepOpen();
    setActive(null);
    if (returnFocus) active?.anchor.focus({ preventScroll: true });
  }

  function open(explanation: Explanation, anchor: HTMLButtonElement, pinned = false) {
    if (disabled) return;
    keepOpen();
    const host = anchor.closest<HTMLDialogElement>('dialog[open]') ?? document.body;
    const modals = document.querySelectorAll('dialog:modal');
    if (modals.length && modals[modals.length - 1] !== host) return;
    if (!pinned && anchor === dismissedAnchor.current) return;
    window.dispatchEvent(new CustomEvent(EXPLANATION_OPEN, { detail: id }));
    setActive((previous) => {
      if (!pinned && previous?.pinned && previous.anchor === anchor) return previous;
      return { explanation, anchor, host, pinned };
    });
  }

  function dismissSoon() {
    keepOpen();
    timer.current = window.setTimeout(() => {
      setActive((previous) => previous?.pinned ? previous : null);
    }, 180);
  }

  function previewOnHover(explanation: Explanation, anchor: HTMLButtonElement) {
    keepOpen();
    if (active?.pinned || anchor === dismissedAnchor.current) return;
    timer.current = window.setTimeout(() => open(explanation, anchor), 120);
  }

  function leaveAnchor(anchor: HTMLButtonElement) {
    if (anchor.matches(':focus-visible')) return;
    if (dismissedAnchor.current === anchor) dismissedAnchor.current = undefined;
    dismissSoon();
  }

  useEffect(() => {
    if (disabled) close();
    return keepOpen;
  }, [disabled]);

  useEffect(() => {
    function onOtherExplanation(event: Event) {
      if ((event as CustomEvent<string>).detail === id) return;
      keepOpen();
      setActive(null);
    }
    function onBlur(event: FocusEvent) {
      if (event.target === dismissedAnchor.current) dismissedAnchor.current = undefined;
    }
    window.addEventListener(EXPLANATION_OPEN, onOtherExplanation);
    window.addEventListener('focusout', onBlur);
    return () => {
      window.removeEventListener(EXPLANATION_OPEN, onOtherExplanation);
      window.removeEventListener('focusout', onBlur);
    };
  }, [id]);

  const host = active?.host;
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element || typeof element.showPopover !== 'function') return;
    // Keep the portal inside the owning dialog for modal focus and inertness.
    // The popover top layer lets it escape scroll containers and stacking contexts.
    element.setAttribute('popover', 'manual');
    element.showPopover();
    return () => {
      if (element.matches(':popover-open')) element.hidePopover();
      element.removeAttribute('popover');
    };
  }, [host, disabled]);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!active || !element) return;
    const { anchor, pinned } = active;

    function position() {
      if (!element) return;
      element.style.removeProperty('top');
      element.style.removeProperty('left');
      if (window.matchMedia(SHEET_QUERY).matches) return;
      const rect = anchor.getBoundingClientRect();
      const { width, height } = element.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const below = rect.bottom + 8;
      const above = rect.top - height - 8;
      const top = below + height > viewportHeight - 12 && above >= 12 ? above : below;
      element.style.top = Math.max(12, Math.min(top, viewportHeight - height - 12)) + 'px';
      element.style.left = Math.max(12, Math.min(rect.left, viewportWidth - width - 12)) + 'px';
    }

    function onPointer(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!element?.contains(event.target) && !anchor.contains(event.target)) close();
    }

    function onFocus(event: FocusEvent) {
      if (!(event.target instanceof Node)) return;
      if (!element?.contains(event.target) && !anchor.contains(event.target))
        setActive((previous) => previous === active ? null : previous);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      const target = event.target;
      if (target instanceof Element && target.closest('dialog[open]') !== anchor.closest('dialog[open]')) return;
      event.preventDefault();
      event.stopPropagation();
      close(pinned);
    }

    position();
    if (pinned) element.focus({ preventScroll: true });

    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) close();
    });
    visibility.observe(anchor);
    const size = new ResizeObserver(position);
    size.observe(element);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey, true);
    return () => {
      visibility.disconnect();
      size.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('focusin', onFocus);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [active, disabled]);

  return (
    <ExplanationContext.Provider value={{ active, id, open, previewOnHover, leaveAnchor, dismissSoon, close }}>
      {children}
      {active && !disabled && createPortal(
        <div
          ref={panel}
          className="glossary-popover reading-explanation"
          id={id}
          role="dialog"
          tabIndex={-1}
          aria-labelledby={id + '-title'}
          aria-describedby={id + '-description'}
          onPointerEnter={keepOpen}
          onPointerLeave={dismissSoon}
        >
          <div className="glossary-heading">
            <div>
              <strong id={id + '-title'}>{active.explanation.title}</strong>
              {active.explanation.english && <small>{active.explanation.english}</small>}
            </div>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-icon"
                aria-label={active.pinned ? '取消固定说明' : '固定说明'}
                aria-pressed={active.pinned}
                onClick={() => active.pinned ? close(true) : open(active.explanation, active.anchor, true)}
              >
                {active.pinned ? <PinOff size={14} /> : <Pin size={14} />}
              </button>
              <button type="button" className="btn btn-icon" aria-label="关闭说明" onClick={() => close(true)}>
                <X size={15} />
              </button>
            </div>
          </div>
          <p id={id + '-description'}>{active.explanation.description}</p>
          {active.explanation.relevance && (
            <div className="glossary-relevance">
              <strong>在智能眼镜中</strong>
              <p>{active.explanation.relevance}</p>
            </div>
          )}
        </div>,
        active.host,
      )}
    </ExplanationContext.Provider>
  );
}

export function ExplanationButton({
  explanation, children, className, label, onSelect, selected,
}: {
  explanation: Explanation;
  children: ReactNode;
  className: string;
  label?: string;
  onSelect?: () => void;
  selected?: boolean;
}) {
  const scope = useContext(ExplanationContext);
  const anchor = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const expanded = Boolean(scope?.active && scope.active.anchor === anchor.current);

  return (
    <button
      ref={anchor}
      type="button"
      className={className}
      aria-label={label}
      aria-describedby={descriptionId}
      aria-expanded={onSelect ? undefined : expanded}
      aria-haspopup={onSelect ? undefined : 'dialog'}
      aria-pressed={selected}
      aria-controls={expanded ? scope?.id : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen')
          scope?.previewOnHover(explanation, event.currentTarget);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') scope?.leaveAnchor(event.currentTarget);
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(':focus-visible')) scope?.open(explanation, event.currentTarget);
      }}
      onClick={(event) => {
        if (onSelect) onSelect();
        else if (expanded && scope?.active?.pinned) scope.close();
        else scope?.open(explanation, event.currentTarget, true);
      }}
    >
      {children}
      <span id={descriptionId} hidden>{explanation.description}</span>
    </button>
  );
}

export function GlossaryScopeProvider({ scopeKey, children }: { scopeKey: string; children: ReactNode }) {
  const { glossaryEnabled } = useApp();
  return <ExplanationScope key={scopeKey} disabled={!glossaryEnabled}>{children}</ExplanationScope>;
}

export function GlossaryText({ text, findingPhrases, highlight = false, abstract = false }: {
  abstract?: boolean;
  text: string;
  findingPhrases?: readonly string[];
  highlight?: boolean;
}) {
  const { glossaryEnabled } = useApp();
  const scope = useContext(ExplanationContext);
  if (!text) return null;

  const dictionary = abstract ? abstractSurfaces : surfaces;
  const matchTerms = glossaryEnabled && scope && (abstract ? abstractPattern : pattern);
  const seen = new Set<Explanation>();
  const plainText = (part: string, key?: number) => highlight ? <HighlightedText key={key} text={part} /> : part;

  function annotate(part: string): ReactNode {
    if (!matchTerms) return plainText(part);
    const nodes: ReactNode[] = [];
    let offset = 0;
    for (const match of part.matchAll(new RegExp(abstract ? abstractPattern : pattern, 'giu'))) {
      const explanation = dictionary.get(match[0].toLowerCase());
      if (!explanation || seen.has(explanation)) continue;
      if (match.index > offset) nodes.push(plainText(part.slice(offset, match.index), offset));
      offset = match.index + match[0].length;
      seen.add(explanation);
      nodes.push(
        <ExplanationButton key={'term-' + match.index} className="glossary-term" explanation={explanation}>
          {match[0]}
        </ExplanationButton>,
      );
    }
    if (offset < part.length) nodes.push(plainText(part.slice(offset), offset));
    return nodes;
  }

  if (!findingPhrases?.length) return <>{annotate(text)}</>;
  return <>{splitFindingPhrases(text, findingPhrases).map((part) => (
    part.marked
      ? <mark className="finding-phrase" key={part.start}>{annotate(part.text)}</mark>
      : <Fragment key={part.start}>{annotate(part.text)}</Fragment>
  ))}</>;
}
