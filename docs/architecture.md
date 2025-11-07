# CopyCleanup Fullstack Architecture Document

## Introduction

This document outlines the complete fullstack architecture for **CopyCleanup**, a Marin Software ad copy optimization tool. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

CopyCleanup v5 represents a **major UX pivot** from the previous v4 categorization-based workflow. The new system implements a **unified balance sheet approach** where all RSA (Responsive Search Ads) headlines are aggregated into one filterable view, allowing users to:

1. **Replace underperforming assets** with top performers from other ad groups
2. **Generate LLM-enhanced variants** of high performers to test new copy variations

This enhancement **removes** the entire AI categorization flow and 4-path replacement system, replacing it with a simplified 2-action model:
- **Replace Losers** - Smart suggestions from other ad groups
- **Generate Variants** - LLM-powered headline variations

**Technology Stack:**
- Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- Backend: Node.js, Express 5, TypeScript
- AI: OpenAI SDK v6
- Deployment: Local development (no production deployment for MVP)

**Project Type:**
- **Brownfield Enhancement** - Major architectural changes to existing codebase
- **MVP Scope** - Headlines only (descriptions deferred post-MVP)

### Starter Template or Existing Project

**Status**: Existing Project (v4) with Major Refactoring

This is a **brownfield enhancement** of an existing React + Express application (archived as v4). The enhancement involves:

**What Exists (v4 Archive):**
- React 19 + Vite frontend scaffolding
- Express backend with OpenAI integration
- shadcn/ui component library
- Tailwind CSS v4 configured
- Mock data infrastructure

**What's Being Removed (Epic 1 - FIRST):**
- Categorization logic (Epics 3.5, 3.6 from v4)
- Tabbed report components (Category A/B/C views)
- 4-path replacement system (A/B/C/D)
- Multi-step wizard flow
- Brainstorming conversational AI (Path D)

**What's Being Added:**
- Unified balance sheet table (2,000 assets)
- Advanced filtering system (bug fixes included)
- Smart replacement suggestion engine (**MOCKED for MVP** - pure data-driven sorting by selected metric, no LLM semantic matching until Epic 8 stretch goals)
- LLM variant generation (**CORE MVP** - fully implemented with 3 variant types)
- Simplified approval flow (Apply or A/B Test)

**Constraints Imposed by Existing Project:**
- Must maintain React 19 + Express 5 stack (no framework changes)
- Must reuse existing OpenAI client setup
- Must leverage existing shadcn/ui components
- Must maintain compatibility with existing file structure patterns
- SSE streaming infrastructure available for reuse

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-01-06 | v5.0 | Initial fullstack architecture for brownfield enhancement: Balance sheet model, remove categorization, add replace/variant features | Winston (Architect) |

---

## High Level Architecture

### Technical Summary

CopyCleanup is a **fullstack web application** built on a modern React + Express stack with OpenAI integration for AI-powered optimization features. The architecture follows a **client-server pattern** with a clear separation between frontend presentation and backend business logic.

**Architecture Style**: Traditional client-server with RESTful APIs and server-side AI processing. The frontend is a single-page application (SPA) that communicates with a stateless Express backend via JSON REST APIs. OpenAI GPT-4 powers variant generation through synchronous API calls.

**Key Architectural Characteristics**:
- **Frontend**: React 19 SPA with Context API for state management, Tailwind CSS v4 for styling, and shadcn/ui component library for UI primitives
- **Backend**: Express 5 REST API server with in-memory mock data, OpenAI service layer for LLM operations
- **Integration**: Frontend fetches data via REST endpoints, backend orchestrates OpenAI calls and data transformations
- **Deployment**: Local development only (no production infrastructure for MVP)

**How This Achieves PRD Goals**:
- **Unified balance sheet view** → Frontend DataTable component with 2,000 asset rows, advanced filtering, and sorting
- **Smart replacement suggestions** → Backend `/api/suggestions` endpoint returns top performers sorted by selected metric (CTR/CVR/ROAS) with de-duplication logic
- **LLM variant generation** → Backend `/api/generate-variants` endpoint calls OpenAI API to generate 3 variants per asset with type classification
- **Simplified approval** → ApprovalModal component handles both "Apply" and "A/B Test" actions via single `/api/apply-changes` endpoint

### Platform and Infrastructure Choice

Given this is a **local development MVP** with no production deployment requirements, the platform choice is simplified:

**Selected Platform: Local Development Environment**

**Rationale**:
- PRD specifies "demo" and "MVP" scope with no production deployment
- Existing v4 codebase already uses local dev setup (Vite dev server + tsx backend)
- No need for cloud infrastructure, CI/CD, or hosting services for MVP
- Post-MVP production deployment can leverage Vercel (frontend) + AWS Lambda/EC2 (backend) - see `docs/future-additions.md` #11

**Key Services**:
- **Frontend Dev Server**: Vite 7 (HMR, fast builds)
- **Backend Dev Server**: tsx 4 (TypeScript execution without compilation)
- **AI Service**: OpenAI API (external SaaS, API key required)
- **Data Storage**: In-memory JavaScript objects (no database for MVP)

**Deployment Host and Regions**:
- Local: `localhost:5173` (frontend), `localhost:3001` (backend)
- No regional deployment for MVP

**Alternative Considered**:
We considered Vercel + Supabase for rapid prototyping, but since PRD explicitly states "local dev environment" and "no database", this would be over-engineering for MVP. The simple local setup enables faster iteration without deployment overhead.

### Repository Structure

**Structure**: Monorepo (single repository, multiple packages)

**Monorepo Tool**: npm workspaces (lightweight, no additional tooling needed)

**Package Organization**:
```
copycleanup/
├── frontend/          # React 19 SPA
├── backend/           # Express 5 API server
├── types/             # Shared TypeScript types (planned)
└── docs/              # PRD, architecture, UX specs
```

**Rationale**:
- npm workspaces provides sufficient monorepo management for 2-package setup (frontend + backend)
- Shared types can live in `/types` package for both frontend and backend imports
- No need for Turborepo or Nx overhead given small project size
- Existing v4 structure already follows this pattern

### High Level Architecture Diagram

```mermaid
graph TB
    User[User Browser]

    subgraph Frontend["Frontend (React 19 SPA)"]
        UI[UI Components<br/>shadcn/ui + Tailwind]
        State[State Management<br/>React Context API]
        APIClient[API Client Layer]
    end

    subgraph Backend["Backend (Express 5)"]
        API[REST API Routes<br/>/api/*]
        Services[Business Logic Services]
        MockData[Mock Data Store<br/>In-Memory JSON]
    end

    subgraph External["External Services"]
        OpenAI[OpenAI API<br/>GPT-4]
    end

    User -->|HTTP| UI
    UI <--> State
    State --> APIClient
    APIClient -->|REST JSON| API
    API --> Services
    Services --> MockData
    Services -->|LLM Requests| OpenAI
    OpenAI -->|Generated Text| Services
```

### Architectural Patterns

**Overall Architecture Patterns:**

- **Client-Server Architecture**: Clear separation between React frontend (client) and Express backend (server) with RESTful API boundary. Frontend owns presentation logic, backend owns business logic and data access.
  - _Rationale:_ Standard web architecture pattern that scales well, enables independent frontend/backend development, and maintains clear separation of concerns.

- **Stateless API**: Backend API is stateless (no sessions), all state managed client-side in React Context. Each request is self-contained.
  - _Rationale:_ Simplifies backend, enables horizontal scaling post-MVP, and avoids session management complexity for demo.

**Frontend Patterns:**

- **Component-Based UI**: React components organized by feature (balance-sheet, replacement, variants) with reusable shadcn/ui primitives.
  - _Rationale:_ Maintainability and reusability. Feature-based organization makes code navigation intuitive.

- **Context API for State Management**: Single AppContext provides global state for assets, filters, selections, and modal state. No Redux or Zustand needed for MVP.
  - _Rationale:_ React Context is sufficient for moderate state complexity. Avoids external dependency overhead. Can migrate to Zustand post-MVP if state grows complex.

- **Presentational/Container Pattern**: Smart containers (Views) fetch data and manage state, dumb presentational components (Tables, Cards) receive props and render UI.
  - _Rationale:_ Testability and reusability. Presentational components can be unit tested in isolation.

**Backend Patterns:**

- **Service Layer Pattern**: API routes delegate business logic to service modules (suggestions.service.ts, variants.service.ts, openai.service.ts). Routes handle HTTP concerns, services handle business logic.
  - _Rationale:_ Separation of concerns, testability, and reusability. Services can be tested without HTTP layer, and logic can be reused across multiple routes.

- **Mock Data Adapter Pattern**: Mock data stored as JSON, accessed through service functions that mimic future database queries. When switching to real database post-MVP, only service layer changes.
  - _Rationale:_ Enables future database integration without touching API routes or frontend. Abstracts data source.

**Integration Patterns:**

- **Backend For Frontend (BFF) Lite**: Backend API endpoints are tailored to frontend needs (e.g., `/api/suggestions` returns exactly what ReplacementPanel needs). Not a separate BFF server, but API design follows BFF principles.
  - _Rationale:_ Reduces frontend data transformation logic, improves performance by minimizing over-fetching.

- **Synchronous API Calls (No Streaming for MVP)**: Variant generation and suggestions are synchronous POST requests. OpenAI SDK streaming available but not implemented for MVP.
  - _Rationale:_ Simplicity for MVP. Can add SSE streaming post-MVP for better UX during long LLM operations (see `docs/future-additions.md` #14).

---

## Tech Stack

This is the **DEFINITIVE** technology selection for the entire project. All development must use these exact versions.

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|-----------|---------|---------|-----------|
| **Frontend Language** | TypeScript | ~5.9.3 | Type-safe frontend development | Strict type checking prevents runtime errors. React 19 + TS combination provides excellent DX with autocomplete and refactoring support. |
| **Frontend Framework** | React | ^19.1.1 | Core UI framework | React 19 includes compiler optimizations (auto-memoization), improved hooks, and modern concurrent features. Existing v4 codebase uses React 19. |
| **UI Component Library** | shadcn/ui | Latest (components copied) | Pre-built accessible components | Copy-paste component library (no npm package). Provides DataTable, Dialog, Button, Input, Select with full customization. Tailwind v4 compatible. |
| **State Management** | React Context API | Built-in (React 19) | Global state (assets, filters, selections) | Sufficient for moderate state complexity. Zero dependencies. Hooks-based API. Can migrate to Zustand post-MVP if state grows complex. |
| **Backend Language** | TypeScript | ~5.9.3 | Type-safe backend development | Same TypeScript version as frontend for consistency. Enables shared types between frontend/backend. |
| **Backend Framework** | Express | ^5.1.0 | RESTful API server | Express 5 brings new router features (`next("router")`), parameter modifiers (`?`, `*`, `+`), and improved error handling. Industry-standard, mature ecosystem. |
| **API Style** | REST | N/A | JSON-based HTTP APIs | Traditional REST with GET/POST endpoints. Simple, well-understood, compatible with existing v4 patterns. No need for GraphQL/tRPC complexity for MVP. |
| **Database** | None (Mock Data) | N/A | In-memory JSON for MVP | No database for MVP. Mock data stored as JavaScript objects in backend. Enables rapid iteration without database setup/migrations. Post-MVP: PostgreSQL or Supabase. |
| **Cache** | None | N/A | No caching layer for MVP | Frontend state cache via Context API. No Redis/Memcached needed for local dev. Post-MVP: Add Redis for API response caching. |
| **File Storage** | None | N/A | No file uploads in MVP | All data is in-memory. Post-MVP: S3 or Supabase Storage if users export CSV reports. |
| **Authentication** | None | N/A | No auth for MVP demo | Open access for demo. Post-MVP: Auth0, Supabase Auth, or Google OAuth (see `docs/future-additions.md` #17). |
| **Frontend Testing** | None (YOLO) | N/A | No tests for MVP | YOLO mode - speed to demo prioritized. Post-MVP: Vitest for unit/integration tests (see `docs/future-additions.md` #15). |
| **Backend Testing** | None (YOLO) | N/A | No tests for MVP | YOLO mode - manual testing only. Post-MVP: Jest for unit tests (see `docs/future-additions.md` #15). |
| **E2E Testing** | None (YOLO) | N/A | No E2E tests for MVP | YOLO mode - manual testing checklist. Post-MVP: Playwright for end-to-end workflows (see `docs/future-additions.md` #15). |
| **Build Tool** | Vite | ^7.1.7 | Frontend dev server and production builds | Fast HMR (<50ms), optimized production builds, native ESM support. Vite 7 is latest stable. |
| **Bundler** | Vite (uses esbuild/Rollup) | ^7.1.7 | JavaScript bundling and minification | Built into Vite. esbuild for dev (fast), Rollup for prod (optimized). No separate bundler config needed. |
| **IaC Tool** | None | N/A | No infrastructure as code for MVP | Local dev only. Post-MVP: Terraform or AWS CDK for cloud deployment. |
| **CI/CD** | None | N/A | Manual deployment for MVP | No CI/CD pipeline needed for local dev. Post-MVP: GitHub Actions for automated testing and deployment. |
| **Monitoring** | Console logging | N/A | Debug logging to console | `console.log` for dev debugging. Post-MVP: Sentry (error tracking) + DataDog (APM). |
| **Logging** | Console logging | N/A | Backend request/response logging | Simple console logs in Express middleware. Post-MVP: Winston or Pino for structured logging. |
| **CSS Framework** | Tailwind CSS | ^4.1.16 | Utility-first styling | Tailwind v4 with new `@import "tailwindcss"` syntax, `@utility` API, and Vite plugin. Modern, fast, compatible with shadcn/ui. |
| **Icon Library** | lucide-react | ^0.552.0 | React icon components | Tree-shakeable SVG icons. 1000+ icons. React 19 compatible. Used throughout shadcn/ui components. |
| **HTTP Client** | Fetch API | Built-in (browser) | Frontend API requests | Native browser API. No axios dependency. Simple, modern, Promise-based. Custom wrapper in `lib/api.ts`. |
| **Backend Runtime** | Node.js | v20+ recommended | JavaScript runtime | Modern LTS version. Native ES Modules support. Required for Express 5 and tsx. |
| **Backend Dev Server** | tsx | ^4.20.6 | TypeScript execution without compilation | Fast TS execution. No `tsc` build step needed for dev. Hot reload support. |
| **AI/LLM Integration** | OpenAI SDK | ^6.8.0 | GPT-4 chat completions and streaming | OpenAI SDK v6 with updated streaming API (`chat.completions.stream()`). Supports structured outputs, function calling (post-MVP). |
| **CORS Middleware** | cors | ^2.8.5 | Cross-origin request handling | Standard Express middleware. Enables frontend (localhost:5173) to call backend (localhost:3001). |
| **Environment Variables** | dotenv | ^17.2.3 | Load .env files | Manages OpenAI API key and other secrets. Standard Node.js pattern. |
| **Utility Libraries** | clsx, tailwind-merge | ^2.1.1, ^3.3.1 | Conditional className composition | `cn()` utility for merging Tailwind classes. Used extensively in shadcn/ui components. |

---

## Data Models

This section defines the core data models/entities shared between frontend and backend. All interfaces will live in `types/models.ts` for import by both packages.

### Model: Asset

**Purpose**: Represents a single RSA headline or description with all performance metrics and metadata.

**Key Attributes**:
- `id`: Unique identifier (string UUID)
- `assetText`: The actual headline/description text
- `assetType`: "Headline" or "Description" (MVP: Headline only)
- **Performance Metrics**: Impressions, Clicks, CTR, Conversions, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Revenue, Cost, ROAS
- **Metadata**: Pin Position, Campaign, Ad Group, Ad ID
- `adIds`: Array of Ad IDs where this asset appears (for aggregation transparency)

#### TypeScript Interface

```typescript
export interface Asset {
  // Identity
  id: string;                    // UUID
  assetText: string;             // Headline text (max 30 chars for Google Ads)
  assetType: 'Headline' | 'Description';

  // Performance Metrics (from FR2)
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  ctr: number;                   // Click-through rate (percentage, e.g., 5.2)
  conversions: number;           // Total conversions
  cvr: number;                   // Conversion rate (percentage)
  cpc: number;                   // Cost per click (currency)
  cpa: number;                   // Cost per acquisition (currency)
  costPerConversion: number;     // Cost per conversion (currency)
  revenuePerConversion: number;  // Revenue per conversion (currency)
  revenue: number;               // Total revenue (currency)
  cost: number;                  // Total cost (currency)
  roas: number;                  // Return on ad spend (ratio, e.g., 3.5)

  // Metadata (from FR2)
  pinPosition: number | null;    // Pin position (1, 2, 3) or null if unpinned
  campaign: string;              // Campaign name
  adGroup: string;               // Ad group name
  adId: string;                  // Primary Ad ID (for single-ad context)

  // Aggregation Metadata
  adIds: string[];               // All Ad IDs where this asset appears (for transparency)
}
```

#### Relationships

- **One-to-Many with Ads**: An asset can appear in multiple ads (tracked via `adIds` array)
- **Many-to-One with Campaign**: Multiple assets belong to one campaign
- **Many-to-One with Ad Group**: Multiple assets belong to one ad group

---

### Model: ReplacementSuggestion

**Purpose**: Represents a top-performing asset suggested as a replacement for an underperformer.

**Key Attributes**:
- All `Asset` fields (inherits performance metrics)
- `adsAffected`: Number of ads this suggestion is aggregated from (transparency for user confidence)
- `relevanceScore`: Future field for LLM semantic matching (Epic 8 stretch goal)
- `selectedMetric`: Which optimization metric drove this suggestion (CTR, CVR, ROAS, etc.)

#### TypeScript Interface

```typescript
export interface ReplacementSuggestion extends Asset {
  // Additional fields for suggestions
  adsAffected: number;           // Number of ads aggregated (e.g., 12)
  relevanceScore?: number;       // 0-100 (optional, for Epic 8 LLM matching)
  selectedMetric: OptimizationMetric; // Which metric was optimized for
}

export type OptimizationMetric = 'CTR' | 'CVR' | 'ROAS' | 'Conversions' | 'Revenue';
```

#### Relationships

- **Extends Asset**: Inherits all Asset properties
- **One-to-One with UnderperformingAsset**: Each suggestion is paired with one underperformer (visual pairing in UI)

---

### Model: Variant

**Purpose**: Represents an LLM-generated variation of a high-performing asset.

**Key Attributes**:
- `id`: Unique variant ID
- `originalAssetId`: The high-performer this variant is based on
- `variantText`: Generated headline text
- `variantType`: Classification of variant strategy (same-length, emotional, benefit-focused)
- `characterCount`: Length validation for Google Ads (headlines max 30 chars)
- `estimatedMetrics`: Optional AI predictions for CTR/CVR/ROAS (future feature)

#### TypeScript Interface

```typescript
export interface Variant {
  // Identity
  id: string;                    // Variant UUID
  originalAssetId: string;       // Reference to source Asset

  // Generated Content
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy used for generation
  characterCount: number;        // Length of variantText

  // Optional AI Predictions (future feature)
  estimatedCTR?: number;         // AI-predicted CTR (percentage)
  estimatedCVR?: number;         // AI-predicted CVR (percentage)
  estimatedROAS?: number;        // AI-predicted ROAS (ratio)

  // Metadata
  createdAt: string;             // ISO timestamp
}

export type VariantType =
  | 'same-length'                // Matches original character count
  | 'emotional'                  // Urgency, FOMO, emotional appeal
  | 'benefit-focused'            // Clear value proposition
  | 'question'                   // Question format (future)
  | 'urgency';                   // Time-sensitive language (future)
```

#### Relationships

- **Many-to-One with Asset**: Multiple variants belong to one original asset
- **Generated by OpenAI API**: Variants are created via LLM inference

---

### Model: ApprovalAction

**Purpose**: Represents a pending change (replacement or variant test) awaiting user approval.

**Key Attributes**:
- `targetAssetId`: The underperformer being replaced (for replacements) or base asset (for variants)
- `newAssetText`: The replacement/variant text
- `actionType`: "apply" (implement immediately) or "ab_test" (create experiment)
- `sourceType`: "replacement" or "variant"
- `affectedAds`: List of ads that will be modified

#### TypeScript Interface

```typescript
export interface ApprovalAction {
  // Action Identity
  id: string;                    // Action UUID
  actionType: 'apply' | 'ab_test';
  sourceType: 'replacement' | 'variant';

  // Asset References
  targetAssetId: string;         // Asset being replaced/tested
  targetAssetText: string;       // Original text (for display)
  newAssetText: string;          // Replacement/variant text
  sourceId: string;              // ReplacementSuggestion.id or Variant.id

  // Context (for display in ApprovalModal)
  campaign: string;
  adGroup: string;
  affectedAds: string[];         // Ad IDs that will be modified

  // Metadata
  createdAt: string;             // ISO timestamp
}
```

#### Relationships

- **References Asset**: `targetAssetId` points to original Asset
- **References Source**: `sourceId` points to either ReplacementSuggestion or Variant
- **Temporary**: Deleted after approval (not persisted)

---

### Model: FilterState

**Purpose**: Represents user's current filter selections for the balance sheet.

**Key Attributes**:
- Text search, dropdowns, range filters for all Asset columns
- Used by frontend to filter displayed assets

#### TypeScript Interface

```typescript
export interface FilterState {
  // Text Search
  assetText: string;             // Search asset text (partial match)

  // Dropdowns
  assetType: 'All' | 'Headline' | 'Description';
  campaign: string;              // Empty string = all campaigns
  adGroup: string;               // Empty string = all ad groups

  // Range Filters (min, max)
  impressionsRange: [number, number] | null;
  clicksRange: [number, number] | null;
  ctrRange: [number, number] | null;      // Percentage range
  conversionsRange: [number, number] | null;
  cvrRange: [number, number] | null;      // Percentage range
  costRange: [number, number] | null;     // Currency range
  revenueRange: [number, number] | null;  // Currency range
  roasRange: [number, number] | null;     // Ratio range
}
```

---

### Model: DateRange

**Purpose**: Represents the global date range filter applied to all data.

#### TypeScript Interface

```typescript
export interface DateRange {
  preset: 'Last 7 Days' | 'Last 30 Days' | 'Last 90 Days' | 'Last Year' | 'Custom';
  startDate?: Date;              // Required if preset is 'Custom'
  endDate?: Date;                // Required if preset is 'Custom'
}
```

---

### Model: PaginationState

**Purpose**: Manages pagination for the balance sheet table.

#### TypeScript Interface

```typescript
export interface PaginationState {
  currentPage: number;           // 1-indexed
  itemsPerPage: number;          // 50, 100, 200, 500
  totalItems: number;            // Total assets matching filters
  totalPages: number;            // Calculated: ceil(totalItems / itemsPerPage)
}
```

---

### Model: SortConfig

**Purpose**: Tracks current sort column and direction for balance sheet.

#### TypeScript Interface

```typescript
export interface SortConfig {
  column: keyof Asset;           // Column to sort by
  direction: 'asc' | 'desc';     // Sort direction
}
```

---

### Data Model Relationships Diagram

```mermaid
erDiagram
    Asset ||--o{ Variant : "generates"
    Asset ||--o{ ReplacementSuggestion : "suggests"
    Asset ||--o{ ApprovalAction : "targets"

    Asset {
        string id PK
        string assetText
        string assetType
        number impressions
        number clicks
        number ctr
        string campaign
        string adGroup
        string adId
        array adIds
    }

    ReplacementSuggestion {
        string id PK
        number adsAffected
        number relevanceScore
        string selectedMetric
    }

    Variant {
        string id PK
        string originalAssetId FK
        string variantText
        string variantType
        number characterCount
    }

    ApprovalAction {
        string id PK
        string targetAssetId FK
        string newAssetText
        string actionType
        string sourceType
        string sourceId
    }
```

---

## API Specification

This section defines the complete REST API for CopyCleanup. All endpoints follow RESTful conventions with JSON request/response bodies.

**Base URL**: `http://localhost:3001/api`

**Authentication**: None (MVP scope - open access)

**Content-Type**: `application/json` for all requests/responses

### Key API Endpoints

#### GET /api/assets
Fetch assets with filtering, sorting, and pagination. Supports text search, dropdown filters, range filters, and sorting by any column.

**Parameters**: page, limit, sortBy, sortDirection, assetText, assetType, campaign, adGroup, ctrMin/Max, roasMin/Max

**Response**: Returns paginated array of Asset objects with pagination metadata

**Performance**: <2 seconds (NFR1)

#### POST /api/suggestions
Generate replacement suggestions for underperformers. **MVP: Pure data-driven** - sorts by selected optimization metric without LLM semantic matching.

**Request**: Array of underperformers with adId, optimizationMetric (CTR/CVR/ROAS/Conversions/Revenue), count

**Response**: Map of assetId → array of ReplacementSuggestion objects (up to 10 per asset)

**Performance**: <3 seconds (NFR3)

#### POST /api/generate-variants
Generate LLM-powered variants using OpenAI API. **Core MVP feature** - creates 3 variants per asset (same-length, emotional, benefit-focused).

**Request**: Array of assetIds, optional count (default 3)

**Response**: Map of assetId → array of Variant objects

**Performance**: <10 seconds (NFR4)

#### POST /api/apply-changes
Apply replacements/variants or create A/B tests. **Mocked for MVP** - returns success without real Google Ads API integration.

**Request**: actions array (ApprovalAction objects), actionType ('apply' or 'ab_test')

**Response**: Success status, appliedCount, details array

#### DELETE /api/assets
Delete selected headlines. Removes from all associated ads.

**Request**: assetIds array

**Response**: deletedCount, success message

---

## Components

This section identifies major logical components across the fullstack and defines their boundaries, responsibilities, and interfaces.

### Frontend Components

**BalanceSheetView**: Main landing screen with filterable/sortable table, pagination, and action buttons

**ReplacementActionPanel**: Screen 2A with split-panel layout showing underperformers and suggestions

**VariantGenerationPanel**: Screen 2B with split-panel showing high performers and generated variant cards

**AppContext**: Global state management via React Context API

**API Client Layer**: Typed wrapper functions for all backend endpoints

### Backend Components

**Assets Route Handler**: GET/DELETE /api/assets with filtering, sorting, pagination logic

**Suggestions Route Handler**: POST /api/suggestions orchestrating suggestion generation

**Variants Route Handler**: POST /api/generate-variants orchestrating OpenAI variant generation

**SuggestionsService**: Business logic for data-driven suggestions (sort by metric, de-duplicate)

**VariantsService**: Business logic for LLM variant generation (3 types: same-length, emotional, benefit-focused)

**OpenAIService**: Abstraction layer for OpenAI API calls with error handling

**MockDataStore**: In-memory storage providing database-like query interface

---

## Frontend Architecture

### Component Organization

Components organized by feature in `frontend/src/components/`:
- `balance-sheet/` - BalanceSheetView, BalanceSheetTable, FilterBar, PaginationControls, ActionButtons
- `replacement/` - ReplacementActionPanel, ReplacementTable, ActionButtons
- `variants/` - VariantGenerationPanel, VariantTable, VariantCard, ActionButtons
- `approval/` - ApprovalModal, OptimizationMetricModal
- `ui/` - shadcn/ui primitives (Button, Dialog, Input, Select, Table)

### State Management

**React Context API** with single AppContext managing:
- Assets, filters, sorting, pagination, selections
- Underperformers, suggestions, replacements
- Over performers, variants, selected variants
- Loading states, error states, modal state

### Routing

**Simple state-based routing** (no React Router for MVP):
- Screen enum: 'balance-sheet' | 'replacement' | 'variants'
- Conditional rendering based on screen state
- Post-MVP: add React Router for URL-based navigation

---

## Backend Architecture

### Service Layer Pattern

Routes delegate to services:
- `routes/` - HTTP handlers (assets, suggestions, variants, changes)
- `services/` - Business logic (suggestions.service, variants.service, openai.service, deduplicate.service)
- `data/` - Mock data store (assets.json with 2,000 assets)
- `utils/` - Helpers (pagination, filters)
- `middleware/` - CORS, error handler

### Key Service Implementations

**SuggestionsService**: Pure data-driven suggestions by sorting assets by selected metric and de-duplicating

**VariantsService**: OpenAI integration generating 3 variants per asset with strategy-specific prompts

**OpenAIService**: Wrapper for OpenAI SDK v6 with error handling and retry logic

---

## Unified Project Structure

```
copycleanup/
├── frontend/                   # React 19 SPA
│   ├── src/
│   │   ├── components/         # Feature-organized components
│   │   ├── contexts/           # AppContext
│   │   ├── hooks/              # Custom hooks
│   │   ├── lib/                # API client, utilities
│   │   └── App.tsx
│   └── package.json
├── backend/                    # Express 5 API
│   ├── src/
│   │   ├── routes/             # API endpoints
│   │   ├── services/           # Business logic
│   │   ├── data/               # Mock data (assets.json)
│   │   ├── utils/              # Helpers
│   │   └── server.ts
│   └── package.json
├── types/                      # Shared TypeScript types
│   └── models.ts
├── docs/                       # Documentation
│   ├── prd/                    # PRD documents
│   ├── ux/                     # UX specifications
│   └── architecture/           # Architecture docs
└── package.json                # Root workspace config
```

---

## Development Workflow

### Prerequisites
- Node.js v20+
- npm (comes with Node.js)

### Setup
```bash
npm install                     # Install all dependencies
cd backend
cp .env.example .env           # Add OpenAI API key
```

### Development
```bash
# Terminal 1: Frontend
cd frontend
npm run dev                    # http://localhost:5173

# Terminal 2: Backend
cd backend
npm start                      # http://localhost:3001
```

---

## Testing Strategy

**MVP Approach**: **YOLO Mode** (no automated tests)

**Rationale**: Speed to demo prioritized. Manual testing checklist validates functionality.

**Manual Testing Checklist**:
- Screen 1: Assets load, filters work, sorting works, pagination works, selection works
- Screen 2A: Suggestions display, sorted by metric, de-duplicated, delete works, approval works
- Screen 2B: Variants generate (3 types), cards display, selection works, approval works
- API: All endpoints return expected responses
- Error handling: API failures show user-friendly errors

**Post-MVP**: Vitest (frontend), Jest (backend), Playwright (E2E) - see `docs/future-additions.md` #15

---

## Coding Standards

### Critical Rules

- **Type Sharing**: Define types in `types/models.ts`, import everywhere
- **API Error Handling**: Use standard error handler middleware
- **Environment Variables**: Access via config objects only
- **State Updates**: Never mutate Context state directly
- **Service Layer**: Routes delegate to services
- **Mock Data Access**: Use MockDataStore functions only
- **No Hardcoded URLs**: Use env vars for API URLs
- **Async/Await**: Use async/await, not .then()/.catch()

### Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Components | PascalCase | `BalanceSheetTable.tsx` |
| Hooks | camelCase with 'use' | `useAssets.ts` |
| Services | kebab-case.service.ts | `suggestions.service.ts` |
| Types | PascalCase | `Asset`, `Variant` |

---

## Security and Performance

### Security (MVP)
- XSS: React auto-escapes (built-in)
- CORS: Whitelist localhost:5173
- API Key: Backend .env only (gitignored)
- Auth: None (post-MVP)

### Performance
- Frontend: <500KB bundle, code-split modals
- Backend: <2s assets load, <10s variant generation
- Caching: Context API in-memory (no Redis for MVP)

---

## Monitoring

**MVP**: Console logging only

**Post-MVP**: Sentry (errors), DataDog (APM), Lighthouse CI (performance) - see `docs/future-additions.md` #13

---

## Key Architecture Decisions

### Critical Scope

1. **Recommendations Engine MOCKED**: Pure data-driven sorting (no LLM semantic matching until Epic 8)
2. **Variants Generation CORE MVP**: Full OpenAI integration with 3 variant types
3. **Testing YOLO**: Manual testing only (automated tests post-MVP)

### Patterns

- Client-Server with REST APIs
- Context API for state
- Service Layer Pattern
- Mock Data In-Memory
- No Authentication
- Local Dev Only

### Technology

- React 19 + Express 5
- Tailwind CSS v4
- OpenAI SDK v6
- TypeScript 5.9
- Vite 7
- shadcn/ui

---

## Next Steps

Implementation follows PRD epic sequence:

**Epic 1**: Remove categorization (FIRST - unblocks parallel dev)
**Epic 2**: Fix bugs
**Epic 3**: Generate 2,000 mock assets
**Epic 4**: Build balance sheet UI
**Epic 5**: Build replace losers (MOCKED suggestions)
**Epic 6**: Build generate variants (CORE MVP)
**Epic 7**: Build approval actions
**Epic 8**: Stretch goals (LLM semantic matching)

**Key References**:
- PRD: `docs/prd/` (15 documents)
- UX: `docs/ux/frontend-specification.md`
- Future: `docs/future-additions.md`
