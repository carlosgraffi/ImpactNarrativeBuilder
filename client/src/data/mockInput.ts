import type { MockInput } from "@shared/schema";

export const MOCK_INPUT: MockInput = {
  cityContext: {
    name: "Porto Alegre",
    region: "Rio Grande do Sul",
    country: "Brazil",
    hazards: [
      "Flooding (riverine, pluvial, compound)",
      "Urban Heat Islands",
      "Landslides (shallow slides, slope failures)"
    ],
    recentEvents: [
      {
        name: "May 2024 floods",
        relevance: "System stress test for riverine + pluvial flooding; cascading impacts across housing, mobility, and essential services."
      }
    ],
    demographics: {
      narrative: "Porto Alegre has vulnerable populations in low-lying flood-prone areas and in hillside settlements exposed to slope instability. Heat exposure is amplified in dense urban neighborhoods with low canopy and high imperviousness.",
      equityFocus: ["low-income neighborhoods", "informal settlements on slopes", "elderly and heat-sensitive populations"]
    },
    geographyNotes: [
      "Guaíba system influence and low-lying areas with drainage constraints",
      "Mixed topography including hillside neighborhoods with landslide susceptibility",
      "Urbanization patterns increasing imperviousness and reducing natural buffers"
    ]
  },

  funderSelection: {
    funderName: "IDB (simulated)",
    ppfName: "IDB Project Preparation Facility (simulated)",
    constraints: {
      mustHave: [
        "Clear theory of change linking interventions to hazard reduction",
        "Quantified expected impacts (ranges acceptable) with transparent assumptions",
        "Equity/inclusion considerations",
        "Environmental & social safeguards considerations (high-level)",
        "Implementation feasibility and governance clarity",
        "Maintenance/O&M dependency disclosure (high-level)"
      ],
      shouldHave: [
        "Co-benefits beyond climate (health, biodiversity, water quality, public space)",
        "Alignment with municipal plans (PLACs) and mandates",
        "Clear phasing and deliverability",
        "Early MRV concept (what to measure, where, how—high-level)"
      ],
      avoid: [
        "Overly precise claims without model basis",
        "Revenue promises without a defined mechanism",
        "Ignoring land and institutional constraints"
      ]
    },
    preferredKpiStyle: "Ranges + confidence labels + assumptions register",
    narrativeTone: "Scientific, cautious, actionable, funder-ready"
  },

  projectPlan: {
    title: "Porto Alegre Blue-Green Resilience Program",
    budgetUSD: { total: 50000000, range: [40000000, 60000000] },
    horizonYears: 12,
    phases: [
      { name: "Phase 1 (0–2 years)", intent: "Quick wins, pilots, enabling works, hotspot targeting" },
      { name: "Phase 2 (3–7 years)", intent: "Scale core corridors, flood storage network, slope stabilization clusters" },
      { name: "Phase 3 (8–12 years)", intent: "Expansion, optimization, long-term canopy maturity, MRV consolidation" }
    ],
    placs: [
      { title: "Municipal Climate Action Plan / PLAC (simulated)", note: "Used as alignment reference for adaptation, resilience, and green infrastructure priorities." },
      { title: "Flood risk and drainage strategies (simulated)", note: "Used as baseline planning reference." }
    ]
  },

  portfolio: {
    prioritizationWeightsDefault: {
      floodRiskReduction: 5,
      heatReduction: 4,
      landslideRiskReduction: 4,
      socialEquity: 5,
      costCertainty: 3,
      biodiversityWaterQuality: 3
    },

    implementationProjects: [
      {
        projectId: "proj_A",
        name: "Lowland Flood Storage & Floodable Parks Network",
        objective: "Reduce flood exposure and system stress during extreme events by increasing storage and controlled inundation spaces.",
        targetHazards: ["Flooding"],
        interventions: [
          { type: "Floodable parks", quantity: 3, unit: "sites", notes: "Multi-use parks designed to temporarily store floodwater." },
          { type: "Constructed wetlands / retention wetlands", quantity: 2, unit: "sites", notes: "Wetlands to attenuate flows and improve water quality." },
          { type: "Riparian buffer restoration", quantity: 12, unit: "km", notes: "Vegetated river/stream edges to slow flows and filter runoff." }
        ],
        locations: [
          { name: "Low-lying river-adjacent areas (simulated)", geometryType: "polygon", notes: "Prioritize high-exposure zones; exact geometry mocked." }
        ],
        capexUSD: { range: [12000000, 20000000] }
      },

      {
        projectId: "proj_B",
        name: "Urban Cooling Corridors & Heat Hotspot Greening",
        objective: "Reduce heat exposure through shade + evapotranspiration, focusing on mobility corridors and dense neighborhoods.",
        targetHazards: ["Urban Heat Islands", "Pluvial flooding (secondary)"],
        interventions: [
          { type: "Urban forestry (street trees + soil volume upgrades)", quantity: 25000, unit: "trees", notes: "Prioritize canopy continuity and survival." },
          { type: "Green corridors", quantity: 18, unit: "km", notes: "Connected shaded routes linking neighborhoods to services." },
          { type: "Green streets (bioswales + permeable surfaces)", quantity: 6, unit: "km", notes: "Reduce runoff while improving microclimate." }
        ],
        locations: [
          { name: "Heat hotspot corridors (simulated)", geometryType: "polyline", notes: "Connect transit, schools, clinics; exact geometry mocked." }
        ],
        capexUSD: { range: [10000000, 16000000] }
      },

      {
        projectId: "proj_C",
        name: "Hillside Slope Stabilization & Nature-Based Risk Reduction",
        objective: "Reduce landslide probability and erosion impacts through vegetation-based stabilization and slope hydrology improvements.",
        targetHazards: ["Landslides", "Sediment/runoff impacts to downstream flooding (secondary)"],
        interventions: [
          { type: "Soil bioengineering (live staking, fascines, brush layering)", quantity: 14, unit: "sites", notes: "Root reinforcement + erosion control; paired with slope drainage where needed." },
          { type: "Slope re-vegetation / native planting", quantity: 180, unit: "ha", notes: "Increase soil stability and reduce surface erosion." },
          { type: "Hillside drainage improvements (hybrid enabling works)", quantity: 10, unit: "km", notes: "Not purely NbS but critical to reduce pore-water pressure; disclosed as hybrid." }
        ],
        locations: [
          { name: "Hillside high-susceptibility neighborhoods (simulated)", geometryType: "polygon", notes: "Prioritize high-risk settlements; exact geometry mocked." }
        ],
        capexUSD: { range: [12000000, 19000000] }
      }
    ]
  }
};
