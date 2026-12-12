import { getCategoryById } from '../dataLoader';
import { DOMAIN_NAMES, PRIORITY_LABELS } from '../editorial';
import type { CategoryId, ImplicationSourceType, PriorityId, TriStateField } from '../types';
import { HighlightedText } from './HighlightedText';

export function PriorityBadge({ priority }: { priority: PriorityId }) {
  return <span className={'badge priority-' + priority}>{PRIORITY_LABELS[priority]}</span>;
}

export function CategoryDot({ categoryId }: { categoryId: CategoryId }) {
  return (
    <span className="cat-dot" style={{ background: 'var(--cat-' + categoryId + ')' }} aria-hidden="true" />
  );
}

export function CategoryBadge({ categoryId }: { categoryId: CategoryId }) {
  return (
    <span className={'badge domain-badge domain-' + categoryId}>
      <CategoryDot categoryId={categoryId} />
      {getCategoryById(categoryId)?.shortName || DOMAIN_NAMES[categoryId]}
    </span>
  );
}

const SOURCE_LABELS: Record<ImplicationSourceType, string> = {
  paper_explicit: '论文建议',
  careful_extrapolation: '设计推演',
  none_direct: '机理与方法参考',
};

export function ImplicationSourceBadge({ sourceType }: { sourceType: ImplicationSourceType }) {
  return <span className={'badge evidence-' + sourceType}>{SOURCE_LABELS[sourceType]}</span>;
}

export function TriStateCell({ field }: { field?: TriStateField }) {
  if (field?.status !== 'reported' || !field.value?.trim()) {
    return (
      <div className="tristate">
        <span className="cell-muted">{field?.status === 'not_applicable' ? '不适用' : '原文未报告'}</span>
        {field?.sourceAnchor && <small>{field.sourceAnchor}</small>}
      </div>
    );
  }
  const value = field.value.trim();
  const lead = value.match(/^.{6,54}?(?=[（(；;。\n]|[，,](?!\d))/)?.[0] ?? value;
  return (
    <div className="tristate">
      <span>
        <strong>
          <HighlightedText text={lead} limit={1} />
        </strong>
        {value.length > lead.length && <span className="cell-secondary">{value.slice(lead.length)}</span>}
      </span>
      {field.sourceAnchor && <span className="anchor-chip">{field.sourceAnchor}</span>}
    </div>
  );
}
