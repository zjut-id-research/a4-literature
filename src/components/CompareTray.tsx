import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Scale, X } from 'lucide-react';
import { papersByKey } from '../dataLoader';
import { paperCitation } from '../editorial';
import { buildHashUrl, useApp } from '../state/AppContext';

export function CompareTray() {
  const { route, compareKeys, toggleCompareKey, clearCompareKeys } = useApp();
  const [expanded, setExpanded] = useState(false);

  if (route.page === 'compare' || compareKeys.length === 0) return null;

  return (
    <aside className={'compare-tray' + (expanded ? ' is-expanded' : '')} aria-label="对比栏">
      <button type="button" className="tray-toggle" aria-expanded={expanded} aria-controls="tray-selection" onClick={() => setExpanded(!expanded)}>
        <Scale size={16} aria-hidden="true" />
        <span>已选 {compareKeys.length} 篇</span>
        {expanded ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronUp size={15} aria-hidden="true" />}
      </button>
      <div id="tray-selection" hidden={!expanded}>
        <ul className="tray-papers">
          {compareKeys.map((key) => {
            const paper = papersByKey.get(key);
            return paper && (
              <li key={key}>
                <span title={paper.titleZh}>{paperCitation(paper)}</span>
                <button className="btn btn-icon" type="button" onClick={() => toggleCompareKey(key)} aria-label={'移出 ' + paper.titleZh}><X size={14} aria-hidden="true" /></button>
              </li>
            );
          })}
        </ul>
        <div className="tray-actions">
          <button type="button" className="btn" onClick={clearCompareKeys}>清空</button>
          <a href={buildHashUrl('compare')} className="btn btn-primary">进入对比 <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </aside>
  );
}
