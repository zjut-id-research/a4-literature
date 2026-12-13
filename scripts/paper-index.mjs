// 生成 docs/PAPER-INDEX.md：57 篇论文的一行索引，供人和 AI 按 zoteroKey 定位内容，
// 免得通读 data/papers_master.json（约 76 KB）和 src/readingCopy.ts（约 83 KB）。
// 用法：npm run index:papers（改了书目、精读 JSON、readingCopy 或 phaseOneReading 后重跑）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const { papers } = JSON.parse(read('data/papers_master.json'));
const taxonomy = JSON.parse(read('data/taxonomy.json'));
const catName = Object.fromEntries(taxonomy.categories.map((c) => [c.id, c.shortName || c.name]));
const detailed = new Set(
  fs.readdirSync(path.join(root, 'data/papers')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)),
);

// 找到 `  KEY: {` 或 `  "KEY": {` 形式的条目起始行
function entryLines(file) {
  const out = {};
  read(file).split('\n').forEach((line, i) => {
    const m = line.match(/^ {2}"?([A-Z0-9]{8})"?: \{/);
    if (m) out[m[1]] = i + 1;
  });
  return out;
}
const copy = entryLines('src/readingCopy.ts');
const phase = entryLines('src/phaseOneReading.ts');

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const firstAuthor = (p) => {
  const a = (p.normalizedAuthors || p.authors || [])[0] || '';
  return a.split(' ').pop();
};

const rows = [...papers]
  .sort((a, b) => (a.priority || '').localeCompare(b.priority || '') || b.year - a.year)
  .map((p) => {
    const k = p.zoteroKey;
    const layers = [
      detailed.has(k) ? '精读' : '',
      copy[k] ? `copy:L${copy[k]}` : '',
      phase[k] ? `p1:L${phase[k]}` : '',
    ].filter(Boolean).join(' ');
    return `| ${k} | ${p.priority || ''} | ${p.year} | ${esc(firstAuthor(p))} | ${esc(p.titleZh || p.title)} | ${esc(catName[p.categoryId] || p.categoryId)} | ${p.archetype || ''} | ${p.teamId || ''} | ${layers} |`;
  });

const md = `<!-- 自动生成，勿手改。来源：data/papers_master.json、data/papers/、src/readingCopy.ts、src/phaseOneReading.ts。重跑：npm run index:papers -->
# 论文索引

共 ${papers.length} 条书目，${detailed.size} 篇有精读 JSON（\`data/papers/<key>.json\`）。按优先级、年份倒序。

内容层列：\`精读\` = 有 \`data/papers/<key>.json\`；\`copy:Ln\` = \`src/readingCopy.ts\` 第 n 行起有该篇的文案覆盖；\`p1:Ln\` = \`src/phaseOneReading.ts\` 第 n 行起有原文研究问题、分点摘要等。

| key | 优先级 | 年 | 一作 | 标题 | 领域 | 类型 | 团队 | 内容层 |
|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}
`;

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/PAPER-INDEX.md'), md);
console.log(`docs/PAPER-INDEX.md: ${papers.length} papers, ${detailed.size} detailed`);
