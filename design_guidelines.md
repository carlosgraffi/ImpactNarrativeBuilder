# Design Guidelines: Geospatial AI Assistant - NbS Project Impact Wizard

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Notion AI workflows (document processing patterns), ChatGPT interface (conversational wizard flow), and Observable (data visualization clarity).

## Typography
- **Primary Font**: Inter for UI elements and body text
- **Secondary Font**: SF Pro for data-heavy tables and metrics
- **Monospace Font**: Roboto Mono for JSON previews, technical outputs, and code blocks
- **Hierarchy**: 
  - Wizard titles: text-2xl font-semibold
  - Section headers: text-xl font-medium
  - Block titles: text-lg font-medium
  - Body content: text-base
  - Metadata/labels: text-sm font-medium
  - Helper text: text-xs

## Color Palette (User-Specified)
- Primary: #10B981 (nature green) - CTAs, success states, generate buttons
- Secondary: #3B82F6 (insight blue) - links, informational highlights
- Background: #0F172A (deep slate) - main app background
- Surface: #1E293B (dark slate) - cards, panels, modals
- Text: #F1F5F9 (light slate) - primary text
- Accent: #8B5CF6 (analysis purple) - lens indicators, special callouts
- Success: #22C55E (bright green) - completion states, validation

## Layout System
**Spacing**: Use Tailwind units of 3, 4, 5, 6, 8, 12, 16, 20 (p-4, m-6, gap-5, py-12, etc.)
**Container**: max-w-7xl for main content areas with px-6
**Sidebar**: Fixed width w-80 with overflow-y-auto
**Main Content**: Flexible with proper padding and breathing room

## Component Library

### Wizard Navigation
- Horizontal stepper with progress indicator at top
- Steps: Setup → Generate → Curate → Lenses → Export
- Active step highlighted with Primary green, completed steps with Success green, upcoming steps muted
- Connected line between steps

### Sidebar (Context Panel)
- Fixed left sidebar displaying pre-filled project context
- Sections: City Info, Funder Profile, Budget Overview, Hazards List, Portfolio Summary
- Collapsible sections with subtle borders
- Sticky positioning for easy reference

### Cards & Blocks
- Surface background (#1E293B) with subtle border
- Rounded corners (rounded-lg)
- Block cards include: title header, content area, metadata footer
- Expandable/collapsible with smooth transitions
- Drag handles for reordering (or up/down arrow buttons)

### Forms & Inputs
- Weight sliders with labeled min/max values and current setting display
- Checkboxes for intervention enable/disable with clear labels
- Textarea for markdown editing with monospace font
- Modal prompts for regeneration with clear input fields

### Lens Switcher
- Tab-style interface with lens names
- Visual indicators: Climate (blue), Social (green), Financial (purple), Institutional (orange)
- Generated/not-generated state clearly marked
- Regenerate button per lens with prompt input modal

### Data Display
- KPI cards showing value ranges, confidence levels, evidence tiers
- Assumptions lists with bullet formatting
- Dependencies displayed as tags/badges
- Metadata panels showing generation timestamp, version, type

### Buttons & Actions
- Primary: Green background for main actions (Generate, Save, Export)
- Secondary: Border style for auxiliary actions (Edit, Regenerate)
- Danger: Red tint for destructive actions (Delete block)
- Icon buttons for reorder, toggle visibility, expand/collapse

### Export Panel
- Three clear export options: Markdown, JSON, Copy to Clipboard
- Preview of export format before download
- Success confirmation messages

## Animations
Minimal and purposeful:
- Smooth collapse/expand transitions (300ms ease)
- Fade-in for generated content
- Loading spinner during GPT calls
- Subtle hover states on interactive elements

## Images
No hero images required. This is a data-heavy wizard tool optimized for functional clarity over visual marketing.

## Key UX Principles
- High information density without clutter
- Clear visual hierarchy for wizard progression
- Persistent context sidebar for reference
- Direct manipulation for block curation (edit, reorder, toggle)
- Explicit control over regeneration (no auto-regeneration on lens switch)
- Clear loading and error states with retry options
- Validation feedback inline with helpful error messages