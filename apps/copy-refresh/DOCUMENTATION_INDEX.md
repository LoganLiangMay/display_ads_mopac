# Copy Refresher - Documentation Index

**Generated:** November 11, 2025
**Project:** Copy Refresher - AI-Powered Headline Optimization for Google Ads
**Branch:** 8.1 (Enhanced Date Range Picker)

---

## Generated Documentation (4 Files)

This exploration generated **4 comprehensive reference documents** to help understand the Copy Refresher system:

### 1. EXPLORATION_SUMMARY.md (8 KB) - START HERE
**Purpose:** Executive summary and quick reference
**Contains:**
- Project overview
- Architecture style (React + Express + Microservices)
- Core workflows (4 main flows)
- Data models summary
- System inputs/outputs overview
- Integration points (Google Ads, OpenAI, Pinecone, Redis)
- Technical highlights (RAG pipeline, caching, anti-cherry-picking)
- Service responsibilities table
- Configuration overview
- Code organization guide
- Deployment readiness assessment

**When to use:** First-time understanding of the project, executive briefing, system overview.

---

### 2. SYSTEM_ARCHITECTURE.md (23 KB) - DEEP DIVE
**Purpose:** Complete technical architecture documentation
**Contains:**
- Detailed system overview
- Frontend architecture (React/TypeScript)
- Backend layer breakdown:
  - All 10+ API endpoints with request/response examples
  - All 15 core services with responsibilities
  - Data files (mock data schema)
  - Workers and utilities
- Data flows (6 detailed diagrams):
  1. Asset loading & caching
  2. Asset retrieval with filtering
  3. Suggestion generation (RAG pipeline)
  4. RAG pipeline detailed (6 steps)
  5. Variant generation workflow
  6. Embedding sync worker (background job)
- Input/output specifications
- Integration points (detailed for each)
- Key workflows (3 user journeys)
- Performance characteristics (table)
- System components summary
- Configuration reference
- Deployment notes

**When to use:** Building new features, fixing bugs, understanding data flows, integrating with system.

---

### 3. INPUTS_OUTPUTS_SUMMARY.md (19 KB) - API REFERENCE
**Purpose:** Quick reference for system inputs/outputs and data flows
**Contains:**
- ASCII system architecture diagram (showing all layers)
- External inputs table (user, API, data files)
- System outputs (API responses with JSON examples):
  - GET /api/assets
  - POST /api/suggestions
  - POST /api/generate-variants
  - GET /api/ads/:adId
  - GET /api/health
  - POST /api/sync/embeddings
  - GET /api/sync/status
- Frontend state structure (AppContext)
- 4 ASCII flow diagrams showing:
  1. Asset retrieval & filtering flow
  2. Suggestion generation (RAG pipeline)
  3. Variant generation
  4. Embedding sync worker
- Integration matrix (6 external systems)
- Error handling & fallbacks
- Configuration parameters

**When to use:** API development, frontend integration, understanding request/response formats, flow diagrams.

---

### 4. FILE_STRUCTURE.md (9 KB) - NAVIGATION GUIDE
**Purpose:** Codebase structure and file organization guide
**Contains:**
- Project root files listing
- Backend structure (complete directory tree):
  - Routes (10+ endpoints)
  - Services (15 core services listed)
  - Utilities (10+ utility files)
  - Workers (background jobs)
  - Data (mock data files)
  - Scripts (development/testing)
- Frontend structure (complete directory tree):
  - Components (organized by feature)
  - State management
  - API client
  - Types and utilities
- Shared types structure
- Key files by function (data flow, integration, configuration)
- Dependency structure
- Git status and recent work
- File size and complexity
- Navigation guide ("If you want to understand X, look at Y")

**When to use:** Navigating the codebase, finding files, understanding project organization.

---

## How These Documents Complement Each Other

```
EXPLORATION_SUMMARY.md (Quick Overview)
         ↓
    Read this first
         ↓
         ├─→ Want architecture details?
         │   ↓
         │   SYSTEM_ARCHITECTURE.md (Deep Dive)
         │   - Complete service documentation
         │   - All API endpoints
         │   - Detailed data flows
         │
         ├─→ Want API reference?
         │   ↓
         │   INPUTS_OUTPUTS_SUMMARY.md (API Reference)
         │   - Request/response examples
         │   - Flow diagrams
         │   - Integration matrix
         │
         └─→ Want to navigate code?
             ↓
             FILE_STRUCTURE.md (Navigation Guide)
             - Directory tree
             - File locations
             - "Where is X?" answers
```

---

## Key Sections in Each Document

### Finding Information Quickly

**"What is Copy Refresher?"**
- EXPLORATION_SUMMARY.md → Executive Summary

**"How does suggestion generation work?"**
- EXPLORATION_SUMMARY.md → Core Workflows (Suggestion Generation)
- SYSTEM_ARCHITECTURE.md → Section 3.3 (Suggestion Generation Flow)
- INPUTS_OUTPUTS_SUMMARY.md → Flow 2 (Suggestion Generation Diagram)

**"What are the API endpoints?"**
- SYSTEM_ARCHITECTURE.md → Section 2.2.1 (API Endpoints)
- INPUTS_OUTPUTS_SUMMARY.md → Section 2.A (API Response Outputs)

**"How does caching work?"**
- SYSTEM_ARCHITECTURE.md → Cache Service section
- INPUTS_OUTPUTS_SUMMARY.md → Redis integration

**"Where is the RAG pipeline code?"**
- SYSTEM_ARCHITECTURE.md → RAG Service section
- INPUTS_OUTPUTS_SUMMARY.md → Flow 2 (RAG pipeline diagram)
- FILE_STRUCTURE.md → backend/src/services/rag.service.ts

**"How do I integrate with Google Ads?"**
- SYSTEM_ARCHITECTURE.md → Section 5.1
- FILE_STRUCTURE.md → dispatcher.service.ts location

**"What are the data models?"**
- EXPLORATION_SUMMARY.md → Data Models
- SYSTEM_ARCHITECTURE.md → Data Models (Asset vs AggregatedAsset)
- FILE_STRUCTURE.md → types/models.ts

**"How does the date range feature work?"**
- EXPLORATION_SUMMARY.md → Technical Highlights (Date Range Support)
- SYSTEM_ARCHITECTURE.md → Backend date range support
- FILE_STRUCTURE.md → DateRangePicker.tsx location

**"What external systems are integrated?"**
- EXPLORATION_SUMMARY.md → Integration Points
- SYSTEM_ARCHITECTURE.md → Section 5 (Key Integration Points)
- INPUTS_OUTPUTS_SUMMARY.md → Section 4 (Integration Matrix)

---

## Using These Docs for Different Roles

### Product Manager
1. Start: EXPLORATION_SUMMARY.md
2. Understand workflows: SYSTEM_ARCHITECTURE.md (Section 6)
3. Check features: EXPLORATION_SUMMARY.md (Technical Highlights)

### Backend Engineer
1. Start: SYSTEM_ARCHITECTURE.md (Section 2.2)
2. API details: INPUTS_OUTPUTS_SUMMARY.md (Section 2)
3. Code location: FILE_STRUCTURE.md

### Frontend Engineer
1. Start: EXPLORATION_SUMMARY.md
2. API integration: INPUTS_OUTPUTS_SUMMARY.md (Section 4)
3. Component locations: FILE_STRUCTURE.md (Frontend Structure)

### DevOps/Infrastructure
1. Start: SYSTEM_ARCHITECTURE.md (Section 10 - Deployment)
2. Configuration: SYSTEM_ARCHITECTURE.md (Section 9 - Config Params)
3. External services: SYSTEM_ARCHITECTURE.md (Section 5)

### New Team Member
1. Start: EXPLORATION_SUMMARY.md (whole document)
2. Understand structure: FILE_STRUCTURE.md
3. Deep dive: Pick areas from SYSTEM_ARCHITECTURE.md

---

## Document Statistics

| Document | Size | Sections | Key Content |
|----------|------|----------|------------|
| EXPLORATION_SUMMARY.md | 8 KB | 11 | Overview, findings, highlights |
| SYSTEM_ARCHITECTURE.md | 23 KB | 10 | Complete architecture, services, flows |
| INPUTS_OUTPUTS_SUMMARY.md | 19 KB | 6 | API specs, diagrams, examples |
| FILE_STRUCTURE.md | 9 KB | 12 | Directory tree, file locations |
| **TOTAL** | **59 KB** | **39** | **Complete system documentation** |

---

## What's NOT Documented (Future Work)

- Unit tests (no test files created - "YOLO mode")
- Integration tests
- Performance benchmarks
- Security audit
- Deployment procedures
- User manual
- Troubleshooting guide
- API authentication details

---

## Quick Links

**In This Repository:**
```
/copycleanup/
├── EXPLORATION_SUMMARY.md ← START HERE (8 KB)
├── SYSTEM_ARCHITECTURE.md ← Details (23 KB)
├── INPUTS_OUTPUTS_SUMMARY.md ← API specs (19 KB)
├── FILE_STRUCTURE.md ← Navigation (9 KB)
└── DOCUMENTATION_INDEX.md ← This file
```

**Source Code:**
```
backend/src/
  ├── routes/api.ts (1275 lines - all endpoints)
  ├── services/ (15 core services)
  └── config.ts (configuration)

frontend/src/
  ├── components/ (React components)
  ├── contexts/AppContext.tsx (state)
  └── api/client.ts (API client)

types/
  └── models.ts (shared types)
```

---

## Document Maintenance

These documents were generated on **November 11, 2025** for branch **8.1**.

To keep them current:
1. Update after each major feature (Epic completion)
2. Update API endpoint changes in SYSTEM_ARCHITECTURE.md
3. Update service additions/changes in FILE_STRUCTURE.md
4. Regenerate if architecture significantly changes

---

## Summary

You now have **4 comprehensive documents** totaling **59 KB** of documentation covering:
- System architecture (top-down)
- API specifications (request/response)
- Data flows (with ASCII diagrams)
- File organization (with directory tree)
- Service responsibilities (matrix)
- Integration points (with endpoints)
- Configuration (all parameters)
- Deployment guidance

This documentation should answer ~95% of questions about how the Copy Refresher system works and how to navigate the codebase.

