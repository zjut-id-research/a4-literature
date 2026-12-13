import { useEffect, useRef, useState } from 'react';
import { coreReading, readingGroups } from '../data/coreReading';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  LayoutGrid,
  List,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  allPapers,
  catalogStats,
  categories,
  getArchetypeLabel,
  getTeamById,
  teamsList,
} from '../dataLoader';
import { PRIORITY_LABELS } from '../editorial';
import { useApp } from '../state/AppContext';
import { CategoryBadge, CategoryDot, PriorityBadge } from '../components/Badges';
import { ExplanationButton, ExplanationScope } from '../components/GlossaryText';
import { PdfDownloadButton } from '../components/PdfDownloadButton';
import type { ArchetypeId, CategoryId, PaperRecord, PriorityId, RqId, SecondaryTagId } from '../types';

const PAGE_SIZE = 12;
const PRIORITIES: PriorityId[] = ['P0', 'P1', 'P2'];
const TYPES: ArchetypeId[] = ['empirical', 'model_standard', 'algorithm_system', 'review', 'dataset_tool'];
const QUESTIONS = ['RQ1', 'RQ2', 'RQ3', 'RQ4'] as const;
const QUESTION_EXPLANATIONS = {
  RQ1: {
    title: 'RQ1 · 默认显示的识读边界',
    description: '用默认显示读 AR 短文本时，真实背景会怎样影响读对率、用时和费力程度？哪些背景只是让人读得更吃力，哪些会让人看不清？',
  },
  RQ2: {
    title: 'RQ2 · 字色与遮罩的作用',
    description: '在同一背景下，改变字色或白色遮罩的不透明度，会怎样影响读字和看清现实？不同字色下，调遮罩的作用是否一样？',
  },
  RQ3: {
    title: 'RQ3 · 背景对补偿效果的影响',
    description: '当真实背景变了，同一字色与遮罩组合带来的识读改善和观察干扰，会怎样随之变化？',
  },
  RQ4: {
    title: 'RQ4 · 视觉通道极限',
    description: '哪些背景下，尝试各种字色与遮罩组合后，仍无法同时读清文字和辨认现实目标？',
  },
} satisfies Record<(typeof QUESTIONS)[number], { title: string; description: string }>;
const domainCounts = Object.fromEntries(
  categories.map(({ id }) => [id, allPapers.filter((paper) => paper.categoryId === id).length]),
);

function teamName(id: string) {
  return id === 'other_teams' ? '其他独立团队' : getTeamById(id)?.shortName;
}

function PaperTitle({
  paper,
  onClick,
  heading = false,
}: {
  paper: PaperRecord;
  onClick: () => void;
  heading?: boolean;
}) {
  const reading = coreReading.get(paper.zoteroKey);
  const link = (
    <button type="button" className="paper-title-link" onClick={onClick}>
      {paper.titleZh}
      <ArrowUpRight size={15} aria-hidden="true" />
    </button>
  );
  return (
    <>
      {heading ? <h2>{link}</h2> : link}
      {paper.titleZh !== paper.title && <p className="english-title">{paper.title}</p>}
      {reading && <span className="core-reading-label">{readingGroups[reading.group]}</span>}
    </>
  );
}

export function LibraryView() {
  const { route, navigate, compareKeys, toggleCompareKey, setQuickPeekKey } = useApp();
  const params = route.params;
  const query = params.get('q') ?? '';
  const sort = params.get('sort') ?? 'priority';
  const view = params.get('view') === 'table' ? 'table' : 'cards';
  const priority = params.get('priority')?.split(',') as PriorityId[] | undefined;
  const tags = params.get('tag')?.split(',') as SecondaryTagId[] | undefined;
  const rq = params.get('rq')?.split(',') as RqId[] | undefined;
  const categoryId = (params.get('cat') || (tags?.length === 1 ? tags[0][0] : '')) as CategoryId | '';
  const domain = categories.find(({ id }) => id === categoryId);
  const team = params.get('team') ?? '';
  const type = params.get('archetype') ?? '';
  const scope = params.get('scope') ?? (categoryId || team || rq?.length || type ? 'all' : 'core');
  const yearMin = params.get('ymin') ?? '';
  const yearMax = params.get('ymax') ?? '';
  const advancedCount = Number(Boolean(yearMin || yearMax)) + Number(Boolean(team)) + Number(Boolean(type));
  const [advancedOpen, setAdvancedOpen] = useState(advancedCount > 0);
  const search = useRef<HTMLInputElement>(null);
  const filtersTop = useRef<HTMLElement>(null);

  useEffect(() => {
    function onSearchShortcut(event: KeyboardEvent) {
      if (event.key !== '/' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (
        document.querySelector('dialog[open]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input, textarea, select, [contenteditable]'))
      )
        return;
      event.preventDefault();
      search.current?.focus();
    }
    window.addEventListener('keydown', onSearchShortcut);
    return () => window.removeEventListener('keydown', onSearchShortcut);
  }, []);

  function update(patch: Record<string, string | null>) {
    navigate('library', { replace: true, params: { ...Object.fromEntries(params), scope, page: null, ...patch } });
  }

  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filtered = allPapers
    .filter((paper) => {
      const reading = coreReading.get(paper.zoteroKey);
      if (scope === 'core' && !reading) return false;
      if (Object.prototype.hasOwnProperty.call(readingGroups, scope) && reading?.group !== scope) return false;
      if (params.has('cat') && domain && paper.categoryId !== domain.id) return false;
      if (tags?.length && !tags.some((tag) => tag === paper.primaryTag || paper.secondaryTags.includes(tag)))
        return false;
      if (priority?.length && !priority.includes(paper.priority)) return false;
      if (rq?.length && !rq.some((question) => paper.rqMapping.includes(question))) return false;
      if (team && paper.teamId !== team) return false;
      if (type && !type.split(',').includes(paper.archetype)) return false;
      if ((yearMin && paper.year < Number(yearMin)) || (yearMax && paper.year > Number(yearMax)))
        return false;
      if (!words.length) return true;

      const keywords = categories
        .flatMap((entry) => entry.tags)
        .filter(({ id }) => id === paper.primaryTag || paper.secondaryTags.includes(id))
        .map(({ shortName, name }) => shortName + ' ' + name);
      const searchText = [
        paper.titleZh,
        paper.title,
        paper.year,
        paper.venue,
        paper.doi,
        paper.zoteroKey,
        ...paper.authors,
        ...paper.normalizedAuthors,
        teamName(paper.teamId ?? ''),
        paper.categoryName,
        ...keywords,
        paper.oneLineTakeaway,
        ...(paper.quickBullets ?? []),
        ...paper.empiricalFindings.map((finding) => finding.claim),
        ...paper.enterpriseImplications.map((idea) => idea.content),
        ...(reading?.overview.map(({ markdown }) => markdown) ?? []),
      ]
        .join(' ')
        .toLocaleLowerCase();
      return words.every((word) => searchText.includes(word));
    })
    .sort((a, b) => {
      if (sort === 'year_asc') return a.year - b.year;
      if (sort === 'year_desc') return b.year - a.year;
      return (
        (coreReading.get(a.zoteroKey)?.order ?? 27) - (coreReading.get(b.zoteroKey)?.order ?? 27) ||
        PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) ||
        Number(Boolean(b.oneLineTakeaway)) - Number(Boolean(a.oneLineTakeaway)) ||
        b.year - a.year
      );
    });

  const length = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(length, Math.max(1, Math.floor(Number(params.get('page'))) || 1));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const keys = filtered.map(({ zoteroKey }) => zoteroKey);
  const resettable = Boolean(
    query || categoryId || tags?.length || priority?.length || rq?.length || advancedCount,
  );

  function changePage(next: number) {
    update({ page: String(next) });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    filtersTop.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }

  function compareAction(paper: PaperRecord) {
    if (!paper.experiments.length) {
      return (
        <button type="button" className="btn" onClick={() => setQuickPeekKey(paper.zoteroKey, keys)}>
          速览
        </button>
      );
    }
    const selected = compareKeys.includes(paper.zoteroKey);
    return (
      <button
        type="button"
        className="btn compare-add"
        aria-pressed={selected}
        onClick={() => toggleCompareKey(paper.zoteroKey)}
        aria-label={(selected ? '移出对比 · ' : '加入对比 · ') + paper.titleZh}
      >
        {selected ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />} 对比
      </button>
    );
  }

  return (
    <div className="view-stack">
      <header className="page-heading">
        <h1>文献库</h1>
        <p>按主题、团队或研究问题查找光学透视 AR 文献。</p>
      </header>
      <section className="filter-panel" aria-label="文献筛选" ref={filtersTop}>
        <div className="pill-list reading-scopes" role="group" aria-label="阅读范围">
          {[
            ['core', '核心 26 篇'],
            ...Object.entries(readingGroups),
            ['all', `全部 ${allPapers.length} 篇`],
          ].map(([key, label]) => (
            <button
              type="button"
              className="filter-pill"
              key={key}
              aria-pressed={scope === key}
              onClick={() => update({ scope: key })}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filter-search-row">
          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="搜索题名、作者或关键词"
              aria-label="搜索文献"
            />
            {!query && <kbd aria-hidden="true">/</kbd>}
          </label>
          <label className="sr-only" htmlFor="paper-sort">
            排序
          </label>
          <select
            id="paper-sort"
            className="input-recessed"
            value={sort === 'year_asc' || sort === 'year_desc' ? sort : 'priority'}
            onChange={(event) => update({ sort: event.target.value })}
          >
            <option value="priority">推荐顺序</option>
            <option value="year_desc">时间新→旧</option>
            <option value="year_asc">时间旧→新</option>
          </select>
          <div className="segmented" role="group" aria-label="文献视图">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={view === 'cards'}
              onClick={() => update({ view: 'cards' })}
            >
              <LayoutGrid size={14} aria-hidden="true" /> 卡片
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={view === 'table'}
              onClick={() => update({ view: 'table' })}
            >
              <List size={15} aria-hidden="true" /> 表格
            </button>
          </div>
        </div>
        <div className="filter-row">
          <span className="filter-label" id="filter-priority-label">
            推荐级别
          </span>
          <div className="pill-list" role="group" aria-labelledby="filter-priority-label">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={!priority?.length}
              onClick={() => update({ priority: null })}
            >
              全部 <span>{allPapers.length}</span>
            </button>
            {PRIORITIES.map((value) => (
              <button
                type="button"
                className="filter-pill"
                key={value}
                aria-pressed={Boolean(priority?.includes(value))}
                onClick={() =>
                  update({ priority: priority?.length === 1 && priority[0] === value ? null : value })
                }
              >
                {PRIORITY_LABELS[value]}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <span className="filter-label" id="filter-domain-label">
            研究主题
          </span>
          <div className="pill-list" role="group" aria-labelledby="filter-domain-label">
            <button
              type="button"
              className="filter-pill"
              aria-pressed={!domain}
              onClick={() => update({ cat: null, tag: null })}
            >
              全部领域
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                className={'filter-pill domain-' + category.id}
                aria-pressed={domain?.id === category.id}
                onClick={() => update({ cat: category.id, tag: null })}
              >
                <CategoryDot categoryId={category.id} /> {category.shortName}{' '}
                <span>{domainCounts[category.id]}</span>
              </button>
            ))}
          </div>
          <div className={'keyword-reveal' + (domain ? ' is-open' : '')}>
            <div className="pill-list" role="group" aria-label="细分主题">
              {domain && (
                <button
                  type="button"
                  className="filter-pill"
                  aria-pressed={!tags?.length}
                  onClick={() => update({ tag: null })}
                >
                  该领域全部
                </button>
              )}
              {domain?.tags.map((tag) => (
                <button
                  type="button"
                  key={tag.id}
                  className={'filter-pill domain-' + domain.id}
                  aria-pressed={Boolean(tags?.includes(tag.id))}
                  onClick={() => update({ cat: domain.id, tag: tags?.includes(tag.id) ? null : tag.id })}
                >
                  {tag.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="advanced-filters">
          <button
            type="button"
            className="btn btn-subtle advanced-toggle"
            aria-expanded={advancedOpen}
            aria-controls="advanced-panel"
            onClick={() => setAdvancedOpen(!advancedOpen)}
          >
            <SlidersHorizontal size={15} aria-hidden="true" /> 进阶筛选{' '}
            {advancedCount > 0 && <span className="count-pill">{advancedCount}</span>}{' '}
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          <div className="advanced-panel" id="advanced-panel" hidden={!advancedOpen}>
            <fieldset>
              <legend>年份区间</legend>
              <div className="year-fields">
                <input
                  type="number"
                  className="input-recessed"
                  aria-label="起始年份"
                  placeholder={String(catalogStats.minYear)}
                  value={yearMin}
                  onChange={(event) => update({ ymin: event.target.value })}
                />
                <span>至</span>
                <input
                  type="number"
                  className="input-recessed"
                  aria-label="结束年份"
                  placeholder={String(catalogStats.maxYear)}
                  value={yearMax}
                  onChange={(event) => update({ ymax: event.target.value })}
                />
              </div>
            </fieldset>
            <label>
              研究团队
              <select
                className="input-recessed"
                value={team}
                onChange={(event) => update({ team: event.target.value })}
              >
                <option value="">全部团队</option>
                {teamsList.map(({ id }) => (
                  <option key={id} value={id}>
                    {teamName(id)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              研究类型
              <select
                className="input-recessed"
                value={type}
                onChange={(event) => update({ archetype: event.target.value })}
              >
                <option value="">全部类型</option>
                {TYPES.map((id) => (
                  <option key={id} value={id}>
                    {getArchetypeLabel(id)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="rq-filter">
            <span className="filter-label" id="filter-rq-label">
              A4 研究问题
            </span>
            <div className="pill-list" role="group" aria-labelledby="filter-rq-label">
              <ExplanationScope>
                {QUESTIONS.map((question) => (
                  <span className="rq-option" key={question}>
                    <ExplanationButton
                      className="filter-pill"
                      explanation={QUESTION_EXPLANATIONS[question]}
                      selected={Boolean(rq?.includes(question))}
                      onSelect={() =>
                        update({
                          rq: rq?.includes(question)
                            ? rq.filter((value) => value !== question).join(',')
                            : [...(rq ?? []), question].join(','),
                        })
                      }
                    >
                      {question}
                    </ExplanationButton>
                    <ExplanationButton
                      className="rq-help"
                      label={'查看 ' + question + ' 的解释'}
                      explanation={QUESTION_EXPLANATIONS[question]}
                    >
                      <CircleHelp size={16} aria-hidden="true" />
                    </ExplanationButton>
                  </span>
                ))}
              </ExplanationScope>
            </div>
          </div>
        </div>
      </section>

      <div className="results-bar">
        <strong aria-live="polite">{filtered.length} 篇文献</strong>
        {resettable && (
          <button
            type="button"
            className="btn btn-subtle"
            onClick={() => navigate('library', { replace: true, params: { view, sort, scope } })}
          >
            清除筛选
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <section className="empty-state">
          <Search size={26} aria-hidden="true" />
          <h2>没有找到符合条件的文献</h2>
          <p>可以缩短关键词或放宽筛选条件。</p>
        </section>
      ) : view === 'cards' ? (
        <div className="paper-grid">
          {pageItems.map((paper) => (
            <article className={'paper-card domain-' + paper.categoryId} key={paper.zoteroKey}>
              <div className="paper-card-badges">
                <CategoryBadge categoryId={paper.categoryId} />
                <PriorityBadge priority={paper.priority} />
              </div>
              <PaperTitle paper={paper} heading onClick={() => setQuickPeekKey(paper.zoteroKey, keys)} />
              {paper.oneLineTakeaway && <p className="paper-card-summary">{paper.oneLineTakeaway}</p>}
              <div className="paper-card-meta">
                <span>
                  {paper.authors[0]}
                  {paper.authors.length > 1 ? ' 等' : ''}
                </span>
                <span>
                  {paper.year} · {paper.itemType === 'preprint' ? '预印本 · ' : ''}
                  {paper.venue}
                </span>
              </div>
              <div className="paper-card-actions">
                <PdfDownloadButton paper={paper} />
                {compareAction(paper)}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="table-scroll sheet">
          <table className="data-table library-table">
            <thead>
              <tr>
                <th scope="col">文献</th>
                <th scope="col">研究主题</th>
                <th scope="col">推荐级别</th>
                <th scope="col">年份</th>
                <th scope="col">操作</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((paper) => (
                <tr key={paper.zoteroKey}>
                  <td>
                    <PaperTitle paper={paper} onClick={() => setQuickPeekKey(paper.zoteroKey, keys)} />
                  </td>
                  <td>
                    <CategoryBadge categoryId={paper.categoryId} />
                  </td>
                  <td>
                    <PriorityBadge priority={paper.priority} />
                  </td>
                  <td>
                    {paper.year}
                    {paper.itemType === 'preprint' && ' · 预印本'}
                  </td>
                  <td>
                    <div className="button-row">
                      <PdfDownloadButton paper={paper} />
                      {compareAction(paper)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {length > 1 && (
        <nav className="pagination" aria-label="文献分页">
          <button type="button" className="btn" disabled={page === 1} onClick={() => changePage(page - 1)}>
            <ChevronLeft size={16} aria-hidden="true" /> 上一页
          </button>
          <span className="tabular">
            {page} / {length}
          </span>
          <button
            type="button"
            className="btn"
            disabled={page === length}
            onClick={() => changePage(page + 1)}
          >
            下一页 <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
