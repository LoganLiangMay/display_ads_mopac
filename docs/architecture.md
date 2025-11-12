# Marin Software - Ad Copy Optimization Tool Architecture (v7.0)

**Version:** v7.0 (Production Evolution)
**Date:** 2025-11-11
**Status:** Active - Multiple phases in progress
**Author:** Winston (Architect Agent)

---

## Table of Contents

1. [Introduction](#introduction)
2. [System Overview](#system-overview)
3. [Tech Stack](#tech-stack)
4. [Phase Architecture](#phase-architecture)
   - [Phase 1: Code Quality & Bug Fixes](#phase-1-code-quality--bug-fixes)
   - [Phase 2: Google Ads Integration](#phase-2-google-ads-integration)
   - [Phase 3: AI Quality & Production Readiness](#phase-3-ai-quality--production-readiness)
   - [Phase 4: Lambda Deployment](#phase-4-lambda-deployment)
5. [Data Flow](#data-flow)
6. [Service Layer Pattern](#service-layer-pattern)
7. [Integration Architecture](#integration-architecture)
8. [Deployment Architecture](#deployment-architecture)
9. [Related Documentation](#related-documentation)

---

## Introduction

This document outlines the architectural approach for **Marin Software's Ad Copy Optimization Tool** evolution from v6.0 refactor to v7.0 production system. The project has expanded from the original 5-epic plan to **10 epics** covering infrastructure, UX enhancements, and export capabilities.

**Current Development Status (as of 2025-11-11):**
- **Epic 1** (Code Quality): Partially complete (stories 1.5, 1.7 done)
- **Epic 3** (AWS Secrets): ✅ Complete (OpenRouter + Pinecone migration)
- **Epic 5** (Redis Caching): Partially complete (story 5.3 background worker done)
- **Epic 8** (Date Range Picker): ✅ Complete (Story 8.1 done)
- **Epic 9** (CSV Export): In progress (Story 9.2 in draft)

**Key Architectural Decisions:**
- **Phase 1**: Code quality, bug fixes, clean foundation (Epic 1)
- **Phase 2**: Google Ads API + Redis caching (Epics 2, 5)
- **Phase 3**: AWS Secrets, OpenRouter migration (Epic 3) ✅
- **Phase 4**: Lambda deployment (Epic 4)
- **UX Phase**: Date range picker, CSV exports (Epics 8, 9, 10)
- **Quality Phase**: AI optimization, suggestion improvements (Epics 6, 7)

**Architecture Evolution:**
```
v6.0 → v7.0 Evolution:
✅ AWS Secrets Manager (Epic 3)
✅ OpenRouter consolidation (Epic 3)
✅ Background embedding worker with date-range caching (Epic 5.3)
✅ Google Ads-style date range picker (Epic 8)
🔄 Redis caching infrastructure (Epic 5 - partial)
🔄 Code quality improvements (Epic 1 - partial)
📋 CSV export capabilities (Epics 9, 10)
📋 AI optimization (Epics 6, 7)
📋 Lambda deployment (Epic 4)
```

---

## System Overview

### Primary Purpose
AI-powered ad copy optimization tool for Google Ads RSA (Responsive Search Ads) headlines with RAG-enhanced suggestions.

### Core Capabilities
1. **Balance Sheet**: View all Google Ads assets with performance metrics, sort/filter/paginate
2. **Replace Losers**: Generate RAG-powered replacement suggestions for underperforming assets
3. **Generate Variants**: Create AI-powered variants (marginal tweaks, emotional, benefit-focused)
4. **Approval Actions**: Apply changes via Google Ads API (batch operations)
5. **Labels & Experiments**: Manage asset labels and create A/B test experiments

### Key Features
- RAG pipeline with Pinecone vector search for semantic similarity
- OpenAI embeddings + completions via OpenRouter unified gateway
- Redis caching for 100k+ assets with 24-hour TTL
- Background sync worker for incremental embedding
- Per-account Pinecone namespaces for data isolation
- Dispatcher integration for Google Ads API operations

---

## Tech Stack

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Shadcn/ui + Tailwind CSS
- **State Management**: React hooks (useState, useEffect) + Context API
- **Data Fetching**: Fetch API with custom hooks
- **Testing**: Vitest + React Testing Library (Phase 3)

### Backend
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js (Phase 1-3) → AWS Lambda (Phase 4)
- **Caching**: AWS ElastiCache Redis with 24-hour TTL
- **Testing**: Jest + ts-jest (Phase 3)

### External Services
- **Google Ads API**: Via Dispatcher service (batch operations for assets, labels, experiments)
- **OpenRouter**: Unified AI gateway (OpenAI models: gpt-4o-mini, text-embedding-3-small)
- **Pinecone**: Vector database for RAG pipeline (per-account namespaces)
- **AWS ElastiCache**: Redis caching (100k+ assets, 24-hour TTL)
- **AWS Lambda**: Serverless deployment (Phase 4)
- **AWS CloudWatch**: Logging and monitoring (Phase 4)

### Development Tools
- **TypeScript**: Strict mode, ESLint + Prettier
- **Git**: Version control
- **npm**: Package management
- **tsx**: TypeScript execution for backend

---

## Phase Architecture

### Phase 1: Code Quality & Bug Fixes

**Epic 1** - Fix critical bugs, remove technical debt, clean up codebase

#### Current Architecture (Phase 1 Start):
```
React Frontend → Express Backend
  (localhost)      (localhost)
                      ↓
                 Mock Data (assets.json)
                      ↓
                 OpenAI API (direct)
                 Pinecone API

Issues:
- Critical suggestion mapping bug (different suggestions per asset)
- Global mutable state (variant ID counter)
- Cache invalidation broken
- Hardcoded metric thresholds
- Unused components from v4 migration
```

#### Target Architecture (Phase 1 End):
```
React Frontend → Express Backend
  (localhost)      (localhost)
                      ↓
                 Mock Data (cleaned)
                      ↓
                 OpenAI API (direct)
                 Pinecone API (unique vectors)

Improvements:
✅ Suggestion mapping fixed (same suggestions for all assets)
✅ UUID-based variant IDs (no global state)
✅ Cache invalidation working
✅ Centralized configuration (config.ts)
✅ Unused components removed
✅ Coding standards documented
```

**Key Changes:**
- Fix suggestion mapping bug (api.ts:296-356)
- Remove global state (variantIdCounter)
- Add cache invalidation logic
- Create centralized config.ts
- Optimize Pinecone (unique vectors only)
- Remove 7 unused components

**Success Criteria:**
- All 9 stories in Epic 1 complete
- Regression tests pass
- Zero critical bugs

---

### Phase 2: Google Ads Integration

**Flexible Execution:**
- **MVP Path**: Epic 2 (use in-memory cache) → Epic 5 later (optional upgrade)
- **Production Path**: Epic 5 (Redis first) → Epic 2 (use Redis from day 1)

#### Target Architecture (Phase 2 End):
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)        (HTTPS)
                      ↓
               ElastiCache Redis
               (24-hour TTL)
                      ↓
          Background Sync Worker
          (daily at 2am, incremental embedding)
                      ↓
               Pinecone (per-account namespaces)
                      ↓
               OpenAI API (embeddings)
```

**Key Components:**

1. **ElastiCache Redis** (Epic 5):
   - Cache raw assets (100k, ~20MB per account)
   - Cache aggregated assets (5k unique headlines, ~2MB per account)
   - 24-hour TTL (matches Google Ads daily refresh)
   - Graceful fallback to in-memory if unavailable

2. **Background Sync Worker** (Epic 5):
   - Runs daily at 2am (configurable cron)
   - Fetches 100k assets from Google Ads API via Dispatcher
   - Aggregates by unique headline (100k → 5k unique)
   - Incremental embedding (only new headlines)
   - Updates Pinecone with per-account namespaces
   - Updates Redis cache with 24-hour TTL

3. **Dispatcher Service** (Epic 2):
   - Handles all Google Ads API operations
   - Read operations: Fetch assets with filters/sorting/pagination
   - Write operations: Apply changes (assets, labels, experiments)
   - Batch job management for write operations

**Data Flow:**
```
1. Background Worker (daily 2am):
   Dispatcher → Google Ads API → 100k assets
   ↓
   Aggregate → 5k unique headlines
   ↓
   Check Pinecone → Embed only new headlines (4% change rate)
   ↓
   Update Pinecone namespace (customer_123456)
   ↓
   Update Redis cache (raw + aggregated, 24-hour TTL)

2. User Request (Balance Sheet):
   Frontend → Backend → Redis cache
   ↓
   Return raw assets (100k)
   ↓
   Frontend displays paginated table (50 rows)

3. User Request (Suggestions):
   Frontend → Backend → Pinecone query (namespace)
   ↓
   Filter/sort using Redis aggregated cache
   ↓
   Return top 5 suggestions
```

**Success Criteria:**
- Epic 5 complete (Redis + background sync)
- Epic 2 complete (Dispatcher integration)
- Real Google Ads data displayed
- Background sync handles 100k assets in <2 minutes
- Server starts in <1 second (non-blocking)

---

### Phase 3: AI Quality & Production Readiness

**Epic 3** - Optimize AI, add testing, migrate to OpenRouter

#### Target Architecture (Phase 3 End):
```
React Frontend (with tests) → Express Backend (with tests) → Dispatcher
  (localhost)                   (localhost)                     ↓
                                     ↓                    Google Ads API
                               OpenRouter Gateway
                                     ↓
                               OpenAI Models
                               - text-embedding-3-small
                               - gpt-4o-mini

Test Coverage:
- Frontend: Vitest + React Testing Library (>50% coverage)
- Backend: Jest + ts-jest (>50% coverage)
- Tests for critical paths: suggestions, variants, filters

AI Improvements:
✅ Consolidated through OpenRouter (unified gateway)
✅ Optimized prompts (30-50% shorter)
✅ Structured output (100% JSON success rate)
✅ Rate limiting (no API errors)
✅ Character limit pre-enforcement
```

**Key Changes:**

1. **Test Framework** (Story 3.5 - FIRST):
   - Vitest for frontend (React Testing Library)
   - Jest for backend (ts-jest)
   - >50% coverage target
   - Tests for Story 1.1 technical debt

2. **OpenRouter Migration** (Story 3.7 - SECOND):
   - Migrate from OpenAI direct to OpenRouter
   - Unified API gateway for all AI calls
   - Same models (gpt-4o-mini, text-embedding-3-small)
   - Centralized usage tracking

3. **AI Optimizations** (Stories 3.1-3.4):
   - Optimize prompts (30-50% cost reduction)
   - Character limit pre-enforcement
   - Structured JSON output
   - Rate limiting with Bottleneck

**Success Criteria:**
- All 7 stories in Epic 3 complete
- Test framework established (>50% coverage)
- All AI calls via OpenRouter
- Prompts reduced by 30-50%
- Cost reduced by 20-30%

---

### Phase 4: Lambda Deployment

**Epic 4** - Deploy as AWS Lambda functions for ASH Express integration

#### Target Architecture (Phase 4 End):
```
ASH API Gateway (Auth/Routing)
  ↓
ASH Express Server (Orchestrator - external team)
  ↓ HTTPS POST (JWT token forwarded)
Lambda Function URLs (Our service boundary):
  ├─ copy-refresh-fetch-assets        (GET /assets)
  ├─ copy-refresh-suggestions         (POST /suggestions)
  ├─ copy-refresh-variants            (POST /variants)
  ├─ copy-refresh-apply-changes       (POST /apply-changes)
  ├─ copy-refresh-labels              (POST /labels)
  └─ copy-refresh-experiments         (POST /experiments)
  ↓
External Services:
  ├─ Dispatcher API (Google Ads read/write)
  ├─ Pinecone (RAG vector search)
  ├─ OpenRouter (AI embeddings/completions)
  └─ ElastiCache Redis (caching)
```

**Lambda Architecture:**
- **6 Lambda functions** (one per endpoint, no internal routing)
- **Function URLs** for direct HTTPS access (no API Gateway)
- **IAM-based authentication** OR public with JWT validation
- **CloudWatch** logging and monitoring
- **Secrets Manager** for API keys

**Key Benefits:**
- Independent scaling per function
- Fault isolation (one Lambda failure doesn't affect others)
- Cost-effective (~$0.51/month for 30k requests)
- ASH Express calls directly via HTTP POST
- Simplifies deployment (no API Gateway complexity)

**Success Criteria:**
- All 5 stories in Epic 4 complete
- All 6 Lambda functions deployed
- ASH Express integration working
- Performance targets met (<2s fetch, <5s suggestions)
- Costs within budget (<$50/month)

---

## Data Flow

### Suggestion Generation Flow (End State after Phase 4)

```
1. User selects underperforming assets in Balance Sheet
   ↓
2. Frontend sends POST request to ASH Express
   ↓
3. ASH Express forwards to Lambda (copy-refresh-suggestions)
   ↓
4. Lambda validates JWT and extracts customer ID
   ↓
5. Lambda queries Pinecone namespace (customer_123456) for semantic matches
   ↓
6. Lambda filters/sorts using Redis aggregated cache
   ↓
7. Lambda returns top 5 suggestions with aggregated metrics
   ↓
8. Frontend displays suggestions in Replacement Action Panel
   ↓
9. User clicks "Apply All"
   ↓
10. Frontend sends POST to Lambda (copy-refresh-apply-changes)
    ↓
11. Lambda calls Dispatcher API to create batch job
    ↓
12. Dispatcher submits batch job to Google Ads API
    ↓
13. Lambda returns success response with job ID
    ↓
14. Frontend shows success message
```

### Background Sync Flow (Phase 2+)

```
Daily at 2am (configurable):
1. Background worker triggers
   ↓
2. Distributed lock (Redis) prevents concurrent syncs
   ↓
3. Worker fetches 100k assets from Dispatcher API (paginated)
   ↓
4. Worker aggregates by unique headline (100k → 5k)
   ↓
5. Worker checks existing vectors in Pinecone namespace
   ↓
6. Worker embeds ONLY new headlines (200 new vs 4,800 existing)
   ↓
7. Worker upserts vectors to Pinecone namespace
   ↓
8. Worker updates metadata for unchanged vectors
   ↓
9. Worker caches raw + aggregated assets in Redis (24-hour TTL)
   ↓
10. Worker logs sync completion
```

---

## Service Layer Pattern

The backend follows a **Service Layer Pattern** for clean separation of concerns:

### Layer Structure

```
┌─────────────────────────────────────┐
│  Express Routes (or Lambda Handler) │  ← HTTP interface
├─────────────────────────────────────┤
│  Service Layer                      │  ← Business logic
│  - suggestions.service.ts           │
│  - variants.service.ts              │
│  - dispatcher.service.ts            │
│  - rag.service.ts                   │
│  - cache.service.ts                 │
├─────────────────────────────────────┤
│  External APIs                      │  ← Integration layer
│  - OpenRouter (AI)                  │
│  - Pinecone (vectors)               │
│  - Dispatcher (Google Ads)          │
│  - Redis (caching)                  │
└─────────────────────────────────────┘
```

### Service Responsibilities

**suggestions.service.ts**:
- Aggregate assets by unique headline
- Filter by metric thresholds
- Sort by optimization metric
- Return top N suggestions

**variants.service.ts**:
- Generate AI-powered variants
- Apply variant strategies (marginal, emotional, benefit)
- Validate character limits
- Return 3 variants per asset

**dispatcher.service.ts**:
- Fetch assets from Google Ads API
- Submit batch write operations
- Manage labels and experiments
- Handle pagination and retries

**rag.service.ts**:
- Generate embeddings via OpenRouter
- Query Pinecone for semantic matches
- Filter and rank candidates
- Return top suggestions

**cache.service.ts**:
- Redis connection management
- Graceful fallback to in-memory
- TTL management (24 hours)
- Cache invalidation

---

## Integration Architecture

### ASH Express Integration (Phase 4)

```
┌──────────────────────────────────────┐
│  ASH Ecosystem                       │
│                                      │
│  ASH API Gateway                     │
│    ↓ (Auth + JWT)                    │
│  ASH Express Server                  │
│    ↓ (Orchestration)                 │
│  ASH ReactVT Frontend                │
│    (future integration)              │
└──────────────────────────────────────┘
         ↓ HTTPS POST
┌──────────────────────────────────────┐
│  Copy Refresh Service                │
│                                      │
│  Lambda Function URLs:               │
│  - fetch-assets                      │
│  - suggestions                       │
│  - variants                          │
│  - apply-changes                     │
│  - labels                            │
│  - experiments                       │
└──────────────────────────────────────┘
         ↓
┌──────────────────────────────────────┐
│  External Services                   │
│  - Dispatcher (Google Ads)           │
│  - Pinecone (RAG)                    │
│  - OpenRouter (AI)                   │
│  - ElastiCache Redis                 │
└──────────────────────────────────────┘
```

**Integration Flow**:
1. ASH Express receives user request
2. ASH Express calls Lambda Function URL via HTTPS POST
3. Lambda validates JWT token
4. Lambda executes business logic
5. Lambda calls external services (Dispatcher, Pinecone, etc.)
6. Lambda returns response to ASH Express
7. ASH Express returns response to user

---

## Deployment Architecture

### Local Development (Phase 1-3)
```
Developer Machine:
  ├─ Frontend (Vite dev server, port 5173)
  ├─ Backend (tsx, port 3001)
  └─ External Services (Pinecone, OpenRouter, Redis)
```

### Production (Phase 4)
```
AWS Lambda:
  ├─ 6 Lambda functions
  ├─ Function URLs (HTTPS)
  ├─ CloudWatch Logs
  └─ Secrets Manager

External Services:
  ├─ ElastiCache Redis (cache.t4g.micro)
  ├─ Pinecone (serverless)
  ├─ OpenRouter (API)
  └─ Dispatcher (API)
```

**Cost Estimates (Production)**:
- Lambda: ~$0.51/month (30k requests)
- ElastiCache Redis: ~$11/month (cache.t4g.micro)
- Pinecone: Free tier or ~$10/month
- OpenRouter: ~$0.30/month (incremental embedding)
- **Total**: ~$22/month

---

## Related Documentation

### Architecture Decision Records (ADRs)
- [ADR-001: Improvement-Focused Refactor](./architecture/adr-001-improvement-refactor.md)
- [ADR-003: Lambda Service Boundary](./architecture/adr-003-lambda-service-boundary.md)

### Detailed Architecture Docs
- [RAG Embedding Strategy](./architecture/rag-embedding-strategy.md)
- [Integration Summary Plan](./architecture/integration-summary-plan.md)
- [Coding Standards](./architecture/coding-standards.md)
- [Testing Strategy](./architecture/testing-strategy.md)
- [Feature Flags](./architecture/feature-flags.md)
- [Source Tree](./architecture/source-tree.md)

### Google Ads API Integration
- [Google Ads API Operations Requirements](./architecture/google-ads-api-operations-requirements.md)
- [GA API Endpoints Needed (copy refresh MVP)](./architecture/GA%20API%20Endpoints%20Needed%20(copy%20refresh%20MVP).md)

### Epic Documentation (All 10 Epics)

**Phase 1-4 (Original v6.0 Refactor):**
- [Epic 1: Code Quality & Bug Fixes](./prd/epic-1-code-quality.md) - Partially complete
- [Epic 2: Google Ads Integration](./prd/epic-2-google-ads-integration.md) - Not started
- [Epic 3: AWS Secrets Migration](./prd/epic-3-aws-secrets-migration.md) - ✅ Complete
- [Epic 4: Lambda Deployment](./prd/epic-4-lambda-deployment.md) - Not started
- [Epic 5: Redis Caching Infrastructure](./prd/epic-5-redis-caching-infrastructure.md) - Partially complete

**Quality & AI Optimization (v7.0 additions):**
- [Epic 6: AI Optimization - Replace Losers](./prd/epic-6-ai-optimization-replace-losers.md) - Not started
- [Epic 7: Suggestion Quality & Trust](./prd/epic-7-suggestion-quality-trust.md) - Not started

**UX Enhancements (v7.0 additions):**
- [Epic 8: Date Range Picker](./prd/epic-8-date-range-picker.md) - ✅ Complete
- [Epic 9: Raw CSV Export](./prd/epic-9-raw-csv-export.md) - In progress
- [Epic 10: Google Ads Editor Export](./prd/epic-10-google-ads-editor-export.md) - Not started

### Main PRD
- [Product Requirements Document (v7.0)](./prd.md)

---

**Document Owner**: Winston (Architect Agent)
**Last Updated**: 2025-11-11
**Status**: Active Development (Multiple phases concurrent)
