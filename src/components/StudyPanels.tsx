import { useState } from 'react';
import { BOUNDARY_DIMENSION_LABELS, papersByKey, taxonomy } from '../dataLoader';
import { buildHashUrl } from '../state/AppContext';
import { paperCitation } from '../editorial';
import type { phaseOneReading } from '../phaseOneReading';
import type { PaperFigure, PaperRecord } from '../types';
import { FigureStack } from './FigureStack';
import { GlossaryText } from './GlossaryText';
import './StudyPanels.css';

type Props = {
  paper: PaperRecord;
  study: NonNullable<typeof phaseOneReading[string]>;
  tab: 'method' | 'findings' | 'boundaries' | 'a4';
  research: boolean;
  onOpen: (figure: PaperFigure) => void;
  related: PaperRecord[];
};

export function StudyPanels({ paper, study, tab, research, onOpen, related }: Props) {
  const [index, setIndex] = useState(0);
  const figures = paper.figures.filter(f => tab === 'method'
    ? f.placement?.section === 'method'
    : tab === 'findings' && f.placement?.section === 'finding');
  const versions = paper.relatedVersions.flatMap(({key}) => papersByKey.get(key) ?? []);
  const refs = [...new Set([...versions, ...related])];
  return (
    <div className="detail-copy" id={'panel-' + tab} role="tabpanel" aria-labelledby={'tab-' + tab}>
      <section className={'detail-section study-panel' + (figures.length ? ' with-stack' : '')}>
        <div className="study-text">
          {tab === 'method' && (research ? study.methods.map(({label,text,source}) => (
            <article key={label}>
              <h3>{label}</h3>
              <p><GlossaryText text={text} /></p>
              <small className="anchor-chip">{source}</small>
            </article>
          )) : study.simple.map((text,i) => (
            <article key={text}>
              <h3>{['实验场景','参与者的任务','如何测量'][i]}</h3>
              <p><GlossaryText text={text} /></p>
            </article>
          )))}
          {tab === 'findings' && paper.empiricalFindings.map(f => (
            <article key={f.headline}>
              <h3><GlossaryText text={f.headline ?? ''} /></h3>
              <p><GlossaryText text={f.claim} /></p>
              <div className="study-evidence">
                {figures.map((fig,i) => {
                  const placement = fig.placement;
                  if (placement?.section !== 'finding' || placement.heading !== f.headline) return null;
                  const num = fig.sourceAnchor.match(/(?:Fig(?:ure)?\.?|图)\s*(\d+[a-z]?)/i)?.[1];
                  return <button type="button" key={fig.id} aria-pressed={index === i}
                    onClick={() => setIndex(i)}>{num ? '图 ' + num : fig.caption}</button>;
                })}
                <small className="anchor-chip">{f.sourceAnchor}</small>
              </div>
              {research && f.researchDetail && <details className="study-stats">
                <summary>查看数据与分析</summary>
                <p><GlossaryText text={f.researchDetail} /></p>
              </details>}
            </article>
          ))}
          {tab === 'boundaries' && paper.applicableBoundaries.map(b => (
            <article key={b.dimension}>
              <h3>{BOUNDARY_DIMENSION_LABELS[b.dimension]}</h3>
              <p><GlossaryText text={b.detail} /></p>
              <small className="anchor-chip">{b.sourceAnchor}</small>
            </article>
          ))}
          {tab === 'a4' && research && <>
            <article>
              <h3>可在 A4 中验证的假设</h3>
              <small className="anchor-chip">团队推演，需在目标眼镜上另测</small>
              {study.links.map(text => <p key={text}><GlossaryText text={text} /></p>)}
            </article>
            <article>
              <h3>对应的研究问题</h3>
              {taxonomy.a4ResearchFramework.researchQuestions.filter(q => paper.rqMapping.some(id => id === q.id)).map(q =>
                <p key={q.id}><a href={buildHashUrl('library',{params:{rq:q.id}})}>{q.title}</a> · {q.exactText}</p>)}
            </article>
            {refs.length > 0 && <article>
              <h3>关联版本与文献</h3>
              {refs.map(item => <p key={item.zoteroKey}><a href={buildHashUrl('paper',{paperKey:item.zoteroKey})}>
                {paperCitation(item)} · {item.titleZh}</a></p>)}
            </article>}
          </>}
        </div>
        {figures.length > 0 && <aside aria-label="原文配图" className="study-figures">
          <FigureStack figures={figures} onOpen={onOpen} index={index} onIndexChange={setIndex} />
        </aside>}
      </section>
    </div>
  );
}