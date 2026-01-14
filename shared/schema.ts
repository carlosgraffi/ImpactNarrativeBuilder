import { z } from "zod";

export const users = {
  id: "",
  username: "",
  password: "",
};

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };

export const kpiSchema = z.object({
  name: z.string(),
  valueRange: z.string(),
  unit: z.string(),
  confidence: z.enum(["High", "Medium", "Low"]),
  notes: z.string().optional(),
});

export const coBenefitCategoryEnum = z.enum([
  "Health",
  "Biodiversity",
  "Water quality",
  "Mobility",
  "Equity",
  "Economic value",
  "Public realm",
  "Institutional capacity",
  "Other"
]);

export const evidenceTierEnum = z.enum([
  "Evidence",
  "Modelled",
  "Assumption",
  "Needs validation"
]);

export const confidenceEnum = z.enum(["High", "Medium", "Low"]);

export const timeHorizonEnum = z.enum(["0-2y", "3-7y", "8-12y", "ongoing"]);

export const kpiOrProxySchema = z.object({
  name: z.string(),
  valueRange: z.string(),
  unit: z.string(),
}).nullable();

export const coBenefitCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: coBenefitCategoryEnum,
  description: z.string(),
  whoBenefits: z.array(z.string()),
  where: z.array(z.string()),
  kpiOrProxy: kpiOrProxySchema.optional(),
  confidence: confidenceEnum,
  evidenceTier: evidenceTierEnum,
  dependencies: z.array(z.string()).optional(),
  included: z.boolean().default(true),
  userNotes: z.string().default(""),
});

export const signalCardSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  whyItMatters: z.string(),
  triggeredBy: z.array(z.string()),
  ownerCandidates: z.array(z.string()),
  timeHorizon: timeHorizonEnum,
  riskIfMissing: z.string(),
  confidence: confidenceEnum,
  included: z.boolean().default(true),
  userNotes: z.string().default(""),
});

export const downstreamSignalsSchema = z.object({
  om: z.array(signalCardSchema),
  businessModel: z.array(signalCardSchema),
  mrv: z.array(signalCardSchema),
  implementors: z.array(signalCardSchema),
});

export const blockSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum([
    "summary",
    "context",
    "theory_of_change",
    "portfolio_overview",
    "expected_impacts",
    "co_benefits",
    "synergies",
    "assumptions",
    "risks_and_dependencies",
    "mrvs_stub",
  ]),
  lens: z.enum(["neutral", "climate", "social", "financial", "institutional"]),
  content_md: z.string(),
  kpis: z.array(kpiSchema).optional(),
  assumptions_used: z.array(z.string()).optional(),
  evidence_tier: z.enum(["Evidence", "Modelled", "Assumption", "Needs validation"]),
  dependencies: z.array(z.string()).optional(),
  editable: z.boolean().default(true),
  included: z.boolean().default(true),
  order: z.number().optional(),
});

export const metaSchema = z.object({
  city: z.string(),
  funder: z.string(),
  ppf: z.string(),
  generationType: z.enum(["base", "lens"]),
  lens: z.enum(["neutral", "climate", "social", "financial", "institutional"]),
  createdAt: z.string(),
  version: z.string(),
});

export const narrativeResponseSchema = z.object({
  meta: metaSchema,
  blocks: z.array(blockSchema),
  coBenefits: z.array(coBenefitCardSchema).optional(),
  downstreamSignals: downstreamSignalsSchema.optional(),
});

export const prioritizationWeightsSchema = z.object({
  floodRiskReduction: z.number().min(1).max(5),
  heatReduction: z.number().min(1).max(5),
  landslideRiskReduction: z.number().min(1).max(5),
  socialEquity: z.number().min(1).max(5),
  costCertainty: z.number().min(1).max(5),
  biodiversityWaterQuality: z.number().min(1).max(5),
});

export type KPI = z.infer<typeof kpiSchema>;
export type Block = z.infer<typeof blockSchema>;
export type Meta = z.infer<typeof metaSchema>;
export type NarrativeResponse = z.infer<typeof narrativeResponseSchema>;
export type PrioritizationWeights = z.infer<typeof prioritizationWeightsSchema>;
export type LensType = "neutral" | "climate" | "social" | "financial" | "institutional";
export type CoBenefitCategory = z.infer<typeof coBenefitCategoryEnum>;
export type EvidenceTier = z.infer<typeof evidenceTierEnum>;
export type Confidence = z.infer<typeof confidenceEnum>;
export type TimeHorizon = z.infer<typeof timeHorizonEnum>;
export type KpiOrProxy = z.infer<typeof kpiOrProxySchema>;
export type CoBenefitCard = z.infer<typeof coBenefitCardSchema>;
export type SignalCard = z.infer<typeof signalCardSchema>;
export type DownstreamSignals = z.infer<typeof downstreamSignalsSchema>;

export interface WizardState {
  currentStep: number;
  weights: PrioritizationWeights;
  enabledProjects: string[];
  baseNarrative: NarrativeResponse | null;
  lensNarratives: Record<LensType, NarrativeResponse | null>;
  activeLens: LensType;
  isGenerating: boolean;
  error: string | null;
}

export interface CityContext {
  name: string;
  region: string;
  country: string;
  hazards: string[];
  recentEvents: { name: string; relevance: string }[];
  demographics: {
    narrative: string;
    equityFocus: string[];
  };
  geographyNotes: string[];
}

export interface FunderSelection {
  funderName: string;
  ppfName: string;
  constraints: {
    mustHave: string[];
    shouldHave: string[];
    avoid: string[];
  };
  preferredKpiStyle: string;
  narrativeTone: string;
}

export interface ProjectPlan {
  title: string;
  budgetUSD: { total: number; range: [number, number] };
  horizonYears: number;
  phases: { name: string; intent: string }[];
  placs: { title: string; note: string }[];
}

export interface Intervention {
  type: string;
  quantity: number;
  unit: string;
  notes: string;
}

export interface ImplementationProject {
  projectId: string;
  name: string;
  objective: string;
  targetHazards: string[];
  interventions: Intervention[];
  locations: { name: string; geometryType: string; notes: string }[];
  capexUSD: { range: [number, number] };
}

export interface Portfolio {
  prioritizationWeightsDefault: PrioritizationWeights;
  implementationProjects: ImplementationProject[];
}

export interface MockInput {
  cityContext: CityContext;
  funderSelection: FunderSelection;
  projectPlan: ProjectPlan;
  portfolio: Portfolio;
}
