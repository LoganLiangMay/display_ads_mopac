# Marin Software - Ad Copy Optimization Tool Brownfield Enhancement Architecture

**Version:** v1.0
**Date:** 2025-11-09
**Status:** Active - Phase 1 in progress
**Author:** Winston (Architect Agent)

---

## Introduction

This document outlines the architectural approach for **Marin Software's Ad Copy Optimization Tool** refactor across 4 sequential phases. Its primary goal is to serve as the guiding architectural blueprint for the improvement-focused refactor (see ADR-001) with **direct Google Ads API integration by Wednesday**, followed by Dispatcher migration in Epic Refactor-4.

**Relationship to Existing Architecture:**
This document supplements the existing v5.1 architecture by defining integration patterns and stable service contracts for the 4-phase refactor. The architecture evolves progressively: Mock Data → Direct Google Ads API (Wednesday) → Dispatcher (Epic 4) → Frontend Integration.

### Existing Project Analysis

**Current Project State:**
- **Primary Purpose:** AI-powered ad copy optimization tool for Google Ads RSA headlines with RAG-enhanced suggestions
- **Current Tech Stack:** React 19 + Express + OpenAI + Pinecone + TypeScript
- **Architecture Style:** Service Layer Pattern with REST API, Context API state management
- **Deployment Method:** Local development environment (Vite + tsx)
- **Data Sources:** Mock data (transitioning to Google Ads API direct, then Dispatcher)
- **External APIs:** OpenAI (variants), Pinecone (RAG pipeline), Google Ads (asset data)

**Refactor Epic Structure:**

```
Epic Refactor-1: Code Quality & Bug Fixes (Phase 1)
    ↓
Epic Refactor-2: Google Ads API Integration (Direct) ← WEDNESDAY MVP (Phase 2)
    ↓
Epic Refactor-3: AI Quality Improvements (Phase 3)
    ↓
Epic Refactor-4: Testing + Dispatcher Migration + Frontend Integration (Phase 4)
```

**Architecture Diagrams:** See `docs/architecture/*.png` for visual representations of each phase.

**For complete details, see sections below.**

---

*Document complete. All sections and diagrams created in `docs/architecture/`.*
