import { papersByKey } from '../dataLoader';

export const readingGroups = {
  focus: '重点阅读',
  model: '算法与模型',
  brief: '略读',
} as const;

export type ReadingGroup = keyof typeof readingGroups;

interface ReadingSection {
  title: string;
  markdown: string;
}

export interface CoreReading {
  order: number;
  group: ReadingGroup;
  overview: ReadingSection[];
  research: ReadingSection[];
  enterprise: ReadingSection[];
  preview: string;
}

// Combined short-reading files use the same numbering as the reading list.
const shortReadingKeys = [
  'RCGDDUGX', 'GSMNGBJ4', 'Q5PZJ4LF',
  'PFXTY23Z', '87M4QSWD', 'UXZAS2R5', '6I9DT59P', 'UIRXGRQ2',
  'LAKILJYE', '8QRGBQFN', '72LKBTBU', 'Z2ZEH6M7',
];
const sources = import.meta.glob('../../docs/reading/[0-9]*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function sections(markdown: string, level: string): ReadingSection[] {
  const parts = markdown.split(new RegExp('^' + level + ' (.+)$', 'm'));
  const result: ReadingSection[] = [];
  for (let index = 1; index < parts.length; index += 2) {
    if (parts[index].startsWith('本版修改说明')) continue;
    result.push({ title: parts[index].trim(), markdown: parts[index + 1].trim() });
  }
  return result;
}

export const coreReading = new Map<string, CoreReading>();

function add(key: string, reading: Omit<CoreReading, 'preview'>) {
  if (!papersByKey.has(key) || coreReading.has(key) || reading.overview.length < 2) {
    throw new Error('核心文献阅读稿无法匹配书目：' + key);
  }
  const abstract = reading.overview.find(({ title }) => title === '中文摘要')?.markdown ?? '';
  const result = abstract.split('\n').find((line) => /^- \*\*(?:结果|主要结果|行为结果|发现|结论)/.test(line));
  const takeaway = reading.overview.find(({ title }) => title === '核心结论')?.markdown;
  const preview = (result ?? takeaway ?? abstract)
    .split('\n').find((line) => line.trim())?.replace(/^\s*-\s+/, '').trim() ?? '';
  coreReading.set(key, { ...reading, preview });
}

for (const [path, raw] of Object.entries(sources)) {
  const markdown = raw.replace(/\r\n?/g, '\n');
  const match = path.match(/\/(\d{2})-([A-Z0-9]{8})\.md$/);
  if (match) {
    const [, order, key] = match;
    const parts = markdown.split(/^# 第[一二三]部分[　 ].*$/m);
    if (parts.length !== 4) throw new Error('重点阅读稿缺少视角：' + path);
    const [overview, research, enterprise] = parts.slice(1).map((part) => sections(part, '##'));
    if (!enterprise.length && parts[3].trim()) {
      enterprise.push({ title: '主要发现', markdown: parts[3].trim() });
    }
    if (!research.length || !enterprise.length) throw new Error('重点阅读稿内容为空：' + path);
    add(key, { order: Number(order), group: 'focus', overview, research, enterprise });
  } else {
    for (const entry of sections(markdown, '##')) {
      const order = Number(entry.title.match(/^\d+/)?.[0]);
      const key = shortReadingKeys[order - 15];
      if (!key) throw new Error('短篇阅读稿编号无法匹配：' + entry.title);
      add(key, {
        order, group: order < 18 ? 'model' : 'brief',
        overview: sections(entry.markdown, '###'), research: [], enterprise: [],
      });
    }
  }
}

if (coreReading.size !== 26) throw new Error('核心阅读须包含 26 篇文献');
