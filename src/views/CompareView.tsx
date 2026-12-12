import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Filter, Pin, Plus, X } from 'lucide-react';
import { allPapers, isComparable, papersByKey, taxonomy } from '../dataLoader';
import { A4_PILOT1_BASELINE, A4_PILOT1_KEY, COMPARE_PRESETS } from '../data/presets';
import { paperCitation } from '../editorial';
import { buildHashUrl, useApp } from '../state/AppContext';
import { TriStateCell } from '../components/Badges';
import { PdfDownloadButton } from '../components/PdfDownloadButton';
import type { Core10Key, Deep12Key, PaperExperiment, PaperRecord, TriStateField } from '../types';

const PRESETS = COMPARE_PRESETS.filter(
  ({ paperKeys }) =>
    paperKeys.length >= 2 && paperKeys.every((key) => papersByKey.get(key)?.experiments.length),
);
const DEFAULT_KEYS =
  PRESETS.find(({ id }) => id === 'core-empirical')?.paperKeys ??
  allPapers
    .filter((paper) => paper.compareEligible && paper.experiments.length)
    .slice(0, 4)
    .map((paper) => paper.zoteroKey);
const SUMMARY: { label: string; key: Core10Key }[] = [
  { label: '硬件光学', key: 'deviceAndOptics' },
  { label: '样本规模', key: 'sampleSizeAndDemographics' },
  { label: '核心场景', key: 'backgroundCondition' },
  { label: '核心结论', key: 'keyQuantitativeResult' },
];
type Group = 'core10' | 'deep12';
type Column = { key: string; paper?: PaperRecord; exp?: PaperExperiment };

function getField(exp: PaperExperiment | undefined, group: Group, id: string): TriStateField | undefined {
  return group === 'core10' ? exp?.core10[id as Core10Key] : exp?.deep12[id as Deep12Key];
}

// Keep each synopsis tied to the specific experiment. Full values and page anchors follow in the table.
const SYNOPSES: Record<string, [string, string, string, string]> = {
  [A4_PILOT1_KEY + '/exp1']: [
    '光学透视智能眼镜',
    '5 人，探索性预实验',
    '室内白屏与室外水泥地',
    '190 次试次中，14 次报告看不清，176 次有主观评分。',
  ],
  'NN5AYY2M/exp1': [
    'Xreal Air 与 HoloLens 2',
    '30 人',
    '室内外 4 种背景，216 个纯色块',
    'HSB 亮度 90% 时，清晰度与舒适度较均衡。',
  ],
  'NN5AYY2M/exp2': [
    'Xreal Air 与 HoloLens 2',
    '12 名设计参与者',
    '室内外原型工作坊',
    '参与者用色卡区分警报、地标和信息层级。',
  ],
  'PFXTY23Z/exp1': [
    'Magic Leap 2',
    '18 人',
    '3 lx 和 3200 lx 的均匀背景',
    '开启调光后，Landolt C 视标在深色模式下更易辨认，在浅色模式下更难辨认。',
  ],
  'GSMNGBJ4/exp1': [
    '定制双眼分视仪',
    '正式实验 40 人，分析 36 人',
    '纯色与 1/f 噪声背景',
    '加光对比度 3:1–10:1 时，同等主观画质所需亮度降低 31%–37%。',
  ],
  'GSMNGBJ4/exp2': [
    'Ray-Ban Display 与 Quest 3',
    '设备测试，无参与者',
    '画质仿真与端侧性能测试',
    'Ray-Ban Display 锁频下异步处理耗时 3.99 ms/帧，未计系统合成。',
  ],
  'E7ZLS26Q/exp1': [
    '改装 Wheatstone AR 立体镜',
    '108 人',
    '暗背景、客厅与厨房照片',
    '发布 11,600 条阅读速度记录，预印本未报告条件间差异。',
  ],
};

const SHORT_TITLES: Record<string, string> = {
  NN5AYY2M: '室内外配色研究',
  PFXTY23Z: '分区调光与界面极性',
  GSMNGBJ4: 'AROMA 色调映射',
  E7ZLS26Q: 'Read-AR 阅读数据集',
};
const EXPERIMENT_LABELS: Record<string, string> = {
  'NN5AYY2M/exp1': '纯色块评分',
  'NN5AYY2M/exp2': '设计师工作坊',
  'GSMNGBJ4/exp1': '主观画质评测',
  'GSMNGBJ4/exp2': '端侧性能与仿真',
};

function ExecutiveSummary({
  columns,
  pinnedKey,
  diffOnly,
}: {
  columns: Column[];
  pinnedKey: string | null;
  diffOnly: boolean;
}) {
  return (
    <tbody className="compare-summary" aria-label="实验比较摘要">
      {SUMMARY.map(({ label, key: dimension }, index) => {
        const values = columns.map(
          ({ key, exp }) => SYNOPSES[key + '/' + exp?.expId]?.[index] ?? exp?.core10[dimension]?.value,
        );
        if (diffOnly && values.length > 1 && new Set(values).size === 1) return null;
        return (
          <tr key={dimension}>
            <th scope="row">{label}</th>
            {columns.map(({ key, exp }, i) => (
              <td key={key} className={pinnedKey === key ? 'pinned-cell' : undefined}>
                {values[i] || <TriStateCell field={exp?.core10[dimension]} />}
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}

export function CompareView() {
  const { route, compareKeys, setCompareKeys, navigate } = useApp();
  const [baseline, setBaseline] = useState(true);
  const [pinnedKey, setPinnedKey] = useState<string | null>(A4_PILOT1_KEY);
  const [diffOnly, setDiffOnly] = useState(false);
  const [showDepth, setShowDepth] = useState(false);
  const [expIndexes, setExpIndexes] = useState<Record<string, number>>({});
  const [candidate, setCandidate] = useState('');
  const matrix = useRef<HTMLDivElement>(null);
  const tableHead = useRef<HTMLTableSectionElement>(null);
  const sharedKeys = route.params.get('keys');

  useEffect(() => {
    if (!sharedKeys) return;
    const valid = sharedKeys
      .split(',')
      .map((key) => key.trim().toUpperCase())
      .filter(isComparable);
    if (valid.length) setCompareKeys(valid);
    navigate('compare', { replace: true });
  }, [navigate, setCompareKeys, sharedKeys]);

  useEffect(() => {
    const wrapper = matrix.current;
    const head = tableHead.current;
    if (!wrapper || !head) return;
    const narrow = window.matchMedia('(max-width: 1200px)');
    function alignHead() {
      if (!wrapper || !head) return;
      const rect = wrapper.getBoundingClientRect();
      const gap = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
      wrapper.classList.toggle('head-stuck', rect.top < gap);
      const offset = narrow.matches
        ? Math.max(0, Math.min(gap - rect.top, rect.height - head.offsetHeight))
        : 0;
      wrapper.style.setProperty('--mobile-head-offset', offset + 'px');
    }
    alignHead();
    window.addEventListener('scroll', alignHead, { passive: true });
    window.addEventListener('resize', alignHead);
    const observer = new ResizeObserver(alignHead);
    observer.observe(wrapper);
    observer.observe(head);
    return () => {
      window.removeEventListener('scroll', alignHead);
      window.removeEventListener('resize', alignHead);
      observer.disconnect();
    };
  }, []);

  const keys = compareKeys.length ? compareKeys : DEFAULT_KEYS;
  const activePreset = PRESETS.find(
    ({ paperKeys }) => paperKeys.length === keys.length && paperKeys.every((key) => keys.includes(key)),
  );
  const baselineExperiment = A4_PILOT1_BASELINE.experiment;
  const columns: Column[] = keys.flatMap((key) => {
    const paper = papersByKey.get(key);
    return paper
      ? [{ key, paper, exp: paper.experiments[expIndexes[key] ?? 0] ?? paper.experiments[0] }]
      : [];
  });
  if (baseline) columns.unshift({ key: A4_PILOT1_KEY, exp: baselineExperiment });
  const pinnedIndex = columns.findIndex(({ key }) => key === pinnedKey);
  if (pinnedIndex > 0) columns.unshift(...columns.splice(pinnedIndex, 1));

  function visibleRows(group: Group) {
    return taxonomy.compareDimensionCatalog[group].filter(({ key }) => {
      if (!diffOnly) return true;
      const signatures = columns
        .filter(({ exp }) => exp)
        .map(({ exp }) => {
          const field = getField(exp, group, key);
          return (field?.status ?? 'not_reported') + ':' + (field?.value?.trim().toLocaleLowerCase() ?? '');
        });
      return signatures.length <= 1 || new Set(signatures).size > 1;
    });
  }

  function renderRows(group: Group, label: string) {
    return (
      <tbody>
        <tr className="compare-section-label">
          <th scope="rowgroup" colSpan={columns.length + 1}>
            {label}
          </th>
        </tr>
        {visibleRows(group).map(({ key, label: name }) => (
          <tr key={key}>
            <th scope="row" className="matrix-dimension">
              {name}
            </th>
            {columns.map((column) => (
              <td key={column.key} className={pinnedKey === column.key ? 'pinned-cell' : undefined}>
                <TriStateCell field={getField(column.exp, group, key)} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  }

  return (
    <div className="view-stack compare-view">
      <header className="page-heading">
        <h1>实验对比</h1>
        <p>并排查看设备、任务与结果，判断不同研究的条件是否可比。</p>
      </header>
      <section className="preset-section" aria-label="对比预设">
        <div className="compare-presets">
          {PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.id}
              aria-pressed={activePreset?.id === preset.id}
              onClick={() => {
                setCompareKeys(preset.paperKeys);
                setBaseline(preset.pinA4Baseline);
                setPinnedKey(preset.pinA4Baseline ? A4_PILOT1_KEY : null);
                setExpIndexes({});
                setCandidate('');
              }}
            >
              <strong>{preset.title}</strong>
              <span>{preset.subtitle}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="compare-toolbar">
        <div className="button-row">
          <button
            type="button"
            className="btn"
            aria-pressed={baseline}
            onClick={() => {
              setBaseline(!baseline);
              if (!baseline) setPinnedKey(A4_PILOT1_KEY);
              else if (pinnedKey === A4_PILOT1_KEY) setPinnedKey(null);
            }}
          >
            <Pin size={15} aria-hidden="true" /> A4 预实验基准
          </button>
          <button
            type="button"
            className="btn"
            aria-pressed={diffOnly}
            onClick={() => setDiffOnly(!diffOnly)}
          >
            <Filter size={15} aria-hidden="true" /> 仅看差异
          </button>
          <button
            type="button"
            className="btn"
            aria-expanded={showDepth}
            onClick={() => setShowDepth(!showDepth)}
          >
            <ChevronDown className={showDepth ? 'rotate-icon' : ''} size={15} aria-hidden="true" />
            {showDepth ? '收起' : '展开'}进阶光学与统计参数
          </button>
        </div>
        <div className="button-row compare-add-picker">
          <select
            className="input-recessed"
            aria-label="选择添加的文献"
            value={candidate}
            disabled={keys.length >= 4}
            onChange={(event) => setCandidate(event.target.value)}
          >
            <option value="">{keys.length >= 4 ? '已满 4 篇，先移出再添加' : '选择文献'}</option>
            {allPapers
              .filter((paper) => paper.experiments.length > 0 && !keys.includes(paper.zoteroKey))
              .map((paper) => (
                <option key={paper.zoteroKey} value={paper.zoteroKey}>
                  {paperCitation(paper) + ' · ' + paper.titleZh}
                </option>
              ))}
          </select>
          <button
            type="button"
            className="btn"
            disabled={!candidate || keys.length >= 4}
            onClick={() => {
              setCompareKeys([...keys, candidate]);
              setCandidate('');
            }}
          >
            <Plus size={15} aria-hidden="true" /> 添加
          </button>
        </div>
      </div>

      <div
        className="compare-matrix sheet"
        style={{ '--columns': columns.length } as CSSProperties}
        ref={matrix}
        tabIndex={0}
        aria-label="实验条件对比表，可在窄屏上横向滚动"
      >
        <table className="data-table compare-table">
          <thead ref={tableHead}>
            <tr>
              <th scope="col">实验维度</th>
              {columns.map(({ key, paper }) => (
                <th scope="col" key={key} className={key === pinnedKey ? 'pinned-cell' : undefined}>
                  <div className="matrix-topline">
                    <span>
                      {paper ? paperCitation(paper) : A4_PILOT1_BASELINE.shortTitle}
                      {paper?.itemType === 'preprint' && <span className="matrix-preprint">预印本</span>}
                    </span>
                    <div className="matrix-actions">
                      <button
                        type="button"
                        className="btn btn-icon"
                        aria-pressed={key === pinnedKey}
                        aria-label={key === pinnedKey ? '取消固定列' : '固定到首列'}
                        onClick={() => setPinnedKey(key === pinnedKey ? null : key)}
                      >
                        <Pin size={13} aria-hidden="true" />
                      </button>
                      {paper && (
                        <button
                          type="button"
                          className="btn btn-icon"
                          aria-label={'移出 ' + paper.titleZh}
                          onClick={() => setCompareKeys(keys.filter((item) => item !== key))}
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  {paper ? (
                    <a
                      className="matrix-paper-title"
                      title={[paper.titleZh, paper.venue].join(' · ')}
                      href={buildHashUrl('paper', { paperKey: key })}
                    >
                      {SHORT_TITLES[key] ?? paper.titleZh} <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="matrix-paper-title">字色与白遮罩 · 室内外场景</span>
                  )}
                  {paper && <PdfDownloadButton paper={paper} />}
                  {paper && paper.experiments.length > 1 && (
                    <select
                      className="input-recessed"
                      aria-label={paperCitation(paper) + ' 的实验'}
                      value={expIndexes[key] ?? 0}
                      onChange={(event) =>
                        setExpIndexes({ ...expIndexes, [key]: Number(event.target.value) })
                      }
                    >
                      {paper.experiments.map((experiment, index) => (
                        <option key={experiment.expId} title={experiment.expLabel} value={index}>
                          {EXPERIMENT_LABELS[key + '/' + experiment.expId] ?? experiment.expLabel}
                        </option>
                      ))}
                    </select>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <ExecutiveSummary columns={columns} pinnedKey={pinnedKey} diffOnly={diffOnly} />
          {renderRows('core10', '核心实验条件')}
          {showDepth && renderRows('deep12', '进阶光学与统计参数')}
        </table>
      </div>
    </div>
  );
}
