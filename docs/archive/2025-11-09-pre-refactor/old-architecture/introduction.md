# Introduction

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

## Starter Template or Existing Project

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

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-01-06 | v5.0 | Initial fullstack architecture for brownfield enhancement: Balance sheet model, remove categorization, add replace/variant features | Winston (Architect) |

---
