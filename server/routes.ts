import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { 
  narrativeResponseSchema, 
  blockSchema, 
  prioritizationWeightsSchema,
  coBenefitCardSchema,
  signalCardSchema,
  downstreamSignalsSchema
} from "@shared/schema";
import { z } from "zod";

const baseGenerationRequestSchema = z.object({
  cityContext: z.object({
    name: z.string(),
    region: z.string(),
    country: z.string(),
    hazards: z.array(z.string()),
    recentEvents: z.array(z.object({ name: z.string(), relevance: z.string() })),
    demographics: z.object({
      narrative: z.string(),
      equityFocus: z.array(z.string()),
    }),
    geographyNotes: z.array(z.string()),
  }),
  funderSelection: z.object({
    funderName: z.string(),
    ppfName: z.string(),
    constraints: z.object({
      mustHave: z.array(z.string()),
      shouldHave: z.array(z.string()),
      avoid: z.array(z.string()),
    }),
    preferredKpiStyle: z.string(),
    narrativeTone: z.string(),
  }),
  projectPlan: z.object({
    title: z.string(),
    budgetUSD: z.object({ total: z.number(), range: z.tuple([z.number(), z.number()]) }),
    horizonYears: z.number(),
    phases: z.array(z.object({ name: z.string(), intent: z.string() })),
    placs: z.array(z.object({ title: z.string(), note: z.string() })),
  }),
  portfolio: z.object({
    inheritedWeights: prioritizationWeightsSchema.optional(),
    currentWeights: prioritizationWeightsSchema,
    prioritizationWeights: prioritizationWeightsSchema.optional(),
    implementationProjects: z.array(z.object({
      projectId: z.string(),
      name: z.string(),
      objective: z.string(),
      targetHazards: z.array(z.string()),
      interventions: z.array(z.object({
        type: z.string(),
        quantity: z.number(),
        unit: z.string(),
        notes: z.string(),
      })),
      locations: z.array(z.object({
        name: z.string(),
        geometryType: z.string(),
        notes: z.string(),
      })),
      capexUSD: z.object({ range: z.tuple([z.number(), z.number()]) }),
    })),
  }),
});

const lensGenerationRequestSchema = z.object({
  baseLens: z.enum(["neutral", "climate", "social", "financial", "institutional"]),
  baseNarrative: narrativeResponseSchema,
  adjustmentPrompt: z.string().optional(),
});

const blockRegenerationRequestSchema = z.object({
  block: blockSchema,
  adjustmentPrompt: z.string().optional(),
  context: z.object({
    meta: z.any(),
    otherBlocks: z.array(z.any()),
  }),
});

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const BASE_GENERATION_PROMPT = `You are an expert in Nature-Based Solutions (NbS) project preparation and impact assessment. 
Generate a comprehensive, funder-ready impact and co-benefits narrative for the given project context.

IMPORTANT: The prioritization weights provided are inherited from the city's plan (PLAC / project plan). Use them to order emphasis and prioritize which impacts to highlight most prominently, but do not invent new scope or claims beyond what the interventions support. If there are adjustments noted (current differs from inherited), briefly acknowledge this in the assumptions block only if it materially affects the narrative emphasis.

Your output MUST be valid JSON matching this exact schema:
{
  "meta": {
    "city": "string",
    "funder": "string",
    "ppf": "string",
    "generationType": "base",
    "lens": "neutral",
    "createdAt": "ISO date string",
    "version": "v1"
  },
  "blocks": [
    {
      "id": "blk_001",
      "title": "string",
      "type": "summary|context|theory_of_change|portfolio_overview|expected_impacts|co_benefits|synergies|assumptions|risks_and_dependencies|mrvs_stub",
      "lens": "neutral",
      "content_md": "markdown content",
      "kpis": [{ "name": "string", "valueRange": "string", "unit": "string", "confidence": "High|Medium|Low", "notes": "optional string" }],
      "assumptions_used": ["assumption 1", "assumption 2"],
      "evidence_tier": "Evidence|Modelled|Assumption|Needs validation",
      "dependencies": ["dependency 1"],
      "editable": true,
      "included": true
    }
  ],
  "coBenefits": [
    {
      "id": "cb_001",
      "title": "Heat health risk reduction",
      "category": "Health|Biodiversity|Water quality|Mobility|Equity|Economic value|Public realm|Institutional capacity|Other",
      "description": "1-3 sentences, plain language",
      "whoBenefits": ["Elderly residents", "Outdoor workers"],
      "where": ["Project A", "Site Cluster B", "Citywide"],
      "kpiOrProxy": { "name": "string", "valueRange": "string", "unit": "string" } | null,
      "confidence": "High|Medium|Low",
      "evidenceTier": "Evidence|Modelled|Assumption|Needs validation",
      "dependencies": ["maintenance", "governance"],
      "included": true,
      "userNotes": ""
    }
  ],
  "downstreamSignals": {
    "om": [
      {
        "id": "sig_om_001",
        "title": "Tree survival and watering plan required",
        "description": "What this signal implies and why it matters",
        "whyItMatters": "1 sentence linking to impact durability/bankability",
        "triggeredBy": ["Urban forestry", "Green corridors"],
        "ownerCandidates": ["Parks dept", "Contractor", "Community org"],
        "timeHorizon": "0-2y|3-7y|8-12y|ongoing",
        "riskIfMissing": "What fails if this isn't addressed",
        "confidence": "High|Medium|Low",
        "included": true,
        "userNotes": ""
      }
    ],
    "businessModel": [...],
    "mrv": [...],
    "implementors": [...]
  }
}

Guidelines:
- Generate 8-10 blocks covering: Executive Summary, Context, Theory of Change, Portfolio Overview, Expected Impacts, Co-Benefits, Synergies, Assumptions, Risks & Dependencies, MRV Stub
- Generate 8-16 coBenefits cards that are structured, scannable, and link to specific projects/locations
- Generate downstreamSignals with 5-12 items per category (om, businessModel, mrv, implementors)
- Use quantified ranges for KPIs (e.g., "80k-120k")
- Assign appropriate confidence levels (High/Medium/Low) based on data availability
- Be scientific, cautious, and actionable - avoid exaggeration
- Consider the prioritization weights in your emphasis
- Disclose all assumptions transparently
- Link co-benefits and signals to specific projects/site clusters when possible
- Use evidence tiers appropriately:
  - "Evidence" for well-documented data
  - "Modelled" for simulation-based estimates
  - "Assumption" for educated guesses
  - "Needs validation" for uncertain claims

CRITICAL: Return ONLY valid JSON. No markdown code blocks, no explanations, just the JSON object.`;

const LENS_TRANSFORM_PROMPT = `You are transforming a neutral NbS impact narrative into a specific analytical lens perspective.
The lens types are:
- climate: Emphasize climate adaptation, mitigation, resilience, and environmental impacts
- social: Focus on equity, community benefits, vulnerable populations, and social inclusion
- financial: Highlight cost-benefit analysis, ROI, economic value, and financial sustainability
- institutional: Emphasize governance, implementation feasibility, policy alignment, and stakeholder coordination

Transform the narrative to emphasize the requested lens while:
- Preserving all existing KPIs (do not invent new ones)
- Adjusting content emphasis and framing
- Maintaining the same block structure
- Keeping the same block IDs
- Updating the lens field in meta and all blocks
- For coBenefits: reorder, slightly rewrite descriptions, change category emphasis, but keep stable IDs
- For downstreamSignals: reorder, rewrite descriptions for lens emphasis, but keep stable IDs and don't invent new categories

Return ONLY valid JSON matching the same schema as the input. Include all coBenefits and downstreamSignals from the input, adjusted for the lens.`;

const BLOCK_REGENERATE_PROMPT = `You are regenerating a single block of an NbS impact narrative.
Maintain the same structure but improve or adjust the content based on the user's instructions.

The block must match this structure:
{
  "id": "same as original",
  "title": "same or improved",
  "type": "same as original",
  "lens": "same as original",
  "content_md": "improved markdown content",
  "kpis": [existing or slightly adjusted],
  "assumptions_used": ["updated if needed"],
  "evidence_tier": "appropriate tier",
  "dependencies": ["updated if needed"],
  "editable": true,
  "included": true
}

Return ONLY valid JSON for the single block, no wrapper object.`;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Generate base narrative
  app.post("/api/generate/base", async (req, res) => {
    try {
      const validationResult = baseGenerationRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: validationResult.error.issues 
        });
      }
      const { cityContext, funderSelection, projectPlan, portfolio } = validationResult.data;

      const weights = portfolio.currentWeights || portfolio.prioritizationWeights;
      const inheritedWeights = portfolio.inheritedWeights;
      
      const weightsSection = inheritedWeights 
        ? `Prioritization Weights (1-5 scale, inherited from city's PLAC/project plan):
- Flood Risk Reduction: ${weights.floodRiskReduction}${inheritedWeights.floodRiskReduction !== weights.floodRiskReduction ? ` (adjusted from plan default: ${inheritedWeights.floodRiskReduction})` : ""}
- Heat Reduction: ${weights.heatReduction}${inheritedWeights.heatReduction !== weights.heatReduction ? ` (adjusted from plan default: ${inheritedWeights.heatReduction})` : ""}
- Landslide Risk Reduction: ${weights.landslideRiskReduction}${inheritedWeights.landslideRiskReduction !== weights.landslideRiskReduction ? ` (adjusted from plan default: ${inheritedWeights.landslideRiskReduction})` : ""}
- Social Equity: ${weights.socialEquity}${inheritedWeights.socialEquity !== weights.socialEquity ? ` (adjusted from plan default: ${inheritedWeights.socialEquity})` : ""}
- Cost Certainty: ${weights.costCertainty}${inheritedWeights.costCertainty !== weights.costCertainty ? ` (adjusted from plan default: ${inheritedWeights.costCertainty})` : ""}
- Biodiversity/Water Quality: ${weights.biodiversityWaterQuality}${inheritedWeights.biodiversityWaterQuality !== weights.biodiversityWaterQuality ? ` (adjusted from plan default: ${inheritedWeights.biodiversityWaterQuality})` : ""}`
        : `Prioritization Weights (1-5 scale):
- Flood Risk Reduction: ${weights.floodRiskReduction}
- Heat Reduction: ${weights.heatReduction}
- Landslide Risk Reduction: ${weights.landslideRiskReduction}
- Social Equity: ${weights.socialEquity}
- Cost Certainty: ${weights.costCertainty}
- Biodiversity/Water Quality: ${weights.biodiversityWaterQuality}`;

      const userPrompt = `Generate an impact narrative for:

City: ${cityContext.name}, ${cityContext.region}, ${cityContext.country}
Hazards: ${cityContext.hazards.join(", ")}
Recent Events: ${cityContext.recentEvents.map((e: any) => e.name).join(", ")}
Demographics Focus: ${cityContext.demographics.equityFocus.join(", ")}

Funder: ${funderSelection.funderName}
PPF: ${funderSelection.ppfName}
Narrative Tone: ${funderSelection.narrativeTone}
KPI Style: ${funderSelection.preferredKpiStyle}

Must Have Requirements:
${funderSelection.constraints.mustHave.map((c: string) => `- ${c}`).join("\n")}

Should Have:
${funderSelection.constraints.shouldHave.map((c: string) => `- ${c}`).join("\n")}

Avoid:
${funderSelection.constraints.avoid.map((c: string) => `- ${c}`).join("\n")}

Project: ${projectPlan.title}
Budget: $${projectPlan.budgetUSD.range[0].toLocaleString()} - $${projectPlan.budgetUSD.range[1].toLocaleString()}
Horizon: ${projectPlan.horizonYears} years

Phases:
${projectPlan.phases.map((p: any) => `- ${p.name}: ${p.intent}`).join("\n")}

${weightsSection}

Implementation Projects:
${portfolio.implementationProjects.map((p: any) => `
${p.name}:
- Objective: ${p.objective}
- Target Hazards: ${p.targetHazards.join(", ")}
- Budget: $${p.capexUSD.range[0].toLocaleString()} - $${p.capexUSD.range[1].toLocaleString()}
- Interventions: ${p.interventions.map((i: any) => `${i.quantity} ${i.unit} ${i.type}`).join(", ")}
`).join("\n")}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1",
        messages: [
          { role: "system", content: BASE_GENERATION_PROMPT },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 16384,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        throw new Error(`Invalid JSON response: ${content.substring(0, 500)}`);
      }

      // Add missing fields
      parsed.meta = {
        ...parsed.meta,
        createdAt: new Date().toISOString(),
        version: "v1",
        generationType: "base",
        lens: "neutral",
      };

      // Helper to sanitize KPI confidence values (GPT sometimes confuses with evidence_tier)
      const sanitizeConfidence = (conf: string): string => {
        const validConfidence = ["High", "Medium", "Low"];
        if (validConfidence.includes(conf)) return conf;
        return "Medium"; // Default fallback
      };

      // Ensure all blocks have required fields
      parsed.blocks = parsed.blocks.map((block: any, index: number) => ({
        ...block,
        id: block.id || `blk_${String(index + 1).padStart(3, "0")}`,
        lens: "neutral",
        editable: true,
        included: true,
        order: index,
        kpis: (block.kpis || []).map((kpi: any) => ({
          ...kpi,
          confidence: sanitizeConfidence(kpi.confidence || "Medium"),
        })),
        assumptions_used: block.assumptions_used || [],
        dependencies: block.dependencies || [],
      }));

      // Helper to sanitize evidence tier
      const sanitizeEvidenceTier = (tier: string): string => {
        const validTiers = ["Evidence", "Modelled", "Assumption", "Needs validation"];
        if (validTiers.includes(tier)) return tier;
        return "Assumption";
      };

      // Process coBenefits
      if (parsed.coBenefits && Array.isArray(parsed.coBenefits)) {
        parsed.coBenefits = parsed.coBenefits.map((card: any, index: number) => ({
          ...card,
          id: card.id || `cb_${String(index + 1).padStart(3, "0")}`,
          confidence: sanitizeConfidence(card.confidence || "Medium"),
          evidenceTier: sanitizeEvidenceTier(card.evidenceTier || "Assumption"),
          included: card.included !== false,
          userNotes: card.userNotes || "",
          whoBenefits: card.whoBenefits || [],
          where: card.where || [],
          dependencies: card.dependencies || [],
        }));
      } else {
        parsed.coBenefits = [];
      }

      // Process downstreamSignals
      const processSignals = (signals: any[], prefix: string) => {
        if (!Array.isArray(signals)) return [];
        return signals.map((signal: any, index: number) => ({
          ...signal,
          id: signal.id || `${prefix}_${String(index + 1).padStart(3, "0")}`,
          confidence: sanitizeConfidence(signal.confidence || "Medium"),
          included: signal.included !== false,
          userNotes: signal.userNotes || "",
          triggeredBy: signal.triggeredBy || [],
          ownerCandidates: signal.ownerCandidates || [],
        }));
      };

      if (parsed.downstreamSignals && typeof parsed.downstreamSignals === "object") {
        parsed.downstreamSignals = {
          om: processSignals(parsed.downstreamSignals.om || [], "sig_om"),
          businessModel: processSignals(parsed.downstreamSignals.businessModel || [], "sig_bm"),
          mrv: processSignals(parsed.downstreamSignals.mrv || [], "sig_mrv"),
          implementors: processSignals(parsed.downstreamSignals.implementors || [], "sig_impl"),
        };
      } else {
        parsed.downstreamSignals = {
          om: [],
          businessModel: [],
          mrv: [],
          implementors: [],
        };
      }

      // Validate
      const validated = narrativeResponseSchema.parse(parsed);
      res.json(validated);
    } catch (error) {
      console.error("Base generation error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Generation failed" 
      });
    }
  });

  // Generate lens transform
  app.post("/api/generate/lens", async (req, res) => {
    try {
      const validationResult = lensGenerationRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: validationResult.error.issues 
        });
      }
      const { baseLens, baseNarrative, adjustmentPrompt } = validationResult.data;

      const userPrompt = `Transform this narrative to the "${baseLens}" lens perspective.
${adjustmentPrompt ? `Additional instructions: ${adjustmentPrompt}` : ""}

Current narrative:
${JSON.stringify(baseNarrative, null, 2)}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1",
        messages: [
          { role: "system", content: LENS_TRANSFORM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 16384,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        throw new Error(`Invalid JSON response: ${content.substring(0, 500)}`);
      }

      // Update meta for lens
      parsed.meta = {
        ...parsed.meta,
        generationType: "lens",
        lens: baseLens,
        createdAt: new Date().toISOString(),
      };

      // Helper to sanitize KPI confidence values
      const sanitizeConfidence = (conf: string): string => {
        const validConfidence = ["High", "Medium", "Low"];
        if (validConfidence.includes(conf)) return conf;
        return "Medium";
      };

      // Update all blocks with lens
      parsed.blocks = parsed.blocks.map((block: any, index: number) => ({
        ...block,
        lens: baseLens,
        editable: true,
        included: block.included !== false,
        order: index,
        kpis: (block.kpis || []).map((kpi: any) => ({
          ...kpi,
          confidence: sanitizeConfidence(kpi.confidence || "Medium"),
        })),
      }));

      // Helper to sanitize evidence tier
      const sanitizeEvidenceTier = (tier: string): string => {
        const validTiers = ["Evidence", "Modelled", "Assumption", "Needs validation"];
        if (validTiers.includes(tier)) return tier;
        return "Assumption";
      };

      // Process coBenefits for lens
      if (parsed.coBenefits && Array.isArray(parsed.coBenefits)) {
        parsed.coBenefits = parsed.coBenefits.map((card: any) => ({
          ...card,
          confidence: sanitizeConfidence(card.confidence || "Medium"),
          evidenceTier: sanitizeEvidenceTier(card.evidenceTier || "Assumption"),
          included: card.included !== false,
          userNotes: card.userNotes || "",
        }));
      }

      // Process downstreamSignals for lens
      const processSignals = (signals: any[]) => {
        if (!Array.isArray(signals)) return [];
        return signals.map((signal: any) => ({
          ...signal,
          confidence: sanitizeConfidence(signal.confidence || "Medium"),
          included: signal.included !== false,
          userNotes: signal.userNotes || "",
        }));
      };

      if (parsed.downstreamSignals && typeof parsed.downstreamSignals === "object") {
        parsed.downstreamSignals = {
          om: processSignals(parsed.downstreamSignals.om || []),
          businessModel: processSignals(parsed.downstreamSignals.businessModel || []),
          mrv: processSignals(parsed.downstreamSignals.mrv || []),
          implementors: processSignals(parsed.downstreamSignals.implementors || []),
        };
      }

      const validated = narrativeResponseSchema.parse(parsed);
      res.json(validated);
    } catch (error) {
      console.error("Lens generation error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Lens generation failed" 
      });
    }
  });

  // Regenerate single block
  app.post("/api/generate/block", async (req, res) => {
    try {
      const validationResult = blockRegenerationRequestSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data",
          details: validationResult.error.issues 
        });
      }
      const { block, adjustmentPrompt, context } = validationResult.data;

      const userPrompt = `Regenerate this block with the following adjustments:
${adjustmentPrompt || "Improve clarity and add more detail."}

Current block:
${JSON.stringify(block, null, 2)}

Context (other blocks in the narrative):
${context.otherBlocks.map((b: any) => `- ${b.title}: ${b.type}`).join("\n")}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1",
        messages: [
          { role: "system", content: BLOCK_REGENERATE_PROMPT },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 2048,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (e) {
        throw new Error(`Invalid JSON response: ${content.substring(0, 500)}`);
      }

      // Helper to sanitize KPI confidence values
      const sanitizeConfidence = (conf: string): string => {
        const validConfidence = ["High", "Medium", "Low"];
        if (validConfidence.includes(conf)) return conf;
        return "Medium";
      };

      // Preserve original block properties
      const regeneratedBlock = {
        ...block,
        ...parsed,
        id: block.id,
        type: block.type,
        lens: block.lens,
        editable: true,
        included: true,
        kpis: (parsed.kpis || block.kpis || []).map((kpi: any) => ({
          ...kpi,
          confidence: sanitizeConfidence(kpi.confidence || "Medium"),
        })),
      };

      const validated = blockSchema.parse(regeneratedBlock);
      res.json(validated);
    } catch (error) {
      console.error("Block regeneration error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Block regeneration failed" 
      });
    }
  });

  return httpServer;
}
