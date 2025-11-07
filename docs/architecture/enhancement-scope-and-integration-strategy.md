# Enhancement Scope and Integration Strategy

## Enhancement Overview

**Enhancement Type:** Major UX Pivot + Feature Removal + New Feature Addition

**Scope:** Remove categorization system (Epics 3.5, 3.6), remove 4-path replacement, add unified balance sheet with smart suggestions and LLM variants

**Integration Impact:** **High** - Requires:
- Backend API changes (remove 2 endpoints, add 4 new)
- Frontend component overhaul (remove wizard, add balance sheet)
- Schema migration (remove categories, add 13 performance columns)
- OpenAI integration refactoring (categorization → relevance matching + variants)

## Integration Approach

**Code Integration Strategy:**
- **Phase 1 (Epic 1)**: Clean removal of categorization code (FIRST - unblocks parallel dev)
- **Phase 2 (Epic 2)**: Bug fixes and stabilization
- **Phase 3 (Epics 3-7)**: Parallel implementation of new features
- Maintain existing React 19 + Express 5 + TypeScript patterns
- Follow existing component structure conventions from archived docs

**Database Integration:**
- **Mock Data Only** (in-memory for MVP)
- **Schema Changes**: Remove `category_id`, `category_name`, `opportunities`, `efficiency`, `hasRichMetrics`
- **Add Fields**: `clicks`, `conversions`, `ctr`, `cvr`, `cpc`, `cpa`, `costConv`, `revConv`, `rev`, `cost`, `roas`, `pinPosition`, `campaign`, `adGroup`, `adId`
- **Migration**: Generate 2,000 new mock assets with new schema (Epic 3)

**API Integration:**
- **Remove**: `POST /api/generate-report`, `GET /api/performance-report`, `POST /api/brainstorm` (SSE)
- **Add**: `GET /api/assets` (with filtering/sorting/pagination), `POST /api/suggestions` (smart recommendations), `POST /api/generate-variants` (LLM variants), `POST /api/apply-changes` (mock)
- **Preserve**: OpenAI client setup, CORS configuration, error handling patterns

**UI Integration:**
- **Tailwind CSS v4 Integration**: ✅ Using `@tailwindcss/vite` plugin
  - Use `@import "tailwindcss"` (not old `@tailwind` directives)
  - Custom utilities via `@utility` API
  - shadcn/ui components remain compatible
- **React 19 Best Practices**: ✅ Compiler optimizations, hooks patterns validated
- **Component Reuse**: Balance sheet table exists but needs cleanup from "Generated UI"
- **Remove**: ConfigureThresholds, TabbedPerformanceReport, ReplacementPanel (4-path), BrainstormChat
- **Add**: BalanceSheet (cleaned), ReplacementActionPanel, VariantGenerationPanel, ApprovalModal, PaginationControls

## Compatibility Requirements

- **Existing API Compatibility:** None required (brownfield allows breaking changes for MVP)
- **Database Schema Compatibility:** N/A (mock data, no migration needed)
- **UI/UX Consistency:** Maintain shadcn/ui design system, Tailwind v4 utilities, existing color palette
- **Performance Impact:** Must handle 2,000 assets with pagination (100 per page)

---
