# Intro Project Analysis and Context

## Analysis Source

- **Source**: IDE-based analysis + Archived PRD v4 (docs/archive/2025-11-05/)
- **Project**: Marin Software - Ad Copy Optimization Tool
- **Tech Stack**: React 19 + Express + OpenAI + TypeScript

---

## Current Project State

The existing system (archived as v4) implements a **4-path replacement workflow** for underperforming Google Ads headlines:

**Current Architecture:**
1. Users configure thresholds for "low performers"
2. System categorizes headlines using AI
3. Users view categorized results in tabs
4. Users select replacement path:
   - **Path A**: Accept AI suggestion
   - **Path B**: Create A/B test
   - **Path C**: Generate 5 variants
   - **Path D**: Brainstorm via conversational AI

**Tech Stack:**
- Frontend: React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Express, OpenAI SDK, TypeScript
- State: React Context API
- Features: SSE streaming for Path D

**Implementation Status:**
- ✅ PRD complete (6 epics, 19 stories)
- ✅ Architecture documented
- 🔄 Partial implementation (frontend/backend scaffolded)

---

## Available Documentation Analysis

**From Archived v4:**
- ✅ Tech Stack Documentation (package.json, README)
- ✅ Source Tree/Architecture (docs/archive/2025-11-05/architecture/)
- ✅ Coding Standards (docs/archive/2025-11-05/architecture/coding-standards.md)
- ✅ API Documentation (4 endpoints documented)
- ✅ External API Documentation (OpenAI integration)
- ⚠️ UX/UI Guidelines (partial - wireframes in progress)
- ✅ Technical Debt Documentation (validation report)

**Note**: Comprehensive documentation exists in archive. This PRD will reference archived docs for context but define NEW system requirements.

---

## Enhancement Scope Definition

### Enhancement Type
- ✅ **Major Feature Modification**
- ✅ **UI/UX Overhaul**

### Enhancement Description

**What's Changing:**
Remove the entire AI categorization flow (Epics 3.5, 3.6) and 4-path replacement system. Replace with a **unified balance sheet approach** where all RSA headlines are aggregated into one filterable view, allowing users to:
1. Replace underperforming assets with top performers from other ad groups
2. Generate LLM-enhanced variants of high performers

**What's Being Removed:**
- Categorization step (AI-powered category assignment)
- Tabbed report component (Category A/B/C views)
- 4-path replacement system (A/B/C/D)
- Multi-step wizard flow

**What's Being Added:**
- Unified asset "balance sheet" view (all headlines)
- Advanced filtering system (working, bug-fixed)
- Smart suggestion engine (recommend contextually relevant top performers)
- LLM variant generation for high performers
- Simplified approval: Apply or A/B Test

**MVP Simplification:**
- **Headlines ONLY** (no descriptions for demo)
- Asset Type column remains but all values will be "Headline"
- Descriptions support deferred to post-MVP (see `docs/future-additions.md`)

### Impact Assessment
- ✅ **Major Impact** (architectural changes required)

**Rationale:**
- Removes 2 full epics worth of categorization logic
- Changes core UX flow from wizard → balance sheet
- Shifts AI usage from categorization → suggestion/generation
- Requires new filtering/aggregation backend logic
- Simplifies user decision-making (2 actions vs 4 paths)

---

## Goals and Background Context

### Goals
- Simplify UX by removing multi-step categorization wizard
- Provide single unified view of all RSA headlines for better decision-making
- Enable smart "replace with top performer" suggestions based on relevance and performance
- Support LLM variant generation for high-performing assets
- Reduce cognitive load: 2 actions (Replace Losers, Generate Variants) vs 4 paths (A/B/C/D)
- Maintain Apply/A/B Test approval options
- Fix existing bugs in filtering system
- Clean up codebase by removing unused categorization logic

### Background Context

The original design (v4) assumed users needed AI to **categorize** headlines before making decisions. User feedback/analysis revealed:

**Problem with Original Approach:**
- Categorization added friction and didn't match mental model
- Users want to see **all assets** in one place
- Users want to **filter dynamically** rather than pre-categorize
- 4 replacement paths created decision paralysis

**New Approach:**
- **Balance sheet model**: All assets visible, sortable, filterable
- **Action-oriented**: Replace bad → Use good / Generate variants for good
- **Smarter suggestions**: System recommends contextually relevant top performers from other ad groups
- **Simpler approval**: Apply now or A/B test
- **Bug fixes**: Address existing filtering issues

This enhancement maintains the core value (AI-powered optimization) while dramatically simplifying the user experience.

---

## Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial brownfield PRD | 2025-11-05 | v5.0 | Major UX pivot: Remove categorization, add balance sheet model | BMad Master |

---
