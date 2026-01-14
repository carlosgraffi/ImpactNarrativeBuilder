# NbS Impact Builder - Geospatial AI Assistant

## Overview
A web-based prototype for synthesizing impacts and co-benefits for nature-based solution (NbS) projects. The tool acts as a wizard that takes existing project context as input and uses GPT integration to analyze, process, and generate comprehensive impact assessments and metrics.

## Project Structure

```
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/
│   │   │   └── wizard/        # Wizard stage components
│   │   │       ├── WizardStepper.tsx
│   │   │       ├── ContextSidebar.tsx
│   │   │       ├── SetupStage.tsx
│   │   │       ├── GenerateStage.tsx
│   │   │       ├── CurateStage.tsx
│   │   │       ├── LensesStage.tsx
│   │   │       ├── ExportStage.tsx
│   │   │       └── BlockCard.tsx
│   │   ├── data/
│   │   │   └── mockInput.ts   # Porto Alegre mock data
│   │   ├── lib/
│   │   │   └── wizardStore.ts # Zustand state management
│   │   └── pages/
│   │       └── wizard.tsx     # Main wizard page
├── server/
│   └── routes.ts              # API endpoints for GPT generation
├── shared/
│   └── schema.ts              # TypeScript types and Zod schemas
└── design_guidelines.md       # UI design tokens and guidelines
```

## Core Features

### Wizard Stages
1. **Setup** - Configure prioritization weights and select implementation projects
2. **Generate** - Call GPT API to generate structured narrative blocks
3. **Curate** - Edit, reorder, and toggle blocks; regenerate individual blocks with custom prompts
4. **Lenses** - View/generate different analytical perspectives (Climate, Social, Financial, Institutional)
5. **Export** - Download as Markdown, JSON, or copy to clipboard

### Lens System
- **Neutral** - Base narrative without specific emphasis
- **Climate** - Emphasizes climate adaptation and mitigation
- **Social** - Focuses on equity and community benefits
- **Financial** - Highlights cost-benefit and economic value
- **Institutional** - Emphasizes governance and implementation

### Block Types
- summary, context, theory_of_change, portfolio_overview
- expected_impacts, co_benefits, synergies
- assumptions, risks_and_dependencies, mrvs_stub

## API Endpoints

### POST /api/generate/base
Generate the neutral base narrative from project context.

### POST /api/generate/lens
Transform narrative to a specific analytical lens perspective.

### POST /api/generate/block
Regenerate a single block with custom adjustment prompt.

## Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn/UI
- **State**: Zustand with localStorage persistence
- **Backend**: Express.js
- **AI**: OpenAI GPT-4.1 via Replit AI Integrations
- **Validation**: Zod schemas

## Design System
- Dark theme with nature green (#10B981) primary color
- Insight blue (#3B82F6) for secondary elements
- Analysis purple (#8B5CF6) for lens indicators
- Inter font family for UI, Roboto Mono for code/JSON

## Mock Data
The app uses Porto Alegre, Brazil as the sample city with:
- 3 implementation projects (flood storage, urban cooling, hillside stabilization)
- IDB-simulated funder profile
- $40-60M budget over 12 years
