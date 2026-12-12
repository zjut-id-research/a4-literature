import type { CategoryId, EmpiricalFinding, PaperRecord, PriorityId, SecondaryTagId } from './types';

export const DOMAIN_NAMES: Record<CategoryId, string> = {
  '1': '光学与对比度',
  '2': '环境与干扰',
  '3': '文字与配色',
  '4': '遮罩与补偿',
  '5': '安全与评测',
};

export const KEYWORD_NAMES: Record<SecondaryTagId, string> = {
  '1.1': '加光与色貌',
  '1.2': '亮度与反差',
  '1.3': '衰减与测光',
  '2.1': '照度与调光',
  '2.2': '纹理与杂乱',
  '2.3': '视差与冲突',
  '3.1': '字体与描边',
  '3.2': '界面配色',
  '3.3': '极性与暗色',
  '4.1': '透明度与遮罩',
  '4.2': '色调映射',
  '4.3': '视图与遮挡',
  '5.1': '实景感知与注意',
  '5.2': '评测与数据集',
};

export const PRIORITY_LABELS: Record<PriorityId, string> = {
  P0: '核心必读',
  P1: '重要参考',
  P2: '延展参考',
};

export const DOMAIN_SUMMARIES: Record<CategoryId, string> = {
  '1': '真实背景的光和显示光如何叠加，以及如何测量眼前实际可见的色彩与对比度。',
  '2': '光照、纹理和空间冲突怎样影响文字可见度，以及哪些条件最容易引发干扰。',
  '3': '字色、排版、描边和暗色界面如何改变识读表现与视觉舒适度。',
  '4': '比较透明度、背景遮罩和实时色调映射在不同场景中的补偿效果。',
  '5': '评估叠加信息对现实观察的影响，并找到适合复用的指标、数据集与工具。',
};

export function paperCitation(paper: PaperRecord) {
  const author = paper.authors[0]?.trim().split(/\s+/).pop() || '作者未列明';
  return author + (paper.authors.length > 1 ? ' et al.' : '') + ', ' + paper.year;
}

export function sentences(text: string): string[] {
  return text
    .trim()
    .split(/(?<=[。！？!?])\s*|(?<=\.)\s+(?=[A-Z])|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function findingParts(finding: EmpiricalFinding) {
  const claim = finding.claim.trim();
  const marked = claim.match(/^【([^】]+)】\s*/);
  const headline = finding.headline?.trim() || marked?.[1];
  const body = marked ? claim.slice(marked[0].length) : claim;
  if (headline) {
    const repeat = body.startsWith(headline) ? body.slice(headline.length) : null;
    return { headline, body: repeat === null ? body : repeat.replace(/^[。；：，\s]+/, '') };
  }
  const lead = body.match(/^.+?[。；！]/)?.[0] ?? body;
  return { headline: lead, body: body.slice(lead.length).trim() };
}

function uniqueText(items: string[]) {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

export function quickTakeaways(paper: PaperRecord): string[] {
  const edited = (paper.quickBullets ?? []).filter((bullet) => typeof bullet === 'string');
  const findings = paper.empiricalFindings.map((finding) => {
    const claim = finding.claim.replace(/^【[^】]+】\s*/, '');
    return claim.match(/^.+?[。；]/)?.[0] || sentences(claim)[0] || '';
  });
  const takeaway = (paper.oneLineTakeaway ?? '').split(/[；\n]|(?<=[。！？])\s*/).filter(Boolean);
  return uniqueText([...edited, ...findings, ...takeaway]).slice(0, 3);
}

export function mechanismParagraphs(text: string | null) {
  if (!text?.trim()) return [];
  const paragraphs = text.trim().split(/\n+/).filter(Boolean);
  if (paragraphs.length > 1) return paragraphs;
  const parts = sentences(text);
  const size = Math.ceil(parts.length / 3);
  return parts.flatMap((_, index) =>
    index % size === 0 ? [parts.slice(index, index + size).join(' ')] : [],
  );
}
