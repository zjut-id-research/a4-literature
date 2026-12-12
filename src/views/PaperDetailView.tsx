import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, ExternalLink, Plus, Check } from 'lucide-react';
import {
  allPapers,
  BOUNDARY_DIMENSION_LABELS,
  categories,
  getArchetypeLabel,
  getRelationLabel,
  getTeamById,
  papersByKey,
  taxonomy,
} from '../dataLoader';
import { findingParts, mechanismParagraphs, paperCitation } from '../editorial';
import { buildHashUrl, useApp } from '../state/AppContext';
import { CategoryBadge, ImplicationSourceBadge, PriorityBadge, TriStateCell } from '../components/Badges';
import { FigurePreview } from '../components/FigurePreview';
import { GlossaryScopeProvider, GlossaryText } from '../components/GlossaryText';
import { Lightbox } from '../components/Lightbox';
import { PdfDownloadButton } from '../components/PdfDownloadButton';
import type { Core10Key, Deep12Key, PaperExperiment, PaperRecord } from '../types';

const DETAIL_TABS = [
  { id: 'findings', label: '核心发现' },
  { id: 'boundaries', label: '适用边界与设计' },
  { id: 'a4', label: 'A4 与关联文献' },
] as const;

type DetailTab = (typeof DETAIL_TABS)[number]['id'];

function ExperimentDetails({
  paper,
  experiment,
  onExperiment,
}: {
  paper: PaperRecord;
  experiment: PaperExperiment | undefined;
  onExperiment: (index: number) => void;
}) {
  const [showDepth, setShowDepth] = useState(false);
  const card = paper.nonEmpiricalCompareCard;
  if (!experiment && !card) return null;

  return (
    <section className="detail-section experiment-details" id="detail-parameters">
      <div className="section-heading">
        <h2>{experiment ? '实验参数' : '方法与参考'}</h2>
        {paper.experiments.length > 1 && (
          <select
            className="input-recessed"
            aria-label="选择实验"
            value={paper.experiments.indexOf(experiment!)}
            onChange={(event) => onExperiment(Number(event.target.value))}
          >
            {paper.experiments.map((exp, index) => (
              <option key={exp.expId} value={index}>
                {exp.expLabel}
              </option>
            ))}
          </select>
        )}
      </div>
      {experiment ? (
        <>
          <p>
            <GlossaryText text={experiment.summary} />
          </p>
          <div className="table-scroll">
            <table className="data-table detail-parameters-table">
              <thead>
                <tr>
                  <th scope="col">核心实验条件</th>
                  <th scope="col">原文记录</th>
                </tr>
              </thead>
              <tbody>
                {taxonomy.compareDimensionCatalog.core10.map(({ key, label }) => (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    <td>
                      <TriStateCell field={experiment.core10[key as Core10Key]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="btn"
            aria-expanded={showDepth}
            onClick={() => setShowDepth(!showDepth)}
          >
            <ChevronDown size={15} className={showDepth ? 'rotate-icon' : ''} aria-hidden="true" />
            {showDepth ? '收起' : '展开'}进阶光学与统计参数
          </button>
          {showDepth && (
            <div className="table-scroll">
              <table className="data-table detail-parameters-table">
                <thead>
                  <tr>
                    <th scope="col">进阶光学与统计参数</th>
                    <th scope="col">原文记录</th>
                  </tr>
                </thead>
                <tbody>
                  {taxonomy.compareDimensionCatalog.deep12.map(({ key, label }) => (
                    <tr key={key}>
                      <th scope="row">{label}</th>
                      <td>
                        <TriStateCell field={experiment.deep12[key as Deep12Key]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        card && (
          <dl className="method-list">
            <div>
              <dt>覆盖范围</dt>
              <dd>
                <GlossaryText text={card.scope} />
              </dd>
            </div>
            <div>
              <dt>框架与公式</dt>
              <dd>
                <GlossaryText text={card.coreFrameworkOrFormula} />
              </dd>
            </div>
            <div>
              <dt>可参考的结论</dt>
              <dd>
                <GlossaryText text={card.keyTakeawayForCompare} />
              </dd>
            </div>
            <div>
              <dt>原文位置</dt>
              <dd>
                <span className="anchor-chip">{card.sourceAnchor}</span>
              </dd>
            </div>
          </dl>
        )
      )}
    </section>
  );
}

export function PaperDetailView({ paperKey }: { paperKey: string }) {
  const { route, audienceMode, compareKeys, toggleCompareKey } = useApp();
  const paper = papersByKey.get(paperKey);
  const [localResearch, setLocalResearch] = useState<boolean | null>(null);
  useEffect(() => setLocalResearch(null), [audienceMode]);
  const [activeTab, setActiveTab] = useState<DetailTab>(() => {
    const tab = route.params.get('tab');
    return tab === '2' || tab === 'boundaries'
      ? 'boundaries'
      : tab === '3' || tab === 'a4'
        ? 'a4'
        : 'findings';
  });
  const [experimentIndex, setExperimentIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  if (!paper)
    return (
      <section className="empty-state">
        <h1>未找到这篇文献</h1>
        <a className="btn btn-primary" href={buildHashUrl('library')}>
          返回文献库
        </a>
      </section>
    );

  const requestedBack = route.params.get('back');
  const libraryHref = requestedBack?.startsWith('#/library?') ? requestedBack : buildHashUrl('library');
  const globalResearch = audienceMode === 'research';
  const research = localResearch ?? globalResearch;
  const team = getTeamById(paper.teamId);
  const selected = compareKeys.includes(paper.zoteroKey);
  const experiment = paper.experiments[experimentIndex];
  const hasParams = paper.experiments.length > 0 || Boolean(paper.nonEmpiricalCompareCard);
  const hasFindings = Boolean(
    paper.empiricalFindings.length ||
    paper.researchQuestionBrief ||
    paper.experimentOverviewBrief ||
    paper.mechanismExplanation ||
    paper.mechanismSections?.length ||
    paper.figures.length,
  );
  const related = allPapers
    .filter(
      (other) =>
        other.zoteroKey !== paperKey &&
        (other.primaryTag === paper.primaryTag ||
          (paper.teamId && paper.teamId !== 'other_teams' && other.teamId === paper.teamId)),
    )
    .slice(0, 6);
  const editedMechanisms = (paper.mechanismSections ?? []).flatMap((item) => {
    const body = item?.body?.trim() || item?.text?.trim() || item?.content?.trim();
    return body ? [{ title: item.title?.trim() || item.heading?.trim(), body }] : [];
  });
  const mechanisms = editedMechanisms.length
    ? editedMechanisms
    : mechanismParagraphs(paper.mechanismExplanation).map((body) => ({ title: undefined, body }));
  const metrics = (paper.keyMetrics ?? [])
    .flatMap((item) => {
      if (typeof item === 'string') return item.trim() ? [{ value: item.trim(), label: '' }] : [];
      if (
        !item ||
        !(typeof item.value === 'string' || typeof item.value === 'number') ||
        String(item.value).trim() === ''
      )
        return [];
      return [{ value: String(item.value) + (item.unit ? ' ' + item.unit : ''), label: item.label }];
    })
    .slice(0, 3);

  return (
    <GlossaryScopeProvider scopeKey={paperKey}>
      <div className="view-stack detail-view">
        <nav className="return-bar" aria-label="文献位置">
          <a href={libraryHref} className="btn return-link">
            <ArrowLeft size={16} aria-hidden="true" /> 返回文献库
          </a>
          <div className="breadcrumb">
            <a href={libraryHref}>文献库</a>
            <ChevronRight size={12} aria-hidden="true" />
            <a href={buildHashUrl('library', { params: { cat: paper.categoryId } })}>{paper.categoryName}</a>
            <ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page">{paperCitation(paper)}</span>
          </div>
        </nav>

        <header className={'detail-hero domain-' + paper.categoryId}>
          <div className="meta-line">
            <CategoryBadge categoryId={paper.categoryId} />
            <PriorityBadge priority={paper.priority} />
            <span>
              {paper.year} · {paper.itemType === 'preprint' ? '预印本 · ' : ''}
              {paper.venue}
            </span>
          </div>
          <h1>{paper.titleZh}</h1>
          {paper.titleZh !== paper.title && <p className="english-title">{paper.title}</p>}
          <div className="detail-authors">
            <span>{paper.authors.join(' · ')}</span>
            {team && team.id !== 'other_teams' && (
              <a href={buildHashUrl('library', { params: { team: team.id } })}>{team.shortName}</a>
            )}
            {paper.doi && (
              <a href={'https://doi.org/' + paper.doi} target="_blank" rel="noreferrer">
                DOI <ExternalLink size={12} aria-hidden="true" />
              </a>
            )}
          </div>
          {(paper.oneLineTakeaway || metrics.length > 0) && (
            <div className="hero-summary">
              {paper.oneLineTakeaway && (
                <p>
                  <GlossaryText text={paper.oneLineTakeaway} highlight />
                </p>
              )}
              {metrics.length > 0 && (
                <div className="key-metrics" aria-label="关键数据">
                  {metrics.map(({ value, label }, index) => (
                    <div key={index}>
                      <strong>{value}</strong>
                      {label && <span>{label}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="detail-actions">
            <div className="button-row">
              <PdfDownloadButton paper={paper} primary />
              {paper.experiments.length > 0 && (
                <button
                  type="button"
                  className="btn"
                  aria-pressed={selected}
                  onClick={() => toggleCompareKey(paperKey)}
                >
                  {selected ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                  {selected ? '已加入对比' : '加入对比'}
                </button>
              )}
            </div>
            {hasParams && (
              <button
                type="button"
                className="btn btn-subtle local-detail-toggle"
                aria-expanded={research && activeTab === 'boundaries'}
                onClick={() => {
                  if (research && activeTab === 'boundaries') setLocalResearch(globalResearch ? false : null);
                  else {
                    setLocalResearch(globalResearch ? null : true);
                    setActiveTab('boundaries');
                  }
                }}
              >
                <ChevronDown
                  size={16}
                  className={research && activeTab === 'boundaries' ? 'rotate-icon' : ''}
                  aria-hidden="true"
                />
                {research && activeTab === 'boundaries' ? '收起实验细节' : '展开完整实验参数'}
              </button>
            )}
          </div>
        </header>

        <div
          className="detail-tabs sliding-control"
          role="tablist"
          aria-label="文献内容"
          style={{ '--active-index': DETAIL_TABS.findIndex(({ id }) => activeTab === id) } as CSSProperties}
        >
          {DETAIL_TABS.map(({ id, label }, index) => (
            <button
              type="button"
              key={id}
              id={'tab-' + id}
              className="detail-tab"
              role="tab"
              aria-selected={activeTab === id}
              tabIndex={activeTab === id ? 0 : -1}
              aria-controls={'panel-' + id}
              onClick={() => setActiveTab(id)}
              onKeyDown={(event) => {
                const last = DETAIL_TABS.length - 1;
                const next =
                  event.key === 'ArrowRight'
                    ? (index + 1) % DETAIL_TABS.length
                    : event.key === 'ArrowLeft'
                      ? (index + last) % DETAIL_TABS.length
                      : event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                          ? last
                          : -1;
                if (next < 0) return;
                event.preventDefault();
                const nextId = DETAIL_TABS[next].id;
                setActiveTab(nextId);
                document.getElementById('tab-' + nextId)?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          id="panel-findings"
          role="tabpanel"
          aria-labelledby="tab-findings"
          hidden={activeTab !== 'findings'}
          className={'detail-columns' + (paper.figures.length ? ' has-figures' : '')}
        >
          <div className="detail-copy">
            {!hasFindings && (
              <section className="detail-section">
                <h2>关于这篇研究</h2>
                <p>可下载原文查阅实验与结论。</p>
                <p className="muted">研究类型 · {getArchetypeLabel(paper.archetype)}</p>
              </section>
            )}
            {paper.empiricalFindings.length > 0 && (
              <section className="detail-section">
                <h2>核心发现</h2>
                <div className="editorial-findings">
                  {paper.empiricalFindings.map((finding, index) => {
                    const { headline, body } = findingParts(finding);
                    return (
                      <article className="editorial-finding" key={index}>
                        <h3>
                          <GlossaryText text={headline} highlight />
                        </h3>
                        {body && (
                          <p>
                            <GlossaryText text={body} highlight />
                          </p>
                        )}
                        <div className="finding-meta">
                          {finding.metricAndUnit && <span>{finding.metricAndUnit}</span>}
                          {finding.sourceAnchor && (
                            <span className="anchor-chip">{finding.sourceAnchor}</span>
                          )}
                        </div>
                        {research && finding.researchDetail && (
                          <div className="research-note">
                            <GlossaryText text={finding.researchDetail} highlight />
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
            {mechanisms.length > 0 && (
              <section className="detail-section">
                <h2>机制解释</h2>
                {mechanisms.map(({ title, body }, index) => (
                  <article className="mechanism-section" key={index}>
                    {title && (
                      <h3>
                        <GlossaryText text={title} />
                      </h3>
                    )}
                    <p>
                      <GlossaryText text={body} highlight />
                    </p>
                  </article>
                ))}
              </section>
            )}
            {(paper.researchQuestionBrief || paper.experimentOverviewBrief) && (
              <section className="detail-section">
                <h2>研究问题与实验概况</h2>
                {paper.researchQuestionBrief && (
                  <p>
                    <GlossaryText text={paper.researchQuestionBrief} />
                  </p>
                )}
                {paper.experimentOverviewBrief && (
                  <p>
                    <GlossaryText text={paper.experimentOverviewBrief} />
                  </p>
                )}
              </section>
            )}
          </div>
          {paper.figures.length > 0 && (
            <aside className="detail-figures">
              <h2>配图与公式</h2>
              {paper.figures.map((figure, index) => (
                <FigurePreview
                  figure={figure}
                  key={figure.id}
                  eager={index === 0}
                  open={() => setLightbox(index)}
                />
              ))}
            </aside>
          )}
        </div>

        <div
          id="panel-boundaries"
          role="tabpanel"
          aria-labelledby="tab-boundaries"
          hidden={activeTab !== 'boundaries'}
          className="detail-copy"
        >
          {paper.applicableBoundaries.length > 0 && (
            <section className="detail-section">
              <h2>适用边界</h2>
              <div className="boundary-grid">
                {paper.applicableBoundaries.map((boundary, index) => (
                  <article key={index}>
                    <h3>{BOUNDARY_DIMENSION_LABELS[boundary.dimension] || boundary.dimension}</h3>
                    <p>
                      <GlossaryText text={boundary.detail} highlight />
                    </p>
                    {boundary.sourceAnchor && <span className="anchor-chip">{boundary.sourceAnchor}</span>}
                  </article>
                ))}
              </div>
            </section>
          )}
          {paper.enterpriseImplications.length > 0 && (
            <section className="detail-section">
              <h2>设计参考</h2>
              <div className="boundary-grid">
                {paper.enterpriseImplications.map((idea, index) => (
                  <article key={index}>
                    <ImplicationSourceBadge sourceType={idea.sourceType} />
                    <p>
                      <GlossaryText text={idea.content} highlight />
                    </p>
                    <div className="finding-meta">
                      <span>{idea.a4Relevance}</span>
                      {idea.sourceAnchor && <span className="anchor-chip">{idea.sourceAnchor}</span>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
          {research && hasParams && (
            <ExperimentDetails paper={paper} experiment={experiment} onExperiment={setExperimentIndex} />
          )}
          {!paper.applicableBoundaries.length &&
            !paper.enterpriseImplications.length &&
            !(research && hasParams) && (
              <section className="detail-section">
                <p className="muted">适用条件与限制可在原文中查阅。</p>
              </section>
            )}
        </div>

        <div
          id="panel-a4"
          role="tabpanel"
          aria-labelledby="tab-a4"
          hidden={activeTab !== 'a4'}
          className="detail-copy"
        >
          <section className="detail-section">
            <h2>A4 研究问题</h2>
            <div className="boundary-grid">
              {taxonomy.a4ResearchFramework.researchQuestions
                .filter(({ id }) => paper.rqMapping.includes(id as PaperRecord['rqMapping'][number]))
                .map(({ id, title, exactText }) => (
                  <article key={id}>
                    <h3>
                      <a href={buildHashUrl('library', { params: { rq: id } })}>
                        {id === 'extension' ? '' : id + ' · '}
                        {title}
                      </a>
                    </h3>
                    <p>{exactText}</p>
                  </article>
                ))}
            </div>
            {experiment?.deep12.a4DirectBenchmarkMapping?.status === 'reported' && (
              <p className="research-note">{experiment.deep12.a4DirectBenchmarkMapping.value}</p>
            )}
          </section>
          <section className="detail-section">
            <h2>细分主题</h2>
            <div className="pill-list">
              {categories
                .flatMap(({ tags }) => tags)
                .filter(({ id }) => id === paper.primaryTag || paper.secondaryTags.includes(id))
                .map(({ id, shortName }) => (
                  <a className="filter-pill" key={id} href={buildHashUrl('library', { params: { tag: id } })}>
                    {shortName}
                  </a>
                ))}
            </div>
          </section>
          {paper.relatedVersions.some(({ key }) => papersByKey.has(key)) && (
            <section className="detail-section">
              <h2>关联版本</h2>
              <div className="related-papers">
                {paper.relatedVersions.map(({ key, relation, note }) => {
                  const target = papersByKey.get(key);
                  return (
                    target && (
                      <a key={key} href={buildHashUrl('paper', { paperKey: key })}>
                        <span>
                          {getRelationLabel(relation)} · {paperCitation(target)}
                        </span>
                        <strong>{target.titleZh}</strong>
                        <span>{note}</span>
                      </a>
                    )
                  );
                })}
              </div>
            </section>
          )}
          {related.length > 0 && (
            <section className="detail-section">
              <h2>相关文献</h2>
              <div className="related-papers">
                {related.map((item) => (
                  <a key={item.zoteroKey} href={buildHashUrl('paper', { paperKey: item.zoteroKey })}>
                    <span>{paperCitation(item)}</span>
                    <strong>
                      {item.titleZh} <ArrowRight size={14} aria-hidden="true" />
                    </strong>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>

        {lightbox !== null && (
          <Lightbox figures={paper.figures} initialIndex={lightbox} onClose={() => setLightbox(null)} />
        )}
      </div>
    </GlossaryScopeProvider>
  );
}
