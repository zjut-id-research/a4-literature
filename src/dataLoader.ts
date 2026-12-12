import { readingCopy } from './readingCopy';
import masterRaw from '../data/papers_master.json';
import taxonomyRaw from '../data/taxonomy.json';
import teamsRaw from '../data/teams.json';
import glossaryRaw from '../data/glossary.json';
import { DOMAIN_NAMES, KEYWORD_NAMES } from './editorial';
import type {
  CategoryId,
  GlossaryTerm,
  PaperDetailedJson,
  PaperMasterItem,
  PaperRecord,
  SecondaryTagId,
  TaxonomyCategory,
  TeamInfo,
} from './types';

const detailedModules = import.meta.glob('../data/papers/*.json', {
  eager: true,
}) as Record<string, { default?: PaperDetailedJson } | PaperDetailedJson>;

export const taxonomy = taxonomyRaw;
export const categories = (taxonomyRaw.categories as TaxonomyCategory[]).map((cat) => ({
  ...cat,
  shortName: cat.shortName?.trim() || DOMAIN_NAMES[cat.id],
  tags: cat.tags.map((tag) => ({
    ...tag,
    shortName: tag.shortName?.trim() || KEYWORD_NAMES[tag.id],
  })),
}));
export const teamsData = teamsRaw;
export const teamsList = teamsRaw.teams.map<TeamInfo>((team) => ({
  ...team,
  yearRange: [team.yearRange[0], team.yearRange[1]],
}));
export const glossaryTerms = glossaryRaw.terms as GlossaryTerm[];

const categoryMap = new Map<CategoryId, TaxonomyCategory>();
const tagNameMap = new Map<SecondaryTagId, { name: string; categoryId: CategoryId; categoryName: string }>();

for (const cat of categories) {
  categoryMap.set(cat.id, cat);
  for (const tag of cat.tags) {
    tagNameMap.set(tag.id, {
      name: tag.name,
      categoryId: cat.id,
      categoryName: cat.name,
    });
  }
}

const teamMap = new Map<string, TeamInfo>();
for (const t of teamsList) {
  teamMap.set(t.id, t);
}

// 索引已精读落盘的详版 JSON
const detailedByKey = new Map<string, PaperDetailedJson>();
for (const [path, mod] of Object.entries(detailedModules)) {
  const payload =
    mod && typeof mod === 'object' && 'default' in mod && mod.default
      ? (mod.default as PaperDetailedJson)
      : (mod as PaperDetailedJson);
  if (payload && typeof payload.zoteroKey === 'string') {
    detailedByKey.set(payload.zoteroKey, payload);
  } else {
    const match = path.match(/([A-Z0-9]{8})\.json$/);
    if (match && payload) {
      detailedByKey.set(match[1], payload);
    }
  }
}

const masterPapers = masterRaw.papers as PaperMasterItem[];

export const allPapers: PaperRecord[] = masterPapers.map((master) => {
  const source = detailedByKey.get(master.zoteroKey);
  const detailed = source && readingCopy(source);
  const tagMeta = tagNameMap.get(master.primaryTag);
  const categoryId: CategoryId = (detailed?.categoryId || master.categoryId || tagMeta?.categoryId || '1') as CategoryId;
  const categoryName = categoryMap.get(categoryId)?.shortName || DOMAIN_NAMES[categoryId];
  const primaryTagName = categoryMap.get(categoryId)?.tags.find((tag) => tag.id === master.primaryTag)?.shortName || KEYWORD_NAMES[master.primaryTag];

  if (detailed) {
    return {
      ...master,
      ...detailed,
      titleZh: detailed.titleZh?.trim() || master.titleZh?.trim() || master.title,
      quickBullets: Array.isArray(detailed.quickBullets) ? detailed.quickBullets : [],
      keyMetrics: Array.isArray(detailed.keyMetrics) ? detailed.keyMetrics : [],
      mechanismSections: Array.isArray(detailed.mechanismSections) ? detailed.mechanismSections : [],
      categoryId,
      categoryName,
      primaryTagName,
      verificationStatus: detailed.verificationStatus || 'full_text_verified',
      facets: detailed.facets || null,
      oneLineTakeaway: detailed.oneLineTakeaway || null,
      researchQuestionBrief: detailed.researchQuestionBrief || null,
      experimentOverviewBrief: detailed.experimentOverviewBrief || null,
      mechanismExplanation: detailed.mechanismExplanation || null,
      empiricalFindings: Array.isArray(detailed.empiricalFindings) ? detailed.empiricalFindings : [],
      applicableBoundaries: Array.isArray(detailed.applicableBoundaries) ? detailed.applicableBoundaries : [],
      enterpriseImplications: Array.isArray(detailed.enterpriseImplications) ? detailed.enterpriseImplications : [],
      figures: Array.isArray(detailed.figures) ? detailed.figures : [],
      compareEligible: Boolean(detailed.compareEligible),
      nonEmpiricalCompareCard: detailed.nonEmpiricalCompareCard ?? null,
      experiments: Array.isArray(detailed.experiments) ? detailed.experiments : [],
    };
  }

  return {
    ...master,
    titleZh: master.titleZh?.trim() || master.title,
    categoryId,
    categoryName,
    primaryTagName,
    verificationStatus: 'metadata_only',
    facets: null,
    oneLineTakeaway: null,
    researchQuestionBrief: null,
    experimentOverviewBrief: null,
    mechanismExplanation: null,
    empiricalFindings: [],
    applicableBoundaries: [],
    enterpriseImplications: [],
    figures: [],
    compareEligible: false,
    nonEmpiricalCompareCard: null,
    experiments: [],
  };
});

export function isComparable(key: string) {
  return Boolean(papersByKey.get(key)?.experiments.length);
}

export const papersByKey = new Map<string, PaperRecord>(
  allPapers.map((p) => [p.zoteroKey, p])
);

export const catalogStats = {
  totalPapers: allPapers.length,
  verifiedCount: allPapers.filter((p) => p.verificationStatus === 'full_text_verified').length,
  pdfReadyCount: allPapers.filter((p) => Boolean(p.pdfFile)).length,
  minYear: Math.min(...allPapers.map((p) => p.year)),
  maxYear: Math.max(...allPapers.map((p) => p.year)),
};

export function getTeamById(teamId: string | null): TeamInfo | undefined {
  if (!teamId) return undefined;
  return teamMap.get(teamId);
}

export function getCategoryById(id: CategoryId): TaxonomyCategory | undefined {
  return categoryMap.get(id);
}

export function getTagMeta(id: SecondaryTagId) {
  return tagNameMap.get(id);
}

export function getArchetypeLabel(id: string): string {
  const found = taxonomy.facets.archetype.find((a) => a.id === id);
  return found ? found.label : id;
}

export function getRelationLabel(id: string): string {
  const found = taxonomy.facets.relatedVersionRelations.find((r) => r.id === id);
  return found ? found.label : id;
}

export function getFacetLabel(
  facetGroup:
    | 'deviceType'
    | 'stimulusType'
    | 'backgroundType'
    | 'lightingCondition'
    | 'motionState'
    | 'compensationMechanism',
  id: string
): string {
  const list = taxonomy.facets[facetGroup];
  const found = list.find((item) => item.id === id);
  return found ? found.label : id;
}

export const BOUNDARY_DIMENSION_LABELS: Record<string, string> = {
  device_optics: '设备光学方案',
  stimulus_color_luminance: '刺激颜色与亮度',
  motion_state: '动静状态',
  background_feature: '真实背景特征',
  ambient_illuminance: '环境照度',
  user_population: '人群与视力特征',
  task_duration_cognitive: '任务与时长负荷',
  other: '其他外推条件',
};
