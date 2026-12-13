import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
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
import { CategoryBadge, PriorityBadge, TriStateCell } from '../components/Badges';
import { FigurePreview } from '../components/FigurePreview';
import { GlossaryScopeProvider, GlossaryText } from '../components/GlossaryText';
import { DesignQuestion, getReadingBrief, PaperReadingBrief } from '../components/PaperReadingBrief';
import { phaseOneReading } from '../phaseOneReading';
import { StudyPanels } from '../components/StudyPanels';
import { Lightbox } from '../components/Lightbox';
import { PdfDownloadButton } from '../components/PdfDownloadButton';
import { coreReading, readingGroups } from '../data/coreReading';
import { CoreReadingContent } from '../components/CoreReadingContent';
import type { Core10Key, Deep12Key, PaperExperiment, PaperFigure, PaperRecord } from '../types';

const DETAIL_TABS = [
  { id: 'findings', label: '核心发现' },
  { id: 'boundaries', label: '适用边界与设计' },
  { id: 'a4', label: 'A4 与关联文献' },
] as const;

const STUDY_TABS = [
  { id: 'method', label: '实验方法' },
  { id: 'findings', label: '核心发现' },
  { id: 'boundaries', label: '适用边界' },
  { id: 'a4', label: '与 A4 的关联' },
] as const;

type DetailTab = (typeof STUDY_TABS)[number]['id'];

const DESIGN_SECTIONS = [
  { sourceType: 'paper_explicit', title: '作者提出的设计建议' },
  { sourceType: 'careful_extrapolation', title: '团队推演的依据与应用' },
  { sourceType: 'none_direct', title: '机理与方法参考' },
] as const;

function FigureEvidence({
  figures,
  onOpen,
  children,
}: {
  figures: PaperFigure[];
  onOpen: (figure: PaperFigure) => void;
  children: ReactNode;
}) {
  if (!figures.length) return <>{children}</>;

  return (
    <div className="detail-evidence">
      <div className="detail-evidence-copy">{children}</div>
      <div className="detail-evidence-figures">
        {figures.map((figure) => (
          <FigurePreview
            key={figure.id}
            figure={figure}
            open={() => onOpen(figure)}
            showBoundary
          />
        ))}
      </div>
    </div>
  );
}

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
  const reading = coreReading.get(paperKey);
  const [showEvidence, setShowEvidence] = useState(() => route.params.has('tab'));
  const showingReading = reading && !showEvidence;
  const [localResearch, setLocalResearch] = useState<boolean | null>(null);
  useEffect(() => setLocalResearch(null), [audienceMode]);
  const study = phaseOneReading[paperKey];
  const [requestedTab, setActiveTab] = useState<DetailTab>(() => {
    const tab = route.params.get('tab');
    if (study && tab === 'method') return 'method';
    return tab === '2' || tab === 'boundaries'
      ? 'boundaries'
      : tab === '3' || tab === 'a4'
        ? 'a4'
        : 'findings';
  });
  const hideA4 = Boolean(study && audienceMode !== 'research');
  const activeTab = hideA4 && requestedTab === 'a4' ? 'findings' : requestedTab;
  useEffect(() => {
    if (hideA4 && requestedTab === 'a4') setActiveTab('findings');
  }, [hideA4, requestedTab]);
  const tabs = study ? (hideA4 ? STUDY_TABS.slice(0, 3) : STUDY_TABS) : DETAIL_TABS;
  const [experimentIndex, setExperimentIndex] = useState(0);
  const [lightboxId, setLightboxId] = useState<string | null>(null);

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
  const fromOverview = /^#\/overview(?:\?|$)/.test(requestedBack ?? '');
  const returnHref = /^#\/(?:library|overview)(?:\?|$)/.test(requestedBack ?? '') && requestedBack
    ? requestedBack
    : buildHashUrl('library');
  const globalResearch = audienceMode === 'research';
  const research = localResearch ?? globalResearch;
  const brief = getReadingBrief(paper);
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
  const findings = paper.empiricalFindings.map((finding) => ({ finding, ...findingParts(finding) }));
  const figuresBySection = new Map<string, PaperFigure[]>([
    ['question', []],
    ['method', []],
    ...findings.map(({ headline }): [string, PaperFigure[]] => ['finding:' + headline, []]),
    ...mechanisms.flatMap(({ title }): [string, PaperFigure[]][] => title ? [['mechanism:' + title, []]] : []),
  ]);
  for (const figure of paper.figures) {
    const placement = figure.placement;
    const key = placement && ('heading' in placement ? placement.section + ':' + placement.heading : placement.section);
    const group = (key && figuresBySection.get(key)) || figuresBySection.get('method');
    group?.push(figure);
  }
  const figuresAt = (key: string) => figuresBySection.get(key) ?? [];
  const questionFigures = figuresAt('question');
  const methodFigures = figuresAt('method');
  const showResearchCopy = research || !brief;
  const hasOverviewFigures = questionFigures.length > 0 || methodFigures.length > 0;
  const question = showResearchCopy ? paper.researchQuestionBrief : brief.question;
  const method = showResearchCopy ? paper.experimentOverviewBrief : brief.method;
  const furtherFinding = brief?.furtherIndex === undefined ? undefined : findings[brief.furtherIndex];
  const gallery = [...figuresBySection.values()].flat();
  const lightboxIndex = gallery.findIndex(({ id }) => id === lightboxId);
  const openFigure = (figure: PaperFigure) => setLightboxId(figure.id);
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
          <a href={returnHref} className="btn return-link">
            <ArrowLeft size={16} aria-hidden="true" /> {fromOverview ? '返回概览' : '返回文献库'}
          </a>
          <div className="breadcrumb">
            <a href={returnHref}>{fromOverview ? '概览' : '文献库'}</a>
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
            {reading && <span className="core-reading-label">{readingGroups[reading.group]}</span>}
            <span>
              {paper.year} · {paper.itemType === 'preprint' ? '预印本 · ' : ''}
              {paper.venue}
            </span>
          </div>
          <h1 aria-label={paper.titleZh}><GlossaryText text={paper.titleZh} /></h1>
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
          {showingReading ? null : study ? (
            <div className="hero-summary study-summary">
              <section className="study-questions">
                <h2>研究问题 <small>{study.questionSource}</small></h2>
                {study.questions.map((question, i) => (
                  <p key={question}>{study.questions.length > 1 && <strong>RQ{i + 1} </strong>}<GlossaryText abstract text={question} /></p>
                ))}
              </section>
              <section className="study-abstract">
                <h2>中文摘要 <small>原文第 1 页 · 分点译述</small></h2>
                <ul>
                  {study.abstract.map(([label, text]) => (
                    <li key={label}><strong>{label}</strong><span><GlossaryText abstract text={text} /></span></li>
                  ))}
                </ul>
              </section>
            </div>
          ) : brief ? (
            <PaperReadingBrief paper={paper} brief={brief} />
          ) : paper.oneLineTakeaway && (
            <p className="hero-summary"><GlossaryText text={paper.oneLineTakeaway} /></p>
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
            {!showingReading && !study && hasParams && (
              <button
                type="button"
                className="btn btn-subtle local-detail-toggle"
                aria-expanded={research}
                onClick={() => {
                  setLocalResearch(!research);
                  if (!research && activeTab === 'a4') setActiveTab('findings');
                }}
              >
                <ChevronDown size={16} className={research ? 'rotate-icon' : ''} aria-hidden="true" />
                {research ? '收起研究细节' : '展开研究细节与参数'}
              </button>
            )}
          </div>
        </header>

        {reading && (hasFindings || hasParams || study) && (
          <div className="segmented reading-mode" role="group" aria-label="详情内容">
            <button type="button" className="segmented-btn" aria-pressed={!showEvidence} onClick={() => setShowEvidence(false)}>
              文献阅读
            </button>
            <button type="button" className="segmented-btn" aria-pressed={showEvidence} onClick={() => setShowEvidence(true)}>
              {paper.figures.length ? '图表与证据' : '结构化证据'}
            </button>
          </div>
        )}
        {showingReading ? <CoreReadingContent key={audienceMode} reading={reading} research={globalResearch} /> : <>
        <div
          className="detail-tabs sliding-control"
          role="tablist"
          aria-label="文献内容"
          style={{ '--items': tabs.length, '--active-index': tabs.findIndex(({ id }) => activeTab === id) } as CSSProperties}
        >
          {tabs.map(({ id, label }, index) => (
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
                const last = tabs.length - 1;
                const next =
                  event.key === 'ArrowRight'
                    ? (index + 1) % tabs.length
                    : event.key === 'ArrowLeft'
                      ? (index + last) % tabs.length
                      : event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                          ? last
                          : -1;
                if (next < 0) return;
                event.preventDefault();
                const nextId = tabs[next].id;
                setActiveTab(nextId);
                document.getElementById('tab-' + nextId)?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {study ? (
          <StudyPanels key={activeTab} paper={paper} study={study} tab={activeTab}
            research={globalResearch} onOpen={openFigure} related={related} />
        ) : <>
        <div
          id="panel-findings"
          role="tabpanel"
          aria-labelledby="tab-findings"
          hidden={activeTab !== 'findings'}
          className="detail-copy detail-findings"
        >
            {!hasFindings && (
              <section className="detail-section">
                <h2>关于这篇研究</h2>
                <p>本条目已收录书目信息和原版 PDF。研究方法与结论可在原文中查阅。</p>
                <p className="muted">研究类型 · {getArchetypeLabel(paper.archetype)}</p>
              </section>
            )}
            {brief?.furtherFinding && furtherFinding && !figuresAt('finding:' + furtherFinding.headline).length && (
              <section className="detail-section">
                <h2>{paper.zoteroKey === 'E7ZLS26Q' ? '数据是怎样采集的' : paper.archetype === 'model_standard' ? '怎样读测量结果' : '还有什么发现'}</h2>
                <p><GlossaryText text={brief.furtherFinding} /></p>
                <span className="anchor-chip">{furtherFinding.finding.sourceAnchor}</span>
              </section>
            )}
            {hasOverviewFigures && ((showResearchCopy && question) || questionFigures.length > 0) && (
              <section className="detail-section">
                <FigureEvidence figures={questionFigures} onOpen={openFigure}>
                  <h2>研究问题</h2>
                  {question && <p><GlossaryText text={question} /></p>}
                </FigureEvidence>
              </section>
            )}
            {hasOverviewFigures && ((showResearchCopy && method) || methodFigures.length > 0) && (
              <section className="detail-section">
                <FigureEvidence figures={methodFigures} onOpen={openFigure}>
                  <h2>{paper.archetype === 'review' ? '文献怎么筛选' : '研究怎么做'}</h2>
                  {method && <p><GlossaryText text={method} /></p>}
                </FigureEvidence>
              </section>
            )}
            {!hasOverviewFigures && showResearchCopy && (question || method) && (
              <section className="detail-section">
                <h2>研究问题与实验概况</h2>
                {question && (
                  <p>
                    <GlossaryText text={question} />
                  </p>
                )}
                {method && (
                  <p>
                    <GlossaryText text={method} />
                  </p>
                )}
              </section>
            )}
            {research && metrics.length > 0 && (
              <section className="detail-section">
                <h2>研究指标</h2>
                <div className="key-metrics">
                  {metrics.map(({ value, label }, index) => (
                    <div key={index}>
                      <strong><GlossaryText text={value} /></strong>
                      {label && <span><GlossaryText text={label} /></span>}
                    </div>
                  ))}
                </div>
              </section>
            )}
            {findings.some(({ headline }) => showResearchCopy || figuresAt('finding:' + headline).length > 0) && (
              <section className="detail-section">
                <h2>{showResearchCopy ? '逐项研究结果' : '研究结果与配图'}</h2>
                <div className="editorial-findings">
                  {findings.map(({ finding, headline, body }, index) => {
                    const figures = figuresAt('finding:' + headline);
                    if (!showResearchCopy && !figures.length) return null;
                    const explanation = !showResearchCopy && index === brief?.furtherIndex
                      ? brief.furtherFinding || body
                      : body;
                    return (
                      <article className="editorial-finding" key={index}>
                        <FigureEvidence figures={figures} onOpen={openFigure}>
                        <h3>
                          <GlossaryText text={headline} />
                        </h3>
                        {explanation && (
                          <p>
                            <GlossaryText text={explanation} />
                          </p>
                        )}
                        <div className="finding-meta">
                          {research && finding.metricAndUnit && (
                            <span><GlossaryText text={finding.metricAndUnit} /></span>
                          )}
                          {finding.sourceAnchor && (
                            <span className="anchor-chip">{finding.sourceAnchor}</span>
                          )}
                        </div>
                        {research && finding.researchDetail && (
                          <div className="research-note">
                            <GlossaryText text={finding.researchDetail} />
                          </div>
                        )}
                        </FigureEvidence>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
            {mechanisms.some(({ title }) => showResearchCopy || (title && figuresAt('mechanism:' + title).length > 0)) && (
              <section className="detail-section">
                <h2>机制解释</h2>
                {mechanisms.map(({ title, body }, index) => {
                  const figures = title ? figuresAt('mechanism:' + title) : [];
                  if (!showResearchCopy && !figures.length) return null;
                  return (
                  <article className="mechanism-section" key={index}>
                    <FigureEvidence figures={figures} onOpen={openFigure}>
                    {title && (
                      <h3>
                        <GlossaryText text={title} />
                      </h3>
                    )}
                    <p>
                      <GlossaryText text={body} />
                    </p>
                    </FigureEvidence>
                  </article>
                  );
                })}
              </section>
            )}
            {research && hasParams && activeTab === 'findings' && (
              <ExperimentDetails paper={paper} experiment={experiment} onExperiment={setExperimentIndex} />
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
                      <GlossaryText text={boundary.detail} />
                    </p>
                    {boundary.sourceAnchor && <span className="anchor-chip">{boundary.sourceAnchor}</span>}
                  </article>
                ))}
              </div>
            </section>
          )}
          {DESIGN_SECTIONS.map(({ sourceType, title }) => {
            const ideas = paper.enterpriseImplications.filter((idea) => idea.sourceType === sourceType);
            if (!ideas.length || (sourceType === 'careful_extrapolation' && brief && !research)) return null;
            return (
              <section className="detail-section" key={sourceType}>
                <h2>{title}</h2>
                <div className="reading-ideas">
                  {ideas.map((idea, index) => (
                    <article key={index}>
                      <p><GlossaryText text={idea.content} /></p>
                      {idea.sourceAnchor && <span className="anchor-chip">{idea.sourceAnchor}</span>}
                      {research && idea.a4Relevance && (
                        <p className="research-note"><strong>团队对 A4 的解读 · </strong><GlossaryText text={idea.a4Relevance} /></p>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
          {brief && <DesignQuestion paper={paper} brief={brief} />}
          {research && hasParams && activeTab === 'boundaries' && (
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
            {research && experiment?.deep12.a4DirectBenchmarkMapping?.status === 'reported' && (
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

        </>}
        {lightboxIndex >= 0 && (
          <Lightbox figures={gallery} initialIndex={lightboxIndex} onClose={() => setLightboxId(null)} />
        )}
        </>}
      </div>
    </GlossaryScopeProvider>
  );
}
