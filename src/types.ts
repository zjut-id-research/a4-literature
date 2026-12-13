export type SecondaryTagId =
  | '1.1'
  | '1.2'
  | '1.3'
  | '2.1'
  | '2.2'
  | '2.3'
  | '3.1'
  | '3.2'
  | '3.3'
  | '4.1'
  | '4.2'
  | '4.3'
  | '5.1'
  | '5.2';

export type CategoryId = '1' | '2' | '3' | '4' | '5';

export type ArchetypeId =
  | 'empirical'
  | 'model_standard'
  | 'algorithm_system'
  | 'review'
  | 'dataset_tool';

export type PriorityId = 'P0' | 'P1' | 'P2';

export type RqId = 'RQ1' | 'RQ2' | 'RQ3' | 'RQ4' | 'extension';

export type VerificationStatus = 'full_text_verified' | 'metadata_only';

export type RelatedVersionRelation =
  | 'thesis_full'
  | 'chapter_paper'
  | 'conference_origin'
  | 'journal_extension'
  | 'journal_paper'
  | 'predecessor'
  | 'follow_up'
  | 'same_lab_series';

export interface RelatedVersion {
  key: string;
  relation: RelatedVersionRelation;
  note: string;
}

export interface PaperFacets {
  deviceType: string[];
  stimulusType: string[];
  backgroundType: string[];
  lightingCondition: string[];
  motionState: string;
  compensationMechanism: string[];
}

export interface EmpiricalFinding {
  headline?: string;
  claim: string;
  sourceAnchor: string;
  metricAndUnit: string;
  grade: 'primary_empirical' | 'secondary_empirical' | 'theoretical_review';
  researchDetail?: string | null;
}

export type BoundaryDimension =
  | 'device_optics'
  | 'stimulus_color_luminance'
  | 'motion_state'
  | 'background_feature'
  | 'ambient_illuminance'
  | 'user_population'
  | 'task_duration_cognitive'
  | 'other';

export interface ApplicableBoundary {
  dimension: BoundaryDimension;
  detail: string;
  sourceAnchor?: string | null;
}

export type ImplicationSourceType =
  | 'paper_explicit'
  | 'careful_extrapolation'
  | 'none_direct';

export interface EnterpriseImplication {
  content: string;
  sourceType: ImplicationSourceType;
  sourceAnchor: string | null;
  a4Relevance: string;
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export type FigureTier = 'A_original_crop' | 'B_concept_svg' | 'C_formula_card';

export type FigurePlacement =
  | { section: 'question' | 'method' }
  | { section: 'finding' | 'mechanism'; heading: string };

export interface PaperFigure {
  id: string;
  tier: FigureTier;
  src: string | null;
  caption: string;
  sourceAnchor: string;
  oneLineRead: string;
  boundaryNote: string;
  placement?: FigurePlacement;
  formulaLatex?: string | null;
  formulaVariables?: FormulaVariable[];
}

export type TriStateStatus = 'reported' | 'not_reported' | 'not_applicable';

export interface TriStateField {
  status: TriStateStatus;
  value: string | null;
  sourceAnchor: string | null;
}

export type Core10Key =
  | 'deviceAndOptics'
  | 'sampleSizeAndDemographics'
  | 'experimentalDesign'
  | 'independentVariables'
  | 'dependentVariables'
  | 'stimulusSpec'
  | 'backgroundCondition'
  | 'ambientIlluminance'
  | 'taskAndMotionState'
  | 'keyQuantitativeResult';

export type Deep12Key =
  | 'displayPeakLuminanceAndCalibration'
  | 'virtualFocalDistance'
  | 'colorSpaceAndContrastFormula'
  | 'alphaBlendingOrMaskSpec'
  | 'viewingAngleAndEccentricity'
  | 'exposureDurationAndPacing'
  | 'controlVariablesAndRandomization'
  | 'realWorldInterferenceMetric'
  | 'visualFatigueAndComfortMetric'
  | 'statisticalMethodAndEffectSize'
  | 'ecologicalValidityAndLimitations'
  | 'a4DirectBenchmarkMapping';

export interface PaperExperiment {
  expId: string;
  expLabel: string;
  summary: string;
  core10: Record<Core10Key, TriStateField>;
  deep12: Record<Deep12Key, TriStateField>;
}

export interface NonEmpiricalCompareCard {
  scope: string;
  coreFrameworkOrFormula: string;
  keyTakeawayForCompare: string;
  sourceAnchor: string;
}

export interface PaperMasterItem {
  zoteroKey: string;
  title: string;
  titleZh?: string;
  year: number;
  venue: string;
  itemType: string;
  authors: string[];
  normalizedAuthors: string[];
  teamId: string | null;
  doi: string | null;
  url?: string | null;
  pdfFile: string;
  downloadFilename: string;
  pdfSizeMB: number;
  pageCount: number;
  categoryId?: CategoryId;
  categoryName?: string;
  primaryTag: SecondaryTagId;
  primaryTagName?: string;
  secondaryTags: SecondaryTagId[];
  archetype: ArchetypeId;
  priority: PriorityId;
  rqMapping: RqId[];
  relatedVersions: RelatedVersion[];
}

export interface PaperDetailedJson extends PaperMasterItem {
  quickBullets?: string[];
  keyMetrics?: (string | { label?: string; value: string | number; unit?: string })[];
  mechanismSections?: { title?: string; heading?: string; body?: string; text?: string; content?: string }[];
  facets: PaperFacets;
  verificationStatus: VerificationStatus;
  oneLineTakeaway: string;
  researchQuestionBrief: string;
  experimentOverviewBrief: string;
  mechanismExplanation: string;
  empiricalFindings: EmpiricalFinding[];
  applicableBoundaries: ApplicableBoundary[];
  enterpriseImplications: EnterpriseImplication[];
  figures: PaperFigure[];
  compareEligible: boolean;
  nonEmpiricalCompareCard?: NonEmpiricalCompareCard | null;
  experiments: PaperExperiment[];
}

export interface PaperRecord extends PaperMasterItem {
  quickBullets?: PaperDetailedJson['quickBullets'];
  keyMetrics?: PaperDetailedJson['keyMetrics'];
  mechanismSections?: PaperDetailedJson['mechanismSections'];
  titleZh: string;
  categoryId: CategoryId;
  categoryName: string;
  primaryTagName: string;
  verificationStatus: VerificationStatus;
  facets: PaperFacets | null;
  oneLineTakeaway: string | null;
  researchQuestionBrief: string | null;
  experimentOverviewBrief: string | null;
  mechanismExplanation: string | null;
  empiricalFindings: EmpiricalFinding[];
  applicableBoundaries: ApplicableBoundary[];
  enterpriseImplications: EnterpriseImplication[];
  figures: PaperFigure[];
  compareEligible: boolean;
  nonEmpiricalCompareCard: NonEmpiricalCompareCard | null;
  experiments: PaperExperiment[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  english: string;
  aliases: string[];
  category: string;
  plainExplain: string;
  whyMattersForGlasses: string;
}

export interface TeamInfo {
  id: string;
  name: string;
  shortName: string;
  institution: string;
  region: string;
  leadAuthors: string[];
  focus: string;
  paperCount: number;
  yearRange: [number, number];
  paperKeys: string[];
}

export interface TaxonomyCategory {
  id: CategoryId;
  slug: string;
  name: string;
  shortName?: string;
  english: string;
  causalRole: string;
  description: string;
  tags: {
    id: SecondaryTagId;
    categoryId: CategoryId;
    slug: string;
    name: string;
    shortName?: string;
    english: string;
    oneLineSummary?: string;
    definition: string;
    boundaryRules: string;
  }[];
}

export interface ComparePreset {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  paperKeys: string[];
  pinA4Baseline: boolean;
}

export type AudienceMode = 'enterprise' | 'research';
export type ThemeMode = 'light' | 'dark';
export type RoutePage = 'overview' | 'library' | 'paper' | 'teams' | 'compare';
