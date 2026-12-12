import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { allPapers, catalogStats, categories, teamsList } from '../dataLoader';
import { paperCitation } from '../editorial';
import { buildHashUrl } from '../state/AppContext';
import { CategoryDot } from '../components/Badges';
import type { CategoryId, PaperRecord } from '../types';

const OTHER_ID = 'other_teams';
const MIN_YEAR = catalogStats.minYear;
const MAX_YEAR = catalogStats.maxYear;
const YEAR_SPAN = Math.max(1, MAX_YEAR - MIN_YEAR);
const POSITIONS: Record<string, [CategoryId, number, number]> = {
  rit_murdoch: ['1', 129, 142],
  fda_osel: ['1', 103, 333],
  vt_gabbard_swan: ['2', 340, 129],
  bari_poliba: ['2', 345, 307],
  ucf_sreal: ['3', 550, 155],
  incheon_park_hussain: ['3', 573, 324],
  manitoba_ubc_irani: ['4', 783, 126],
  naist_kiyokawa: ['4', 812, 318],
  meta_cambridge: ['5', 997, 173],
  nus_cityu_zhao: ['5', 1003, 340],
};
const TEAM_LABELS: Record<string, string> = {
  manitoba_ubc_irani: 'Manitoba / UBC',
  incheon_park_hussain: 'INU / Kwangwoon',
  nus_cityu_zhao: 'NUS / CityU',
  naist_kiyokawa: 'NAIST',
  other_teams: '其他独立团队',
};
const TEAM_DATA = teamsList.map((team) => ({
  ...team,
  label: TEAM_LABELS[team.id] || team.shortName,
  papers: allPapers.filter(({ teamId }) => teamId === team.id).sort((a, b) => a.year - b.year),
}));
const SCHOOLS = TEAM_DATA.filter(({ id }) => id !== OTHER_ID);
const OTHER = TEAM_DATA.find(({ id }) => id === OTHER_ID);
const POSITIONS_BY_TEAM = new Map(
  SCHOOLS.map(
    ({ id }, index) =>
      [
        id,
        POSITIONS[id] ?? [
          categories[index % 5].id,
          112 + (index % 5) * 225,
          140 + Math.floor(index / 5) * 184,
        ],
      ] as [string, [CategoryId, number, number]],
  ),
);
type Lab = (typeof TEAM_DATA)[number];

function domainBreakdown(papers: PaperRecord[]) {
  return categories.map((category) => ({
    ...category,
    count: papers.filter(({ categoryId }) => categoryId === category.id).length,
  }));
}

function linksThrough(year: number) {
  const labs = SCHOOLS.map((lab) => ({ ...lab, papers: lab.papers.filter((paper) => paper.year <= year) }));
  return labs.flatMap((first, index) =>
    labs.slice(index + 1).flatMap((second) => {
      const secondAuthors = new Set(second.papers.flatMap(({ normalizedAuthors }) => normalizedAuthors));
      const shared = [...new Set(first.papers.flatMap(({ normalizedAuthors }) => normalizedAuthors))].filter(
        (author) => secondAuthors.has(author),
      );
      const lineage = [...first.papers, ...second.papers].some((paper) =>
        paper.relatedVersions.some(({ key }) =>
          (paper.teamId === first.id ? second : first).papers.some((target) => target.zoteroKey === key),
        ),
      );
      return shared.length || lineage
        ? [
            {
              first: first.id,
              second: second.id,
              title: shared.length ? '共同作者 · ' + shared.join('、') : '关联文献版本',
            },
          ]
        : [];
    }),
  );
}

function TeamProfile({ lab, year }: { lab: Lab; year: number }) {
  const visible = lab.papers.filter((paper) => paper.year <= year);
  const authors = lab.leadAuthors.filter((name) =>
    visible.some((paper) => paper.normalizedAuthors.includes(name) || paper.authors.includes(name)),
  );
  const priority = [...visible].sort(
    (a, b) =>
      Number(Boolean(b.oneLineTakeaway)) - Number(Boolean(a.oneLineTakeaway)) ||
      a.priority.localeCompare(b.priority) ||
      b.year - a.year,
  );
  const firstYear = visible[0]?.year;
  const lastYear = visible[visible.length - 1]?.year;
  return (
    <aside className="team-profile" aria-label="团队详情">
      <div className="team-profile-title">
        <h3>{lab.label}</h3>
        <span className="badge">
          {visible.length}
          {year < MAX_YEAR ? ' / ' + lab.papers.length : ''} 篇
        </span>
      </div>
      {lab.id !== OTHER_ID && <p className="team-institution">{lab.institution}</p>}
      <dl>
        {lab.id !== OTHER_ID && authors.length > 0 && (
          <div>
            <dt>核心学者</dt>
            <dd>{authors.join(' · ')}</dd>
          </div>
        )}
        {visible.length > 0 && (
          <div>
            <dt>收录年份</dt>
            <dd className="tabular">{firstYear === lastYear ? firstYear : firstYear + '–' + lastYear}</dd>
          </div>
        )}
      </dl>
      <p className="team-focus">{lab.focus}</p>
      {linksThrough(year)
        .filter(({ first, second }) => first === lab.id || second === lab.id)
        .map(({ first, second, title }) => (
          <p key={first + second} className="team-focus">
            {title} · {SCHOOLS.find(({ id }) => id === (lab.id === first ? second : first))?.label}
          </p>
        ))}
      <h4>代表文献</h4>
      {priority.length > 0 ? (
        <ul>
          {priority.slice(0, 3).map((paper) => (
            <li key={paper.zoteroKey}>
              <a href={buildHashUrl('paper', { paperKey: paper.zoteroKey })}>
                <span>{paperCitation(paper)}</span>
                <strong>{paper.titleZh}</strong>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">截至 {year} 年暂无收录。</p>
      )}
      <a href={buildHashUrl('library', { params: { team: lab.id } })} className="link-action">
        查看该团队全部文献 <ArrowRight size={15} aria-hidden="true" />
      </a>
    </aside>
  );
}

function TeamHeatmap() {
  const maxCount = Math.max(
    ...TEAM_DATA.flatMap((lab) => domainBreakdown(lab.papers).map(({ count }) => count)),
    1,
  );
  return (
    <div className="table-scroll team-heatmap sheet">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">研究团队</th>
            {categories.map(({ id, shortName }) => (
              <th scope="col" key={id}>
                {shortName}
              </th>
            ))}
            <th scope="col">
              活跃年份{' '}
              <small>
                {MIN_YEAR}–{MAX_YEAR}
              </small>
            </th>
          </tr>
        </thead>
        <tbody>
          {TEAM_DATA.map((lab) => {
            const start = lab.papers[0]?.year ?? lab.yearRange[0];
            const end = lab.papers[lab.papers.length - 1]?.year ?? lab.yearRange[1];
            return (
              <tr key={lab.id}>
                <th scope="row">
                  <a href={buildHashUrl('library', { params: { team: lab.id } })}>{lab.label}</a>
                </th>
                {domainBreakdown(lab.papers).map(({ id, count, shortName }) => (
                  <td key={id}>
                    <span
                      className={'heat-tile domain-' + id}
                      style={
                        {
                          '--heat': (count ? 12 + Math.ceil((count / maxCount) * 3) * 10 : 0) + '%',
                        } as CSSProperties
                      }
                      aria-label={shortName + ' · ' + count + ' 篇'}
                    >
                      {count || '—'}
                    </span>
                  </td>
                ))}
                <td className="gantt-cell">
                  <div className="gantt-track" aria-hidden="true">
                    <span
                      style={{
                        left: ((start - MIN_YEAR) / (YEAR_SPAN + 1)) * 100 + '%',
                        width: ((end - start + 1) / (YEAR_SPAN + 1)) * 100 + '%',
                      }}
                    />
                  </div>
                  <small>{start === end ? start : start + '–' + end}</small>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function TeamsView() {
  const [view, setView] = useState<'graph' | 'matrix'>('graph');
  const [selected, setSelected] = useState(SCHOOLS[0]?.id ?? OTHER_ID);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [year, setYear] = useState(MAX_YEAR);
  const [playing, setPlaying] = useState(false);
  const active = hovered || focused;
  const profile = TEAM_DATA.find(({ id }) => id === (active || selected));

  useEffect(() => {
    if (!playing) return;
    if (year >= MAX_YEAR) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setYear(year + 1), 440);
    return () => window.clearTimeout(timer);
  }, [playing, year]);

  return (
    <div className="view-stack teams-view">
      <header className="page-heading">
        <h1>{view === 'graph' ? '学者与研究团队' : '团队研究领域分布'}</h1>
        <p>
          {view === 'graph'
            ? '圆环表示研究领域占比，点选圆点查看论文。双圈标出带图解的论文，弧线连接有共同作者或关联版本的团队。'
            : '颜色越深，团队在该领域收录的论文越多。点击团队查看文献。'}
        </p>
      </header>
      <div className="team-toolbar">
        <div className="domain-legend" aria-label="领域图例">
          {categories.map(({ id, shortName }) => (
            <span key={id}>
              <CategoryDot categoryId={id} />
              {shortName}
            </span>
          ))}
        </div>
        <div className="segmented" role="group" aria-label="团队图谱视图">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={view === 'graph'}
            onClick={() => setView('graph')}
          >
            聚类图谱
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={view === 'matrix'}
            onClick={() => {
              setView('matrix');
              setPlaying(false);
              setHovered(null);
              setFocused(null);
            }}
          >
            热力矩阵
          </button>
        </div>
      </div>
      {view === 'matrix' ? (
        <TeamHeatmap />
      ) : (
        <div className="team-board">
          <div className="team-visual">
            <div className="graph-scroll" tabIndex={0} aria-label="可横向滚动的研究团队图谱">
              <svg className="team-svg" viewBox="0 0 1120 425" aria-label="十个研究团队、领域分布与文献">
                <defs>
                  {categories.map(({ id }) => (
                    <radialGradient id={'team-orb-' + id} key={id} cx="34%" cy="26%" r="81%">
                      <stop offset="0%" stopColor="var(--bg-sheet)" />
                      <stop offset="100%" stopColor={'var(--cat-' + id + ')'} stopOpacity=".36" />
                    </radialGradient>
                  ))}
                </defs>
                {categories.map(({ id }, index) => (
                  <g className={'team-zone domain-' + id} key={id}>
                    <rect x={index * 224 + 12} y="12" width="200" height="401" rx="19" />
                    <text x={index * 224 + 112} y="40">
                      {categories[index].shortName}
                    </text>
                  </g>
                ))}
                {linksThrough(year).map(({ first, second, title }) => {
                  const [, x, y] = POSITIONS_BY_TEAM.get(first)!;
                  const [, tx, ty] = POSITIONS_BY_TEAM.get(second)!;
                  return (
                    <path
                      key={first + second}
                      className={'team-arc' + (active === first || active === second ? ' is-lit' : '')}
                      d={
                        'M ' +
                        x +
                        ' ' +
                        y +
                        ' C ' +
                        (x - 118) +
                        ' ' +
                        (y + 53) +
                        ', ' +
                        (tx - 109) +
                        ' ' +
                        (ty - 56) +
                        ', ' +
                        tx +
                        ' ' +
                        ty
                      }
                    >
                      <title>{title}</title>
                    </path>
                  );
                })}
                {SCHOOLS.map((lab) => {
                  const [zone, x, y] = POSITIONS_BY_TEAM.get(lab.id)!;
                  const visible = lab.papers.filter((paper) => paper.year <= year);
                  const radius = 21 + visible.length * 1.65;
                  const dim = active && active !== lab.id;
                  const chosen = lab.id === selected;
                  let offset = 0;
                  return (
                    <g
                      key={lab.id}
                      className={
                        'team-node domain-' +
                        zone +
                        (dim ? ' is-dim' : '') +
                        (!visible.length ? ' is-future' : '')
                      }
                      transform={'translate(' + x + ' ' + y + ')'}
                      onPointerEnter={() => setHovered(lab.id)}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => setFocused(lab.id)}
                      onBlur={() => setFocused(null)}
                    >
                      <g
                        className="team-node-action"
                        role="button"
                        tabIndex={0}
                        aria-pressed={chosen}
                        aria-label={lab.label + ' · ' + visible.length + ' 篇'}
                        onClick={() => setSelected(lab.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelected(lab.id);
                          }
                        }}
                      >
                        <circle r={radius + 15} className="satellite-orbit" />
                        <circle r={radius + 7} className={chosen ? 'node-focus is-selected' : 'node-focus'} />
                        <circle r={radius - 4} className="team-orb" fill={'url(#team-orb-' + zone + ')'} />
                        <circle r={radius} className="donut-track" />
                        {domainBreakdown(visible).map(({ id, count }) => {
                          if (!count) return null;
                          const length = (count / visible.length) * 100;
                          const start = offset;
                          offset += length;
                          return (
                            <circle
                              key={id}
                              r={radius}
                              pathLength="100"
                              className="donut-segment"
                              transform="rotate(-90)"
                              stroke={'var(--cat-' + id + ')'}
                              strokeDasharray={length + ' ' + (100 - length)}
                              strokeDashoffset={-start}
                            />
                          );
                        })}
                        <text className="team-node-count" y="1">
                          {visible.length}
                        </text>
                        <text className="team-node-label" y={radius + 32}>
                          {lab.label}
                        </text>
                      </g>
                      {lab.papers.map((paper, index) => {
                        if (paper.year > year) return null;
                        const angle = (index / lab.papers.length) * Math.PI * 2 - Math.PI * 0.69;
                        const sx = Math.cos(angle) * (radius + 15);
                        const sy = Math.sin(angle) * (radius + 15);
                        return (
                          <a
                            className={'team-satellite domain-' + paper.categoryId}
                            key={paper.zoteroKey}
                            href={buildHashUrl('paper', { paperKey: paper.zoteroKey })}
                            aria-label={paper.titleZh}
                          >
                            <title>
                              {paperCitation(paper)} · {paper.titleZh}
                            </title>
                            <circle cx={sx} cy={sy} r="9" fill="transparent" />
                            {paper.figures.length > 0 && (
                              <circle cx={sx} cy={sy} r="6.5" className="satellite-ring" />
                            )}
                            <circle cx={sx} cy={sy} r="3.7" className="satellite-dot" />
                          </a>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>
            {OTHER && (
              <div className="independent-teams">
                <button
                  type="button"
                  className="btn"
                  aria-pressed={selected === OTHER_ID}
                  onClick={() => setSelected(OTHER_ID)}
                >
                  其他独立团队 · {OTHER.papers.filter((paper) => paper.year <= year).length} 篇{' '}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
            <div className="timeline">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (playing) setPlaying(false);
                  else {
                    if (year >= MAX_YEAR) setYear(MIN_YEAR);
                    setPlaying(true);
                  }
                }}
              >
                {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                {playing ? '暂停演进' : '播放演进'}
              </button>
              <label className="timeline-range">
                <span>{MIN_YEAR}</span>
                <input
                  type="range"
                  min={MIN_YEAR}
                  max={MAX_YEAR}
                  aria-label="图谱累计发表至"
                  value={year}
                  onChange={(event) => {
                    setPlaying(false);
                    setYear(Number(event.target.value));
                  }}
                />
                <span>{MAX_YEAR}</span>
              </label>
              <output className="tabular">{year} 年</output>
            </div>
          </div>
          {profile && <TeamProfile lab={profile} year={year} />}
        </div>
      )}
    </div>
  );
}
