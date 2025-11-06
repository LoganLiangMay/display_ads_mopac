# Marin Software - Ad Copy Optimization Tool (v5.0) - Architecture Document

**Version:** 5.0
**Date:** 2025-11-06
**Status:** Active Development
**Previous Version:** v4 (archived at `docs/archive/2025-11-05/`)

---

## Table of Contents

1. [Introduction](#introduction)
2. [Enhancement Scope and Integration Strategy](#enhancement-scope-and-integration-strategy)
3. [Tech Stack](#tech-stack)
4. [Data Models and Schema Changes](#data-models-and-schema-changes)
5. [Component Architecture](#component-architecture)
6. [API Design and Integration](#api-design-and-integration)
7. [Source Tree and File Organization](#source-tree-and-file-organization)
8. [Next Steps](#next-steps)

---

## Introduction

This document outlines the architectural approach for enhancing **Marin Software Ad Copy Optimization Tool** with a **major UX pivot from categorization-based wizard to unified balance sheet model**. Its primary goal is to serve as the guiding architectural blueprint for AI-driven development of new features while ensuring seamless integration with the existing system.

### Relationship to Existing Architecture

This document supplements existing project architecture by defining how new components will integrate with current systems. The v5 enhancement represents a fundamental shift in user experience while maintaining the underlying React 19 + Express + OpenAI tech stack. Where conflicts arise between new and existing patterns (particularly in data schema and component structure), this document provides guidance on maintaining consistency while implementing the balance sheet approach.

### Existing Project Analysis

**Current Project State:**
- **Primary Purpose:** AI-powered optimization tool for Google Ads RSA headlines (Responsive Search Ads)
- **Current Tech Stack:** React 19 + Express + OpenAI GPT-4o + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Architecture Style:** Full-stack web application with RESTful API + SSE streaming for brainstorm feature
- **Deployment Method:** Local dev environment (no production deployment for MVP)

**Available Documentation:**
- ✅ Comprehensive PRD v5.0 (7 epics, brownfield enhancement)
- ✅ Archived v4 architecture documentation (docs/archive/2025-11-05/)
- ✅ API specifications for v4 system (4 endpoints)
- ✅ Component architecture for v4 wizard flow
- ✅ Tech stack, coding standards, mock data schema
- ✅ UX/UI specifications and wireframes
- ✅ Validation report and technical debt documentation

**Identified Constraints:**
- Must maintain compatibility with React 19 + Express + TypeScript stack
- No framework changes allowed (continue with React 19, Vite, Express)
- OpenAI integration must remain functional (reuse existing client setup)
- shadcn/ui components must be leveraged for UI consistency
- YOLO mode (manual testing, no automated tests for MVP)
- Mock data in-memory (no database for MVP)
- Headlines ONLY for MVP (descriptions deferred to post-MVP)

### Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial brownfield architecture for v5 UX pivot | 2025-11-06 | v5.0 | Major enhancement: Remove categorization, add balance sheet model | Winston (Architect) |

---

## Enhancement Scope and Integration Strategy

### Enhancement Overview

**Enhancement Type:** Major UX Pivot + Feature Removal + New Feature Addition

**Scope:** Remove categorization system (Epics 3.5, 3.6), remove 4-path replacement, add unified balance sheet with smart suggestions and LLM variants

**Integration Impact:** **High** - Requires:
- Backend API changes (remove 2 endpoints, add 4 new)
- Frontend component overhaul (remove wizard, add balance sheet)
- Schema migration (remove categories, add 13 performance columns)
- OpenAI integration refactoring (categorization → relevance matching + variants)

### Integration Approach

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

### Compatibility Requirements

- **Existing API Compatibility:** None required (brownfield allows breaking changes for MVP)
- **Database Schema Compatibility:** N/A (mock data, no migration needed)
- **UI/UX Consistency:** Maintain shadcn/ui design system, Tailwind v4 utilities, existing color palette
- **Performance Impact:** Must handle 2,000 assets with pagination (100 per page)

---

## Tech Stack

### Existing Technology Stack

| Category | Current Technology | Version | Usage in Enhancement | Notes |
|----------|-------------------|---------|---------------------|-------|
| **Frontend Framework** | React | ^19.1.1 | Core UI framework for all new components | ✅ React 19.2.0 available (minor update). Using compiler optimizations for performance. |
| **Frontend Build Tool** | Vite | ^7.1.7 | Dev server + production builds | ✅ Vite 7 validated. Using fast HMR and optimized builds. |
| **CSS Framework** | Tailwind CSS | ^4.1.16 | All styling (balance sheet, panels, modals) | ✅ **Tailwind v4** with `@tailwindcss/vite` plugin. Uses new `@import "tailwindcss"` syntax and `@utility` API. |
| **UI Component Library** | shadcn/ui | N/A (components copied into project) | DataTable, Dialog, Button, Input, Select components | ✅ Compatible with Tailwind v4 and React 19. |
| **Icon Library** | lucide-react | ^0.552.0 | All icons throughout UI | ✅ Tree-shakeable, React 19 compatible. |
| **Type System** | TypeScript | ~5.9.3 | Full type safety across frontend and backend | ✅ TypeScript 5.9.2 validated. Strict mode enabled. |
| **Backend Framework** | Express | ^5.1.0 | RESTful API server | ✅ **Express 5** with new router features (`next("router")`, parameter modifiers). |
| **Backend Runtime** | Node.js | N/A (runtime) | JavaScript runtime | ✅ Modern ES Modules support. |
| **Backend Dev Server** | tsx | ^4.20.6 | TypeScript execution for dev | ✅ Fast TypeScript execution without compilation. |
| **AI/LLM Integration** | OpenAI SDK | ^6.8.0 | Chat completions, streaming, relevance matching | ✅ **OpenAI SDK v6** - streaming moved to main namespace (`chat.completions.stream()`). |
| **CORS Middleware** | cors | ^2.8.5 | Cross-origin request handling | ✅ Standard Express middleware. |
| **Environment Variables** | dotenv | ^17.2.3 | Configuration management | ✅ For OpenAI API key management. |
| **Utility Libraries** | clsx, tailwind-merge | ^2.1.1, ^3.3.1 | Conditional className merging | ✅ For dynamic Tailwind class composition. |

### New Technology Additions

**No new technologies required.** The enhancement leverages the existing tech stack.

### Tech Stack Best Practices

#### React 19 Best Practices
- ✅ **Hooks Rules Enforcement**: All hooks must be called at top level, never conditionally
- ✅ **Compiler Optimizations**: React 19 compiler automatically memoizes components
- ✅ **Component Patterns**: Use function components with hooks; avoid class components

#### Express 5 Best Practices
- ✅ **New Router Features**: Use `next("router")` to exit router chains early
- ✅ **Parameter Modifiers**: Use `?` (optional), `*` (zero-or-more), `+` (one-or-more)
- ✅ **Middleware Arrays**: `app.use([middleware1, middleware2])` for cleaner code

#### OpenAI SDK v6 Best Practices
- ✅ **Streaming API**: Use `openai.chat.completions.stream()` (main namespace, not beta)
- ✅ **Event Handling**: Subscribe to `content`, `finalChatCompletion`, `finalMessage` events

#### Tailwind CSS v4 Best Practices
- ✅ **New Import Syntax**: Use `@import "tailwindcss"` (not `@tailwind` directives)
- ✅ **Custom Utilities**: Use `@utility` API instead of `@layer utilities`
- ✅ **Vite Plugin**: Use `@tailwindcss/vite` plugin (already configured)

---

## Data Models and Schema Changes

### New Data Models

#### Model 1: Asset

**Purpose:** Represents a single RSA headline asset with comprehensive performance metrics and identifiers.

```typescript
interface Asset {
  // Identity
  id: string;
  assetText: string;
  assetType: 'Headline' | 'Description';

  // Performance Metrics
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cvr: number;
  cpc: number;
  cpa: number;
  costConv: number;
  revConv: number;
  rev: number;
  cost: number;
  roas: number;

  // Contextual Identifiers
  pinPosition: number | null;
  campaign: string;
  adGroup: string;
  adId: string;
}
```

#### Model 2: ReplacementSuggestion

**Purpose:** Represents a suggested replacement asset with relevance scoring.

```typescript
interface ReplacementSuggestion {
  id: string;
  originalAssetId: string;
  suggestedAssetId: string;
  suggestedAssetText: string;
  relevanceScore: number;
  relevanceReason: string;
  sourceCampaign: string;
  sourceAdGroup: string;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  roas: number;
  createdAt: Date;
}
```

#### Model 3: Variant

**Purpose:** Represents an LLM-generated variant of a high-performing headline.

```typescript
interface Variant {
  id: string;
  originalAssetId: string;
  variantText: string;
  variantType: 'emphasis' | 'tone' | 'wording' | 'urgency' | 'benefit';
  prompt: string;
  model: string;
  temperature: number;
  selected: boolean;
  createdAt: Date;
}
```

#### Model 4: ApprovalAction

**Purpose:** Tracks user decisions (Apply or A/B Test) for replacements/variants.

```typescript
interface ApprovalAction {
  id: string;
  actionType: 'apply' | 'ab_test';
  targetAssetId: string;
  newAssetText: string;
  sourceType: 'replacement' | 'variant';
  sourceId: string;
  appliedAt: Date;
  appliedBy: string;
}
```

### Schema Integration Strategy

**Database Changes Required:**

**Mock Data Structure (In-Memory):**
```typescript
{
  "assets": Asset[],              // 2,000 mock headline assets
  "suggestions": [],              // Generated dynamically by API
  "variants": [],                 // Generated dynamically by API
  "approvalActions": []           // Tracked in memory for session
}
```

**Removed:**
- ❌ `headlines.json` (old schema with categories, opportunities, efficiency)

**New:**
- ✅ `assets.json` - 2,000 assets with new schema

**Migration Strategy:**
- No migration needed - Mock data regenerated from scratch (Epic 3)
- New `assets.json` generated with realistic distributions (65 low, 23 high, 1,912 medium performers)

---

## Component Architecture

### Removed Components (Epic 1)

- ❌ `ConfigureThresholds.tsx`
- ❌ `TabbedPerformanceReport.tsx`
- ❌ `CategoryViewTable.tsx`
- ❌ `AssetViewTable.tsx` (old version)
- ❌ `ReplacementPanel.tsx` (4-path version)
- ❌ `BrainstormChat.tsx`
- ❌ `TabGroup.tsx` / `SubtabGroup.tsx`

### New Component Hierarchy

```
App (AppContext.Provider)
├── BalanceSheetView
│   ├── FilterBar
│   ├── BalanceSheetTable
│   ├── PaginationControls (NEW - pagination)
│   └── ActionButtons
│
├── ReplacementActionPanel
│   ├── SelectedAssetsPanel
│   ├── SuggestionsPanel
│   │   └── SuggestionRow[]
│   └── ActionButtons
│
├── VariantGenerationPanel
│   ├── SelectedAssetsPanel
│   ├── VariantsPanel
│   │   └── VariantGroup[]
│   └── ActionButtons
│
└── ApprovalModal
    ├── ModalHeader
    ├── ChangesSummary
    └── ContinueButton
```

### State Management

React Context API (no Redux/Zustand for MVP):

```typescript
interface AppState {
  // Balance Sheet State
  assets: Asset[];
  pagination: PaginationState;
  selectedAssetIds: Set<string>;
  sortConfig: { column: keyof Asset; direction: 'asc' | 'desc' };
  filters: Record<string, FilterValue>;

  // Replacement State
  suggestions: Record<string, ReplacementSuggestion[]>;

  // Variant State
  variants: Record<string, Variant[]>;

  // Modal State
  isApprovalModalOpen: boolean;
  pendingActions: ApprovalAction[];
}
```

---

## API Design and Integration

### API Integration Strategy

**Base URL:** `http://localhost:3001/api`
**Authentication:** None (internal tool, MVP/YOLO mode)
**CORS:** Enabled for `http://localhost:5173`

### Removed API Endpoints

- ❌ `POST /api/generate-report`
- ❌ `GET /api/performance-report`
- ❌ `POST /api/brainstorm`

### New API Endpoints

#### Endpoint 1: GET /api/assets

**Purpose:** Fetch assets with filtering, sorting, and pagination.

**Query Parameters:**
```typescript
interface GetAssetsQuery {
  // Filtering
  assetText?: string;
  assetType?: 'Headline' | 'Description';
  campaign?: string;
  adGroup?: string;
  minCTR?: number;
  maxCTR?: number;
  minROAS?: number;
  maxROAS?: number;

  // Sorting
  sortBy?: keyof Asset;
  sortOrder?: 'asc' | 'desc';

  // Pagination
  page?: number;              // Default: 1
  limit?: number;             // Default: 100, max: 500
}
```

**Response (200 OK):**
```typescript
interface GetAssetsResponse {
  assets: Asset[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: AppliedFilters;
}
```

**Performance:** <500ms for 100 assets

---

#### Endpoint 2: POST /api/suggestions

**Purpose:** Generate smart replacement suggestions using LLM relevance matching.

**Request Body:**
```typescript
interface GenerateSuggestionsRequest {
  assetId: string;
  adId: string;
  count?: number;              // Default: 10
}
```

**Response (200 OK):**
```typescript
interface GenerateSuggestionsResponse {
  suggestions: ReplacementSuggestion[];
  latency_ms: number;
}
```

**Performance:** <3 seconds (NFR3)

---

#### Endpoint 3: POST /api/generate-variants

**Purpose:** Generate LLM-powered variants of high-performing assets.

**Request Body:**
```typescript
interface GenerateVariantsRequest {
  assetId: string;
  count?: number;              // Default: 5
  variantTypes?: VariantType[];
}
```

**Response (200 OK):**
```typescript
interface GenerateVariantsResponse {
  variants: Variant[];
  latency_ms: number;
}
```

**Performance:** <10 seconds (NFR4)

---

#### Endpoint 4: POST /api/apply-changes

**Purpose:** Apply replacements/variants or create A/B tests (mocked for MVP).

**Request Body:**
```typescript
interface ApplyChangesRequest {
  actionType: 'apply' | 'ab_test';
  changes: {
    targetAssetId: string;
    newAssetText: string;
    sourceType: 'replacement' | 'variant';
    sourceId: string;
  }[];
}
```

**Response (200 OK):**
```typescript
interface ApplyChangesResponse {
  success: boolean;
  actionsCreated: ApprovalAction[];
  message: string;
}
```

---

## Source Tree and File Organization

### New File Organization

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── balance-sheet/
│   │   │   │   ├── BalanceSheetView.tsx
│   │   │   │   ├── BalanceSheetTable.tsx
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   ├── PaginationControls.tsx      # NEW
│   │   │   │   └── ActionButtons.tsx
│   │   │   ├── replacement/
│   │   │   │   ├── ReplacementActionPanel.tsx
│   │   │   │   └── SuggestionRow.tsx
│   │   │   ├── variants/
│   │   │   │   ├── VariantGenerationPanel.tsx
│   │   │   │   └── VariantCard.tsx
│   │   │   ├── approval/
│   │   │   │   └── ApprovalModal.tsx
│   │   │   └── ui/                             # shadcn/ui
│   │   ├── contexts/
│   │   │   └── AppContext.tsx
│   │   ├── hooks/
│   │   │   ├── useAssets.ts
│   │   │   ├── useSuggestions.ts
│   │   │   ├── useVariants.ts
│   │   │   └── useApplyChanges.ts
│   │   └── lib/
│   │       ├── api.ts
│   │       └── filters.ts
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── assets.json                     # NEW - 2,000 assets
│   │   ├── routes/
│   │   │   ├── index.ts
│   │   │   ├── assets.ts                       # NEW
│   │   │   ├── suggestions.ts                  # NEW
│   │   │   ├── variants.ts                     # NEW
│   │   │   └── changes.ts                      # NEW
│   │   ├── services/
│   │   │   ├── openai.service.ts               # UPDATED v6
│   │   │   ├── suggestions.service.ts          # NEW
│   │   │   ├── variants.service.ts             # NEW
│   │   │   └── deduplicate.service.ts          # NEW
│   │   ├── utils/
│   │   │   ├── pagination.ts                   # NEW
│   │   │   └── filters.ts
│   │   └── middleware/
│   │       ├── cors.ts
│   │       ├── errorHandler.ts
│   │       └── rateLimit.ts                    # NEW
│   └── package.json
│
├── types/
│   └── models.ts                               # NEW - Shared types
│
└── docs/
    ├── prd.md
    ├── architecture.md                         # This document
    └── future-additions.md
```

### Integration Guidelines

**File Naming:**
- React Components: PascalCase (e.g., `BalanceSheetTable.tsx`)
- API Routes: kebab-case (e.g., `suggestions.ts`)
- Services: kebab-case with `.service.ts` suffix
- Hooks: camelCase with `use` prefix

**Folder Organization:**
- Component grouping by feature (balance-sheet, replacement, variants)
- Shared components in `components/ui/`
- API routes: one file per endpoint group

---

## Next Steps

### Story Manager Handoff

**Reference:** This architecture document (`docs/architecture.md`)

**Key Integration Requirements:**
- Follow Epic sequence: Epic 1 (cleanup) → Epic 2 (bug fixes) → Epics 3-7 (parallel features)
- Use pagination (100 assets per page, not virtualization)
- Follow React 19 + Express 5 + OpenAI SDK v6 best practices
- Leverage Tailwind v4 syntax (`@import "tailwindcss"`)

**Existing System Constraints:**
- Must remove all v4 categorization code before adding new features
- OpenAI SDK v6 uses main namespace (not beta) for streaming
- Tailwind CSS v4 requires new `@utility` API for custom utilities
- Mock data sufficient for MVP (no real Google Ads API integration)

**First Story:** Epic 1, Story 1.1 - Remove AI Categorization Backend Logic

### Developer Handoff

**Reference:**
- This architecture document
- Coding standards: `docs/archive/2025-11-05/architecture/coding-standards.md`
- Tech stack details validated via Context7

**Integration Requirements:**
- Use Express 5 router features (`next("router")`, parameter modifiers)
- Use OpenAI SDK v6 streaming API (`chat.completions.stream()`)
- Follow Tailwind v4 patterns (`@import "tailwindcss"`, `@utility` API)
- Implement pagination (100 assets/page) instead of virtualization

**Key Technical Decisions:**
- React Context API for state (no Redux/Zustand for MVP)
- Pagination over virtualization for performance
- LLM relevance matching for smart suggestions (Epic 5)
- Mock A/B testing API (real Google Ads integration deferred)

**Existing System Compatibility:**
- Remove categorization endpoints before adding new APIs
- Update OpenAI service to use SDK v6 main namespace
- Clean up balance sheet table component from "Generated UI"
- Maintain shadcn/ui component library consistency

**Clear Sequencing:**
1. Epic 1: Remove categorization (enables parallel dev)
2. Epic 2: Fix existing bugs (stabilize base)
3. Epic 3: Generate 2,000 new mock assets
4. Epics 4-7: Implement new features (can parallelize)

---

**Document Owner:** Winston (Architect)
**Status:** Active Development
**Review Date:** After Epic 1-2 completion
