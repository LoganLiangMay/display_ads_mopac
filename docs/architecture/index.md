# Copy Refresh - Architecture Documentation

**Version:** v5.1 (Refactor)
**Date:** 2025-11-09
**Status:** Streamlined - Essential docs only

---

## 🎯 Philosophy

This architecture documentation follows a **minimal, living document** approach. We maintain only essential, timeless references and create new docs as architectural decisions arise. Detailed implementation docs live in the code itself.

**See:** Pre-refactor architecture archived at `docs/archive/2025-11-09-pre-refactor/old-architecture/`

---

## 📚 Core Architecture Documents

### **1. Technology Stack**
**[Tech Stack](./tech-stack.md)**

The definitive technology selection for the entire project. All development must use these exact versions.

**Contents:**
- Complete technology table (frontend, backend, tools)
- Version requirements
- Rationale for each choice

**When to reference:** Technology selection, dependency updates, onboarding

---

### **2. Coding Standards**
**[Coding Standards](./coding-standards.md)**

Code style, patterns, and critical rules for the codebase.

**Contents:**
- Critical rules (type sharing, error handling, state management)
- Naming conventions (components, services, hooks, types)

**When to reference:** Code reviews, new feature development, refactoring

---

### **3. Source Tree**
**[Source Tree & File Organization](./source-tree.md)**

Project file structure and organization patterns.

**Contents:**
- Directory structure (frontend/backend/types)
- File naming conventions
- Integration guidelines

**When to reference:** Creating new files, understanding project layout

---

### **4. Testing Strategy**
**[Testing Strategy](./testing-strategy.md)**

Test approach and strategy for the project.

**Contents:**
- Testing philosophy (currently "YOLO mode" for MVP)
- Future testing plans (Vitest, Jest, Playwright)

**When to reference:** Planning test implementation, understanding quality approach

---

## 📋 Architecture Decision Records (ADRs)

ADRs document significant architectural decisions with context, consequences, and rationale.

### **ADR-001: Improvement-Focused Refactor**
**[ADR-001](./adr-001-improvement-refactor.md)**

Documents the decision to execute an improvement-focused refactor rather than continuing with new feature development.

**Key Decisions:**
- 4-phase refactor approach (Code Quality → API Integration → AI Quality → Docs)
- Fix critical bugs and tech debt before adding features
- Integrate with Google Ads API via Dispatcher
- Optimize AI prompts for cost/performance

**When to reference:** Understanding refactor scope, planning Phase 1-4 work

---

## 🔮 Future Architecture Docs

These docs will be created in **Phase 4 (Documentation Updates)** after code changes are complete:

### **Prompt Engineering Strategy** (Not Yet Created)
**File:** `prompt-engineering-strategy.md`

Will document:
- AI prompt design patterns
- Temperature and token tuning strategies
- Structured output approaches
- Cost optimization techniques

### **Recommendation Algorithm** (Not Yet Created)
**File:** `recommendation-algorithm.md`

Will document:
- Replacement suggestion ranking logic
- Threshold selection rationale
- Aggregation strategies
- Semantic scoring approach

---

## 🗂️ Archived Documentation

### **v5 Pre-Refactor Architecture (18 docs archived)**
**Location:** `docs/archive/2025-11-09-pre-refactor/old-architecture/`

**What was archived:**
- backend-architecture.md, frontend-architecture.md, high-level-architecture.md
- api-design-and-integration.md, api-specification.md
- data-models.md, components.md, development-workflow.md
- 10+ additional architecture docs

**Why archived:**
- Pre-refactor state (describes v5 before improvements)
- Redundancy (multiple docs covering same topics)
- Documentation drift prevention

**See:** `docs/archive/2025-11-09-pre-refactor/old-architecture/README.md` for details

---

## 🏗️ Architecture Patterns (High-Level)

**Current Architecture (v5):**
```
React Frontend → Express Backend → Mock Data (JSON)
                      ↓
                 OpenAI API (variants/suggestions)
                 Pinecone (RAG pipeline)
```

**Target Architecture (Post Phase 2):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
                      ↓
                 OpenAI API (variants/suggestions)
                 Pinecone (RAG pipeline)
```

**Key Patterns:**
- **Service Layer Pattern** - Routes delegate to services, services handle business logic
- **Type Sharing** - Shared TypeScript types in `types/models.ts`
- **Feature-Based Components** - Components organized by feature (balance-sheet, replacement, variants)
- **Context API State Management** - React Context for global state
- **REST API** - Traditional REST with JSON responses

**For detailed architecture:**
- Code is the source of truth (see `backend/src/` and `frontend/src/`)
- Refer to archived docs for historical context

---

## 📖 Quick Reference

**For New Developers:**
1. Start with [Tech Stack](./tech-stack.md) to understand technology choices
2. Review [Coding Standards](./coding-standards.md) before writing code
3. Check [Source Tree](./source-tree.md) to understand file organization
4. Read [ADR-001](./adr-001-improvement-refactor.md) for refactor context

**For Architects:**
1. Review [ADR-001](./adr-001-improvement-refactor.md) for current architectural direction
2. Use ADR template for new architectural decisions
3. Refer to archived docs for v5 pre-refactor implementation details

**For Product Managers:**
1. See [ADR-001](./adr-001-improvement-refactor.md) for refactor scope and phases
2. Refer to `docs/prd/refactor-epic-overview.md` for execution plan

---

## 🚀 Creating New Architecture Docs

**When to create a new doc:**
- New architectural pattern adopted
- Significant technology change
- Complex domain-specific algorithm (like recommendation engine)
- Cross-cutting concern (security, performance)

**When to create an ADR:**
- Major architectural decision
- Technology change with trade-offs
- Pattern change affecting multiple areas
- Decision with long-term implications

**ADR Template:**
```
# ADR-XXX: Decision Title

Status: [Proposed | Accepted | Deprecated | Superseded]
Date: YYYY-MM-DD

## Context
(What is the issue/problem we're addressing?)

## Decision
(What are we doing?)

## Consequences
(What becomes easier/harder as a result?)

## Alternatives Considered
(What other options did we evaluate?)
```

---

**Last Updated:** 2025-11-09 by Winston (Architect)
**Next Review:** After Phase 4 (Documentation Updates)
