import type { ComparePreset, PaperExperiment } from '../types';

export const A4_PILOT1_KEY = 'A4_PILOT_1';

export const A4_PILOT1_BASELINE: {
  key: string;
  shortTitle: string;
  titleZh: string;
  venue: string;
  year: number;
  experiment: PaperExperiment;
} = {
  key: A4_PILOT1_KEY,
  shortTitle: 'A4 预实验基准',
  titleZh: 'A4 预实验基准',
  venue: 'A4 预实验报告',
  year: 2026,
  experiment: {
    expId: 'exp1',
    expLabel: '19 个组合 · 室内白屏与室外水泥地',
    summary:
      '评估智能眼镜短文本默认显示（白字无遮罩）的识读边界，以及 4 种字色 × 5 档白色遮罩不透明度在两类真实高干扰背景下的补偿收益与现实观察干扰代价。',
    core10: {
      deviceAndOptics: {
        status: 'reported',
        value: '光学透视智能眼镜（A4 课题目标硬件平台，纯光学加光叠加）',
        sourceAnchor: 'A4 预实验报告',
      },
      sampleSizeAndDemographics: {
        status: 'reported',
        value: 'N = 5（探索性被试内研究）',
        sourceAnchor: 'A4 预实验报告',
      },
      experimentalDesign: {
        status: 'reported',
        value: '被试内设计：2 真实背景 × 19 显示组合（4 字色 × 5 档白色遮罩，剔除白字+100%白遮罩）',
        sourceAnchor: 'A4 预实验报告',
      },
      independentVariables: {
        status: 'reported',
        value: '字色（白、绿、红、蓝）× 白色遮罩不透明度（0%、25%、50%、75%、100%）× 真实背景（室内白屏、室外水泥地）',
        sourceAnchor: 'A4 预实验报告',
      },
      dependentVariables: {
        status: 'reported',
        value: '短消息口述正确率、阅读用时；1–5 分辨认困难、主观偏好、现实观察干扰评分 + 简短访谈',
        sourceAnchor: 'A4 预实验报告',
      },
      stimulusSpec: {
        status: 'reported',
        value: '38 条单行中文短消息（白/绿/红/蓝字 + 0%–100% 白色矩形遮罩）',
        sourceAnchor: 'A4 预实验报告',
      },
      backgroundCondition: {
        status: 'reported',
        value: '室内白屏（白底密排黑字电脑屏幕） vs 室外水泥地（晴天正午水泥路面）',
        sourceAnchor: 'A4 预实验报告',
      },
      ambientIlluminance: {
        status: 'reported',
        value: '室内办公屏幕高亮白底 vs 室外晴天正午强自然光照（两档典型真实场景）',
        sourceAnchor: 'A4 预实验报告',
      },
      taskAndMotionState: {
        status: 'reported',
        value: '纯静止状态下的单行短消息口述识读任务 + 现实背景干扰自评',
        sourceAnchor: 'A4 预实验报告',
      },
      keyQuantitativeResult: {
        status: 'reported',
        value: '190 次试次中有 14 次报告看不清。正确率按全部 190 次计算，主观评分按 176 次实评计算。',
        sourceAnchor: 'A4 预实验报告',
      },
    },
    deep12: {
      displayPeakLuminanceAndCalibration: {
        status: 'not_reported',
        value: null,
        sourceAnchor: '预实验摘要未公开绝对尼特值',
      },
      virtualFocalDistance: {
        status: 'not_reported',
        value: null,
        sourceAnchor: null,
      },
      colorSpaceAndContrastFormula: {
        status: 'reported',
        value: 'sRGB 名义相对亮度基准（白 1.00 / 绿 ~0.72 / 红 ~0.21 / 蓝 ~0.07）与光学加光对比分析',
        sourceAnchor: 'A4 预实验报告',
      },
      alphaBlendingOrMaskSpec: {
        status: 'reported',
        value: '白色矩形背景遮罩，5 档不透明度：0% / 25% / 50% / 75% / 100%（剔除白字+100%白遮罩）',
        sourceAnchor: 'A4 预实验报告',
      },
      viewingAngleAndEccentricity: {
        status: 'not_reported',
        value: null,
        sourceAnchor: null,
      },
      exposureDurationAndPacing: {
        status: 'reported',
        value: '38 条单行短消息逐条呈现，记录单条口述阅读用时与正确率',
        sourceAnchor: 'A4 预实验报告',
      },
      controlVariablesAndRandomization: {
        status: 'reported',
        value: '被试内全组合覆盖（19 组合 × 2 背景），固定静止观察姿态',
        sourceAnchor: 'A4 预实验报告',
      },
      realWorldInterferenceMetric: {
        status: 'reported',
        value: '1–5 分“现实观察干扰感”主观评分 + 简短半结构化访谈',
        sourceAnchor: 'A4 预实验报告',
      },
      visualFatigueAndComfortMetric: {
        status: 'reported',
        value: '1–5 分“辨认困难度”与“主观偏好”评分',
        sourceAnchor: 'A4 预实验报告',
      },
      statisticalMethodAndEffectSize: {
        status: 'not_applicable',
        value: null,
        sourceAnchor: 'N = 5 探索性预实验，以描述性趋势与边界定位为主',
      },
      ecologicalValidityAndLimitations: {
        status: 'reported',
        value: '小样本（N=5）与静止状态探索，正式实验需扩大样本并校验动态行走/更多背景梯度',
        sourceAnchor: 'A4 预实验报告',
      },
      a4DirectBenchmarkMapping: {
        status: 'reported',
        value: '探索字色与遮罩对识读和主观干扰的影响，尚需实测现实目标辨认。',
        sourceAnchor: 'A4 预实验报告',
      },
    },
  },
};

export const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: 'core-empirical', title: '核心实证全景 (4篇)',
    subtitle: '配色、分区调光、色调映射与阅读评测',
    paperKeys: ['NN5AYY2M', 'PFXTY23Z', 'GSMNGBJ4', 'E7ZLS26Q'], pinA4Baseline: true,
  },
  {
    id: 'color-dimming', title: '配色与调光专项',
    subtitle: '对照字色、亮度、界面极性和硬件减光',
    paperKeys: ['NN5AYY2M', 'PFXTY23Z'], pinA4Baseline: true,
  },
  {
    id: 'rendering-evaluation', title: '渲染与评测基准',
    subtitle: '将感知色调映射与标准化阅读任务并排查阅',
    paperKeys: ['GSMNGBJ4', 'E7ZLS26Q'], pinA4Baseline: false,
  },
];
