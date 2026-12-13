import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, RefreshCw } from 'lucide-react';
import { LiteratureGalaxy } from '../components/LiteratureGalaxy';
import { papersByKey } from '../dataLoader';
import { coreReading } from '../data/coreReading';
import { paperCitation } from '../editorial';
import { buildHashUrl, useApp } from '../state/AppContext';
import '../styles/overview.css';

const topics = ['全部', '文字识读', '颜色与背景', '亮度与画质', '现实观察'] as const;
type Topic = (typeof topics)[number];

interface Finding {
  paper: string;
  topics: Exclude<Topic, '全部'>[];
  title: string;
  explanation: string;
  source: string;
}

const findings: Finding[] = [
  {
    paper: 'XZ5I75ZH', topics: ['文字识读', '亮度与画质'],
    title: '越过识读速度的平台后，提高对比仍能改善主观阅读质量。',
    explanation: '在加光显示的合成纹理实验中，25 人辨识快速呈现的英文词，亮度比 1.6∶1 起的三个实测档位未检出进一步提速。另一项 13 人的不限时段落阅读中，主观质量继续随亮度比提高。两项任务分别测速度和观感。',
    source: 'PDF 第 3–5 页图 1、图 3',
  },
  {
    paper: 'SXJ46XH3', topics: ['颜色与背景'],
    title: '虚拟物体调到全不透明，接触判断的信心高，辨别表现却未达到最佳。',
    explanation: '39 人使用带分区调光的 Magic Leap 2 判断虚拟立方体是否接触桌面。60% 档的辨别敏感度高于 100%，纹理也会影响结果。研究测的是表面接触判断，软件档位随设备光学和任务而变。',
    source: 'HAL v1 PDF 第 6–7 页图 3',
  },
  {
    paper: 'GRZRMTI3', topics: ['文字识读', '现实观察'],
    title: '把地图叠到远景上，找远处目标更容易出错。',
    explanation: '49 人的头显实验发现，叠加时找场景目标的错误更多，地图判断的错误却更少。两层都是 HoloLens 2 渲染的静态画面，真实背景上的短字和目标仍需分开测。',
    source: '第 9–10 页图 6、7',
  },
  {
    paper: '4SZVA987', topics: ['现实观察'],
    title: '少量 AR 提示下，坐姿积木任务的自评环境觉察与实物条件未检出差异。',
    explanation: '19 人体验实物、AR 和 VR 三种条件。AR 条件保留对真实房间和积木的直接观察，VR 条件的自评觉察较低。研究主要测自评，日常使用中的漏检率仍需直接测量。',
    source: 'PDF 第 5–8 页表 3、图 4–6',
  },
  {
    paper: 'V2EEHJGF', topics: ['颜色与背景'],
    title: '在有色背景上，同样的虚拟颜色缩小后可能看起来不同。',
    explanation: '同一种虚拟绿色叠在绿底上，缩小后看起来少了一点绿。换一组配色，变化可能不同。',
    source: '第 8–10 页表 V、图 3',
  },
  {
    paper: 'CXVKJHEF', topics: ['文字识读'],
    title: '第一代 HoloLens 上，暗底上的亮符号更容易看清缺口。',
    explanation: '相比亮底暗符号，暗底亮符号让参与者能多认对约 0.7 行视力表。测的是 C 形缺口方向，不能据此推算段落阅读速度。',
    source: '原文 PDF 第 10–11 页图 4、第 4.1 节',
  },
  {
    paper: '6XP4XTHU', topics: ['文字识读', '亮度与画质'],
    title: '透过头显读绿字，站着比走着更容易认小字。',
    explanation: "30 人戴头显朗读逐渐缩小的五字组。合并两种姿势看，调亮绿字后，参与者能读出更小的字。",
    source: '原文 PDF 第 7–10 页表 4、图 3–5',
  },
  {
    paper: 'PFXTY23Z', topics: ['文字识读', '颜色与背景'],
    title: 'Magic Leap 2 调暗背景后，浅色符号更好辨认，深色符号更难辨认。',
    explanation: '18 人戴着 Magic Leap 2 辨认 C 形符号的缺口。眼镜局部挡住环境光后，浅色符号配深底时表现改善，深色符号配浅底时表现下降。这项预印本研究测的是单个符号，连续阅读速度仍需另测。',
    source: '第 7 页图 5a、第 8 页表 2',
  },
  {
    paper: 'NN5AYY2M', topics: ['颜色与背景'],
    title: '纯色块测试中，绿、黄绿和青色的清晰度与舒适度评分较高。',
    explanation: '参与者给视野中央的彩色色块评分。室外测试在多云或阴凉处进行，照度为 1500–2000 勒克斯。阳光直射下的小字能否用同样的配色读清，还需专门测试。',
    source: '第 5 页测试环境、第 7–8 页图 6、7',
  },
  {
    paper: 'GSMNGBJ4', topics: ['亮度与画质'],
    title: '在光学台架上，AROMA 用更低的显示亮度达到了相近的静态图观感。',
    explanation: '参与者比较哪张静态图更接近没有环境光干扰的原图。按评分换算，同时调整全图明暗和局部细节，达到同样观感所需的显示亮度比未处理时低 31%–37%。这项结果来自室内光学台架，整机功耗、续航和文字识读要单独测量。',
    source: '第 11–12 页图 12',
  },
  {
    paper: 'E7ZLS26Q', topics: ['文字识读', '亮度与画质'],
    title: 'Read-AR 提供了同时测量阅读速度、画质和舒适度的方法。',
    explanation: '参与者在桌面光学装置上阅读英文小说，再评价画质和舒适度。预印本公开了不同文字和光学条件下的数据，正文未报告各条件之间的统计比较。要判断实际眼镜上的短提示能否读清，需要用相应设备和任务另测。',
    source: '第 11–12 页实验流程、第 16–17 页表 3',
  },
  {
    paper: 'GYULURQT', topics: ['文字识读', '亮度与画质'],
    title: '在早期透视头显的实验中，环境光变亮时，文字更难辨认。',
    explanation: 'Erickson 等人梳理了截至 2020 年的 14 篇研究，覆盖 10 款设备。已有实验观察到随环境照度升高而出现的识读下降，强光户外的数据仍少。新版眼镜可承受多亮的背景，需要重新测量。',
    source: '第 7 页第 5.3 节',
  },
  {
    paper: 'GYULURQT', topics: ['文字识读', '颜色与背景'],
    title: '早期设备的实验，对哪种文字底色最好读给出了不同答案。',
    explanation: '2020 年综述中的一些研究发现亮字配暗底更易辨认，另一些实验里深字配浅底读得更快。各研究的设备、背景和任务不同，选底色时需要回到具体使用场景验证。',
    source: '第 5–6 页第 5.1 节',
  },
];

const papersCovered = new Set(findings.map(({ paper }) => paper)).size;
const batchSize = 2;

function Findings() {
  const { route } = useApp();
  const [topic, setTopic] = useState<Topic>(() =>
    topics.find((label) => label === route.params.get('topic')) ?? '全部');
  const matches = findings
    .filter((item) => topic === '全部' || item.topics.includes(topic))
    .sort((a, b) => Number(coreReading.has(b.paper)) - Number(coreReading.has(a.paper)));
  const batches = Math.ceil(matches.length / batchSize);
  const [batch, setBatch] = useState(() => {
    const index = Number(route.params.get('batch'));
    return Number.isInteger(index) && index >= 0 && index < batches ? index : 0;
  });
  const visible = matches.slice(batch * batchSize, (batch + 1) * batchSize);
  const section = useRef<HTMLElement>(null);
  const back = buildHashUrl('overview', { params: { mode: route.params.get('mode'), topic, batch: String(batch) } });

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function update() {
      frame = 0;
      if (!element) return;
      const relativeTop = element.getBoundingClientRect().top / window.innerHeight;
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (1 - relativeTop) / .64));
      element.style.setProperty('--starlight', String(progress));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <section className="findings-section" ref={section} aria-labelledby="findings-title">
      <div className="findings-heading">
        <h2 id="findings-title" tabIndex={-1}>核心结论速览</h2>
        <span>摘自 {papersCovered} 篇精读文献</span>
      </div>
      <div className="findings-tools">
        <div className="findings-topics" role="group" aria-label="结论主题">
          {topics.map((label) => (
            <button type="button" key={label} aria-pressed={topic === label}
              onClick={() => { setTopic(label); setBatch(0); }}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="findings-next" onClick={() => setBatch((batch + 1) % batches)}>
          <RefreshCw size={15} aria-hidden="true" />换一批
          <span aria-hidden="true">{batch + 1} / {batches}</span>
        </button>
      </div>
      <p className="sr-only" role="status">{topic}，第 {batch + 1} 批，共 {batches} 批，本批 {visible.length} 条结论。</p>
      <div className="findings-list">
        {visible.map((finding) => {
          const paper = papersByKey.get(finding.paper);
          if (!paper) throw new Error('结论引用的文献缺失：' + finding.paper);
          return (
            <article className={'finding-note domain-' + paper.categoryId} key={finding.title}>
              <h3>{finding.title}</h3>
              <p>{finding.explanation}</p>
              <a className="finding-source" href={buildHashUrl('paper', { paperKey: finding.paper, params: { back } })}>
                <BookOpen size={16} aria-hidden="true" />
                <span><strong>{paperCitation(paper)}</strong><small>{finding.source}</small></span>
                <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only">查看文献详情</span>
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function OverviewView({ initialMode = 'fields' }: { initialMode?: 'fields' | 'teams' }) {
  function readFindings() {
    const heading = document.getElementById('findings-title');
    heading?.focus({ preventScroll: true });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  }

  return (
    <>
      <section className="atlas-hero" aria-labelledby="atlas-title">
        <div className="atlas-intro">
          <h1 id="atlas-title"><span>A4 虚实融合</span><span>主题文献库</span></h1>
          <p>戴上 AR 眼镜，什么背景会让文字难以读清？怎样调整字色和遮罩，才能同时看清文字与眼前的世界？</p>
          <div className="atlas-actions">
            <a className="atlas-library" href={buildHashUrl('library', { params: { scope: 'core' } })}>浏览核心 {coreReading.size} 篇 <ArrowRight size={17} aria-hidden="true" /></a>
            <button type="button" onClick={readFindings}>看核心结论 <ArrowDown size={16} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="atlas-galaxy"><LiteratureGalaxy key={initialMode} initialMode={initialMode} /></div>
      </section>
      <Findings />
    </>
  );
}
