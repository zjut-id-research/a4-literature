import type { PaperRecord } from '../types';
import { GlossaryText } from './GlossaryText';

interface Brief {
  question: string;
  method: string;
  result: string;
  boundary: string;
  findingIndex: number;
  furtherFinding?: string;
  furtherIndex?: number;
  designQuestion?: string;
}

// Indices refer to the verified finding order, so citations follow the original record.
const briefs: Partial<Record<string, Brief>> = {
  GRZRMTI3: {
    question: '把地图叠在场景上，还是放在旁边，更有利于找到远处的目标？',
    method: '参与者戴 HoloLens 2，在屏上找场景目标、判断地图信息。论文分析了 49 人的表现。',
    result: '把地图叠到场景上时，找场景目标更容易出错，判断地图信息却更少出错。叠加条件下的总体作答时间也更长。',
    boundary: '场景和地图都是头显渲染的静态画面。走动时的现实目标漏报和眼镜短字的识读还需要实景实验。',
    findingIndex: 1,
    furtherFinding: '叠加条件平均用时 7.90 秒，相邻布局平均为 7.45 秒。',
    furtherIndex: 0,
    designQuestion: '比较短消息盖住真实目标与放在目标旁边时，分别记录消息读对率、真实目标漏报和用时。',
  },
  V2EEHJGF: {
    question: '同一种虚拟颜色叠到有色背景上，把色块缩小后，看起来会怎样变？',
    method: '12 人参加四项桌面分光实验，每项 8 人。参与者调节黑底上的色块，匹配叠在彩色背景上的目标。尺寸比较采用 7.7° × 5.4° 和 2.3° × 2.3°。',
    result: '绿底上的小绿块比大绿块看起来少一点绿。换成其他背景和色块，偏色的方向和幅度也会变。',
    boundary: '这里只测试固定眼位下的几组色块和背景，测的是看起来什么颜色。眼镜上实际大小的文字能否读清、读快，需要另外测试。',
    findingIndex: 0,
    furtherFinding: '提高环境亮度后，偏色的方向和大小取决于具体配色。',
    furtherIndex: 1,
    designQuestion: '把同一种字色以实际字号叠在几种有色背景上，分别记录字看起来是什么颜色，以及使用者能不能读对。',
  },
  CXVKJHEF: {
    question: '亮符号配暗底和暗符号配亮底，哪种在透视头显上更容易辨认？',
    method: '19 人戴 HoloLens 1，在约 10 和 240 勒克斯两档室内照明下，对着均匀灰色、灰度杂纹和彩色杂纹海报，辨认视力表上 C 形缺口的朝向。每人都试两种界面明暗搭配。',
    result: '亮符号配暗底比暗符号配亮底，平均多辨对约 0.7 行视力表。',
    boundary: '段落阅读速度、户外强光和其他头显的表现需要另测。',
    findingIndex: 0,
  },
  '6XP4XTHU': {
    "result": "33%、66% 和 99% 是绿字的亮度设置。在两个较暗档，环境越亮，字就得放得越大才读得清。绿字调到最亮档时，400 lx 下所需字号平均最小。总体来看，站着比走着能读出更小的字。",
    "boundary": "BT-300、室内白幕、绿字、离散汉字和跑步机步行。HSB 百分比是色彩设置，跨设备、颜色或背景需重新验证。",
    "question": "环境照度、绿字亮度和站立或步行，怎样影响头显上能读到的最小汉字和朗读表现？",
    "method": "30 人佩戴 BT-300，在 200／400／600 lx × 绿字 HSB 亮度 33／66／99% × 站立／跑步机步行的 18 种条件下，朗读逐级缩小的五字组。",
    "findingIndex": 0
  },
  PFXTY23Z: {
    question: '把镜片上一小块区域调暗，能让深底和浅底上的细节都更容易看清吗？',
    method: '18 人戴上 Magic Leap 2，判断越来越小的 C 形缺口朝哪边。研究者改变界面底色、环境光和镜片的电致调光开关，并请参与者评价体验。',
    result: '在 Magic Leap 2 上开启局部调光后，深底上浅色 C 形标记的开口方向更容易辨认，浅底上深色标记的开口方向反而更难辨认。',
    boundary: '缺口辨认测的是分辨细节的能力，连续阅读速度仍需另测。屏幕亮度全程固定，暗室里的疲劳差异也不能单独归因于屏幕亮度。',
    findingIndex: 0,
    furtherFinding: '即使浅色界面上的缺口更难辨认，参与者仍更喜欢开调光。单看满意度，会漏掉这次辨认成绩的下降。',
    furtherIndex: 3,
    designQuestion: '如果把硬件调光换成软件白底，细小文字还能读清吗？可以在目标眼镜上分别测识读表现和使用感受。',
  },
  NN5AYY2M: {
    question: '透过智能眼镜看彩色内容，哪些颜色既清楚又舒服？',
    method: '30 名年轻人分别戴上两款光学透视眼镜，在室内和多云或阴凉的户外给视野中央的纯色块评清晰度和舒适度。',
    result: '在受测设备和光照下，绿色、黄绿色和青色的纯色块在清晰度和舒适度两项上都获得了较高评分。',
    boundary: '户外测试照度为 1500–2000 lx。晴天强光、细笔画文字和黑白灰都需要另测。两款眼镜的评分未检出差异，也不足以认定它们表现相同。',
    findingIndex: 0,
    furtherFinding: '蓝色和蓝紫色色块在颜色最鲜艳时得分较低。降低饱和度后，参与者觉得轮廓更清楚。',
    furtherIndex: 2,
    designQuestion: '把绿、黄绿和青色用在细字或提示图标上时，哪些仍能让人读对？可以在目标背景上用实际字号验证。',
  },
  GSMNGBJ4: {
    question: '环境光把透明眼镜上的图片冲淡时，调整图片明暗能否减少显示所需的亮度？',
    method: '参与者在桌面光学装置上成对比较静态图片，判断哪张更接近原图。研究者比较了采用 AROMA 色调映射和未经处理的两种画面。',
    result: '在低对比度的静态图片测试中，要达到相同的主观画质，采用 AROMA 后所需的显示亮度比未经处理时低了 31%–37%。',
    boundary: '这项测试衡量图片画质。能否让文字更好读、降低整机功耗或延长续航，都需要另外测量。',
    findingIndex: 0,
    furtherFinding: '研究者还在眼镜芯片上测了处理速度。计时只覆盖调整图像的算法，整幅画面从输入到显示还要经过其他环节。',
    furtherIndex: 2,
    designQuestion: '遇到明暗不均的真实背景时，文字背后增加局部底板会有帮助吗？可以把它和只调整整幅图像明暗的方案放在同一阅读任务中比较。',
  },
  E7ZLS26Q: {
    question: '怎样记录透明显示上的阅读体验，才能同时知道一个人读得多快、看得是否舒服？',
    method: '参与者坐在桌前，通过双眼分视仪看到叠在背景上的文字，默读英文小说。研究者改变字号、清晰度和背景等条件，记录阅读速度，并让参与者给画质和阅读舒适度打分。',
    result: 'Read-AR 公开了同一套受控条件下的阅读速度、画质与舒适度记录，可用于分别分析读得快慢和读起来是否费力。',
    boundary: '这份预印本正文未报告各条件之间的统计比较。仅凭正文，既无法选出最佳档位，也无法判断各档表现相同。',
    findingIndex: 0,
    furtherFinding: '装置可以分别调节文字的模糊程度，以及背景光叠加后文字与背景的明暗反差。这让研究者可以追问究竟是哪一种变化影响阅读。',
    furtherIndex: 1,
    designQuestion: '若要给产品选字号或背景条件，可以先分析数据中与目标场景相近的条件，再让用户戴着目标眼镜阅读实际内容。',
  },
  GYULURQT: {
    question: '早期的透明显示研究，对什么样的文字容易辨认取得了哪些一致的观察？',
    method: 'Erickson 等检索了 IEEE 和 ACM 两个数据库，整理截至 2020 年的 14 篇光学透视研究，涉及 10 款早期设备。',
    result: '这篇综述发现，在早期设备的受测光照范围内，环境越亮，虚拟文字就越容易被背景光冲淡，辨认也越难。',
    boundary: '这些研究以静态背景和年轻人为主。现代眼镜、走动中的阅读和其他年龄人群都需要新的证据。',
    findingIndex: 3,
    furtherFinding: '对于深底浅字和浅底深字哪种更容易读，早期论文给出了不同结果。比较这些结果时，需要同时看设备和文字背后的底板如何显示。',
    furtherIndex: 1,
    designQuestion: '在今天的眼镜上，描边或半透明底板能帮人读字多少，又会遮住多少现实细节？可以在同一背景下把两项任务一起测。',
  },
};

// Match exact phrases in the displayed conclusion. Papers without an anchor read as plain prose.
const resultPhrases: Partial<Record<string, readonly [string] | readonly [string, string]>> = {
  PFXTY23Z: ['更容易辨认', '更难辨认'],
  NN5AYY2M: ['绿色、黄绿色和青色', '都获得了较高评分'],
  GSMNGBJ4: ['相同的主观画质', '所需的显示亮度比未经处理时低'],
  E7ZLS26Q: ['阅读速度、画质与舒适度'],
  GYULURQT: ['环境越亮', '辨认也越难'],
  V2EEHJGF: ['少一点绿', '偏色的方向和幅度也会变'],
  CXVKJHEF: ['平均多辨对约 0.7 行视力表'],
  '6XP4XTHU': ['400 lx 下所需字号平均最小', '站着比走着能读出更小的字'],
  GRZRMTI3: ['找场景目标更容易出错', '判断地图信息却更少出错'],
  L5UTPIML: ['文字背后的局部纹理', '与主观评分显著相关'],
  '628IGHX8': ['把深色虚像提得更亮', '更大的明度提升'],
  '9HKLVEP6': ['导航图形不透明度', '漏报少于'],
  GFC6TZFX: ['头显眼位', '亮格和暗格的平均亮度'],
};

export function getReadingBrief(paper: PaperRecord) {
  if (paper.verificationStatus === 'metadata_only') return undefined;
  const editorial = briefs[paper.zoteroKey];
  if (editorial) return editorial;

  const [primary, additional] = paper.empiricalFindings;
  const [boundary] = paper.applicableBoundaries;
  if (!primary || !boundary || !paper.researchQuestionBrief || !paper.experimentOverviewBrief) return undefined;

  return {
    question: paper.researchQuestionBrief,
    method: paper.experimentOverviewBrief,
    result: primary.claim,
    boundary: boundary.detail,
    findingIndex: 0,
    furtherFinding: additional?.claim,
    furtherIndex: 1,
    designQuestion: paper.enterpriseImplications.find((idea) => idea.sourceType === 'careful_extrapolation')?.content,
  } satisfies Brief;
}

export function DesignQuestion({ paper, brief, compact = false }: { paper: PaperRecord; brief: Brief; compact?: boolean }) {
  const source = paper.enterpriseImplications.find((idea) => idea.sourceType === 'careful_extrapolation');
  if (!source || !brief.designQuestion) return null;
  const title = '团队推演 · 可验证的设计问题';
  const body = (
    <>
      <p><GlossaryText text={brief.designQuestion} /></p>
      {source.sourceAnchor && <span className="anchor-chip">推演依据 · {source.sourceAnchor}</span>}
    </>
  );
  return compact ? (
    <details className="brief-design-question">
      <summary>{title}</summary>
      {body}
    </details>
  ) : (
    <section className="detail-section">
      <h2>{title}</h2>
      {body}
    </section>
  );
}

export function PaperReadingBrief({ paper, brief }: { paper: PaperRecord; brief: Brief }) {
  const source = paper.empiricalFindings[brief.findingIndex]?.sourceAnchor;
  return (
    <dl className="paper-reading-brief">
      <div className="brief-result">
        <dt>{paper.zoteroKey === 'E7ZLS26Q' ? '数据集提供了什么' : paper.archetype === 'model_standard' ? '方法要点' : '论文发现'}</dt>
        <dd><GlossaryText text={brief.result} findingPhrases={resultPhrases[paper.zoteroKey]} /></dd>
      </div>
      <div><dt>适用边界</dt><dd><GlossaryText text={brief.boundary} /></dd></div>
      <div>
        <dt>研究问题</dt>
        <dd><GlossaryText text={brief.question} /></dd>
      </div>
      <div>
        <dt>{paper.archetype === 'review' ? '综述怎么做' : paper.archetype === 'model_standard' ? '指南怎么测' : '实际怎么测'}</dt>
        <dd><GlossaryText text={brief.method} /></dd>
      </div>
      {source && <div className="brief-citation"><dt>结论出处</dt><dd>{source}</dd></div>}
    </dl>
  );
}
