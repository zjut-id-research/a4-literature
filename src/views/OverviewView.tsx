import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, BookOpen, Boxes, GitCompareArrows, X } from 'lucide-react';
import { allPapers, catalogStats, categories, papersByKey, taxonomy, teamsList } from '../dataLoader';
import { DOMAIN_SUMMARIES, paperCitation } from '../editorial';
import { buildHashUrl } from '../state/AppContext';
import { CategoryDot } from '../components/Badges';
import type { CategoryId, SecondaryTagId } from '../types';

const ONBOARDING_KEY = 'a4hub_onboarding_dismissed';
const YEARS = Array.from({ length: catalogStats.maxYear - catalogStats.minYear + 1 }, (_, i) => {
  const year = i + catalogStats.minYear;
  return { year, count: allPapers.filter((paper) => paper.year === year).length };
});
const MAX_COUNT = Math.max(...YEARS.map(({ count }) => count), 1);
const DOMAINS = categories.map((category) => ({
  ...category,
  count: allPapers.filter(({ categoryId }) => categoryId === category.id).length,
}));
const ROOTS = [
  [118, 226],
  [355, 155],
  [575, 223],
  [813, 155],
  [1050, 215],
];
const KEYWORDS = [
  [
    [78, 85],
    [108, 330],
    [193, 139],
  ],
  [
    [305, 57],
    [431, 64],
    [355, 267],
  ],
  [
    [518, 144],
    [618, 85],
    [570, 330],
  ],
  [
    [738, 63],
    [872, 62],
    [817, 261],
  ],
  [
    [1047, 111],
    [1036, 320],
  ],
];
const RQ_FEATURES = [
  {
    key: 'GYULURQT',
    text: '综述中的头显实验在环境照度升高时观察到识读表现下降，强光户外和动态实景的证据仍有限。',
  },
  {
    key: 'NN5AYY2M',
    text: '在纯色块评测中，绿、黄绿和青色的清晰度与舒适度评分较高。HSB 亮度 90% 兼顾两项评分，细字叠加遮罩的效果仍待验证。',
  },
  {
    key: 'GSMNGBJ4',
    text: '光学台架上，加光对比度为 3:1–10:1 时，AROMA 达到同等主观画质所需的显示亮度降低了 31%–37%。实景短文本的识读效果仍待验证。',
  },
  {
    key: 'PFXTY23Z',
    text: '一项 Magic Leap 2 预印本研究发现，分区调光改善了深色界面的视标辨认，却降低了浅色界面的辨认表现。研究未同时测量现实目标辨认，无法据此确定两者的共同极限。',
  },
];

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const start = performance.now();
    function animate(now: number) {
      const progress = Math.max(0, Math.min(1, (now - start) / 400));
      setDisplay(progress === 1 ? value : Math.round(value * (1 - Math.pow(2, -10 * progress))));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    }
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);
  return (
    <span className="kpi-value tabular">
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

function YearSparkline() {
  const [activeYear, setActiveYear] = useState<number | null>(null);
  const active = YEARS.find(({ year }) => year === activeYear);
  return (
    <div className="year-sparkline" onPointerLeave={() => setActiveYear(null)}>
      <div className="sparkline-bars" role="group" aria-label="文献发表年份分布">
        {YEARS.map(({ year, count }) => (
          <button
            type="button"
            key={year}
            className={activeYear === year ? 'is-active' : ''}
            aria-label={year + ' 年 · ' + count + ' 篇'}
            onPointerEnter={() => setActiveYear(year)}
            onFocus={() => setActiveYear(year)}
            onBlur={() => setActiveYear(null)}
            onClick={() => setActiveYear(year)}
          >
            <span style={{ height: Math.max(2, (count / MAX_COUNT) * 100) + '%' }} />
          </button>
        ))}
      </div>
      <div className="sparkline-label" aria-live="polite">
        {active ? (
          <span>
            {active.year} 年 · {active.count} 篇
          </span>
        ) : (
          <>
            <span>{YEARS[0].year}</span>
            <span>{YEARS[YEARS.length - 1].year}</span>
          </>
        )}
      </div>
    </div>
  );
}

function filterHref(id: CategoryId, tag?: SecondaryTagId) {
  return buildHashUrl('library', { params: { cat: id, tag } });
}

function OpticalNebula() {
  const [mode, setMode] = useState<'map' | 'directory'>(() =>
    window.matchMedia('(max-width: 760px)').matches ? 'directory' : 'map',
  );
  const [hover, setHover] = useState<CategoryId | null>(null);
  const [focus, setFocus] = useState<CategoryId | null>(null);
  const [lastActive, setLastActive] = useState<CategoryId>('1');
  const [activeTag, setActiveTag] = useState<SecondaryTagId>();
  const active = hover || focus;
  const insight = DOMAINS.find(({ id }) => id === (active || lastActive)) ?? DOMAINS[0];

  const keyword = insight.tags.find(({ id }) => id === activeTag);
  const insightCount = keyword
    ? allPapers.filter(
        (paper) =>
          paper.categoryId === insight.id &&
          (paper.primaryTag === keyword.id || paper.secondaryTags.includes(keyword.id)),
      ).length
    : insight.count;

  function arc(x: number, y: number, tx: number, ty: number) {
    return (
      'M ' +
      x +
      ' ' +
      y +
      ' C ' +
      (x + (tx - x) * 0.8) +
      ' ' +
      y +
      ', ' +
      (tx - (tx - x) * 0.1) +
      ' ' +
      ty +
      ', ' +
      tx +
      ' ' +
      ty
    );
  }

  return (
    <section className="map-section" aria-labelledby="domain-heading">
      <div className="section-heading map-heading">
        <div>
          <h2 id="domain-heading">探索研究领域</h2>
          <p>选择领域或关键词，查看相关文献。</p>
        </div>
        <div className="segmented" role="group" aria-label="领域图谱视图">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={mode === 'map'}
            onClick={() => setMode('map')}
          >
            星云图谱
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={mode === 'directory'}
            onClick={() => setMode('directory')}
          >
            领域目录
          </button>
        </div>
      </div>
      {mode === 'map' ? (
        <div className="nebula-stage" onPointerLeave={() => setHover(null)}>
          <div className="graph-scroll" tabIndex={0} aria-label="可横向滚动的研究领域图谱">
            <svg className="nebula-svg" viewBox="0 0 1168 355" aria-label="五个研究领域和十四项细分主题">
              <defs>
                {DOMAINS.map(({ id }) => (
                  <radialGradient id={'nebula-orb-' + id} key={id} cx="35%" cy="29%" r="76%">
                    <stop offset="0%" stopColor="var(--bg-sheet)" />
                    <stop offset="55%" stopColor={'var(--cat-' + id + ')'} stopOpacity=".28" />
                    <stop offset="100%" stopColor={'var(--cat-' + id + ')'} stopOpacity=".62" />
                  </radialGradient>
                ))}
              </defs>
              {ROOTS.slice(1).map(([endX, endY], index) => {
                const [x, y] = ROOTS[index];
                const id = DOMAINS[index].id;
                const endId = DOMAINS[index + 1].id;
                return (
                  <path
                    key={id}
                    className={
                      'nebula-stream domain-' + id + (active === id || active === endId ? ' is-lit' : '')
                    }
                    d={arc(x, y, endX, endY)}
                  />
                );
              })}
              {DOMAINS.map(({ id, shortName, tags, count }, index) => {
                const [x, y] = ROOTS[index];
                const radius = Math.sqrt(count) * 9.5;
                const isActive = active === id;
                const highlight = (tag?: SecondaryTagId) => {
                  setHover(id);
                  setLastActive(id);
                  setActiveTag(tag);
                };
                const focusCluster = (tag?: SecondaryTagId) => {
                  setFocus(id);
                  setLastActive(id);
                  setActiveTag(tag);
                };
                return (
                  <g
                    className={
                      'nebula-cluster domain-' +
                      id +
                      (isActive ? ' is-active' : '') +
                      (active && !isActive ? ' is-dim' : '')
                    }
                    key={id}
                    onPointerLeave={() => setHover(null)}
                    onBlur={() => setFocus(null)}
                  >
                    {tags.map((tag, tagIndex) => {
                      const [tx, ty] = KEYWORDS[index][tagIndex];
                      const width = Math.max(86, tag.shortName.length * 13 + 29);
                      return (
                        <path
                          key={tag.id}
                          className={'nebula-stream branch' + (isActive ? ' is-lit' : '')}
                          d={arc(x, y, tx + (Math.sign(x - tx) * width) / 4, ty)}
                        />
                      );
                    })}
                    <a
                      className="nebula-link"
                      onPointerEnter={() => highlight()}
                      onFocus={() => focusCluster()}
                      href={filterHref(id)}
                      aria-label={shortName + ' · ' + count + ' 篇'}
                    >
                      <g transform={'translate(' + x + ' ' + y + ')'}>
                        <g className="nebula-orb">
                          <circle r={radius + 15} className="orb-orbit" />
                          <circle r={radius + 6} className="orb-halo" />
                          <circle r={radius} fill="var(--bg-sheet)" />
                          <circle r={radius} fill={'url(#nebula-orb-' + id + ')'} className="orb-core" />
                          <circle r={2.4} cx={radius * 0.82} cy={-radius * 0.75} className="orb-spark" />
                          <text y="1" className="orb-count">
                            {count}
                          </text>
                        </g>
                        <text y={radius + 28} className="orb-title">
                          {shortName}
                        </text>
                      </g>
                    </a>
                    {tags.map((tag, tagIndex) => {
                      const [tx, ty] = KEYWORDS[index][tagIndex];
                      const width = Math.max(86, tag.shortName.length * 13 + 29);
                      return (
                        <a
                          className="nebula-link nebula-keyword"
                          key={tag.id}
                          href={filterHref(id, tag.id)}
                          onPointerEnter={() => highlight(tag.id)}
                          onFocus={() => focusCluster(tag.id)}
                        >
                          <rect x={tx - width / 2} y={ty - 14} width={width} height="28" rx="14" />
                          <text x={tx} y={ty + 1}>
                            {tag.shortName}
                          </text>
                        </a>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>
          <div className={'nebula-insight domain-' + insight.id}>
            <div className="insight-domain">
              <CategoryDot categoryId={insight.id} />
              <strong>{keyword?.shortName ?? insight.shortName}</strong>
              <span>{insightCount} 篇</span>
            </div>
            <p>{keyword?.oneLineSummary ?? DOMAIN_SUMMARIES[insight.id]}</p>
            <a href={filterHref(insight.id, keyword?.id)} className="link-action">
              进入筛选 <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <div className="domain-directory">
          {DOMAINS.map(({ id, shortName, tags, count }) => (
            <article className={'domain-directory-row domain-' + id} key={id}>
              <h3>
                <a href={filterHref(id)}>
                  <CategoryDot categoryId={id} />
                  {shortName}
                </a>
              </h3>
              <p>{DOMAIN_SUMMARIES[id]}</p>
              <div className="pill-list">
                {tags.map((tag) => (
                  <a className="filter-pill" key={tag.id} href={filterHref(id, tag.id)}>
                    {tag.shortName}
                  </a>
                ))}
              </div>
              <a className="link-action" href={filterHref(id)}>
                {count} 篇 <ArrowRight size={15} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function OverviewView() {
  const [showGuide, setShowGuide] = useState(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) !== '1';
    } catch {
      return true;
    }
  });

  return (
    <div className="overview-stack">
      <section className="editorial-hero">
        <div>
          <h1>
            AR 文字可读性<span>与视觉补偿知识库</span>
          </h1>
          <p>智能眼镜上的文字何时看不清？怎样改善识读，又能看清眼前的真实场景？</p>
          <a className="btn btn-primary" href={buildHashUrl('library')}>
            浏览文献 <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <svg viewBox="0 0 420 240" className="hero-waveguide" aria-hidden="true">
          <defs>
            <linearGradient id="waveguide-stroke">
              <stop offset="0" stopColor="var(--brand)" stopOpacity="0" />
              <stop offset=".7" stopColor="var(--brand)" stopOpacity=".24" />
              <stop offset="1" stopColor="var(--brand)" stopOpacity=".04" />
            </linearGradient>
          </defs>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx={268 + i * 3.5}
              cy={120 + i * 1.5}
              rx={155 + i * 3.5}
              ry={34 + i * 5}
              transform="rotate(-19 286 120)"
              fill="none"
              stroke="url(#waveguide-stroke)"
            />
          ))}
        </svg>
      </section>

      {showGuide && (
        <aside className="onboarding-strip" aria-label="首次使用引导">
          <ol>
            <li>
              <Boxes size={16} aria-hidden="true" />
              选择领域
            </li>
            <li>
              <BookOpen size={16} aria-hidden="true" />
              点击标题速览
            </li>
            <li>
              <GitCompareArrows size={16} aria-hidden="true" />
              加入对比
            </li>
          </ol>
          <button
            type="button"
            className="btn btn-subtle"
            onClick={() => {
              setShowGuide(false);
              try {
                localStorage.setItem(ONBOARDING_KEY, '1');
              } catch {
                /* available for this visit */
              }
            }}
          >
            收起引导 <X size={14} aria-hidden="true" />
          </button>
        </aside>
      )}

      <div className="kpi-grid">
        <section className="kpi-card">
          <div>
            <CountUp value={allPapers.length} />
            <h2>篇收录文献</h2>
          </div>
          <YearSparkline />
        </section>
        <section className="kpi-card team-kpi">
          <div>
            <CountUp value={teamsList.filter((team) => team.id !== 'other_teams').length} />
            <h2>支研究团队</h2>
          </div>
          <a href={buildHashUrl('teams')} className="kpi-labs" aria-label="查看学者图谱">
            <span>UCF</span>
            <span>Meta+Cambridge</span>
            <span>Bari</span>
            <span>Virginia Tech</span>
          </a>
        </section>
        <section className="kpi-card">
          <div>
            <CountUp value={categories.length} />
            <h2>个研究领域</h2>
          </div>
          <p>
            {catalogStats.pdfReadyCount === allPapers.length
              ? '每篇均可下载 PDF 原文'
              : catalogStats.pdfReadyCount + ' 篇附原版 PDF'}
          </p>
        </section>
      </div>

      <OpticalNebula />

      <section className="rq-section" aria-labelledby="rq-heading">
        <div className="section-heading">
          <div>
            <h2 id="rq-heading">A4 研究问题</h2>
            <p>从默认显示的识读边界，到文字与现实目标能否同时看清。</p>
          </div>
        </div>
        <div className="rq-grid">
          {taxonomy.a4ResearchFramework.researchQuestions
            .filter(({ id }) => id !== 'extension')
            .map((question, index) => {
              const feature = RQ_FEATURES[index];
              const paper = feature && papersByKey.get(feature.key);
              return (
                <article
                  key={question.id}
                  className="rq-card"
                  style={{ '--rq-color': 'var(--cat-' + (index + 1) + ')' } as CSSProperties}
                >
                  <div className="rq-card-title">
                    <span className="mono">{question.id}</span>
                    <h3>{question.title}</h3>
                  </div>
                  <p>{question.exactText}</p>
                  {paper && (
                    <a className="rq-finding" href={buildHashUrl('paper', { paperKey: paper.zoteroKey })}>
                      <strong>{feature.text}</strong>
                      <span>
                        {paperCitation(paper)} <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </a>
                  )}
                  <a className="link-action" href={buildHashUrl('library', { params: { rq: question.id } })}>
                    相关文献 <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </article>
              );
            })}
        </div>
      </section>
    </div>
  );
}
