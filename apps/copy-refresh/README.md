# Marin Software - Ad Copy Optimization Tool

**Project:** AI-powered headline optimization for Google Ads Account Managers
**Status:** ✅ Planning Complete - Ready for Design & Engineering
**Launch Date:** 2025-11-12 (MVP)

---

## 📋 Quick Navigation

### 🎯 Start Here

- **[HANDOFF_STATUS.md](./HANDOFF_STATUS.md)** — Project status & what's complete

### 📚 Core Planning Documents

- **[docs/prd.md](./docs/prd.md)** — Main PRD (with navigation table)
- **[docs/prd/index.md](./docs/prd/index.md)** — Full TOC with links to all sections

### 👥 Team Handoffs

- **[UX_HANDOFF.md](./UX_HANDOFF.md)** — For UX Designer (wireframes, UX spec, design checklist)
- **[ARCHITECTURE_SUMMARY.md](./ARCHITECTURE_SUMMARY.md)** — For Engineers (complete architecture, validated specs)

### 📖 Quick Reference

- **[PRD_SUMMARY.md](./PRD_SUMMARY.md)** — One-page summary of key facts & metrics
- **[docs/architecture.md](./docs/architecture.md)** — Complete technical architecture (38 KB)

---

## 🚀 Project Overview

### The Problem

Google Ads' native asset report doesn't show:

- **Impression opportunities** — How many times an asset _could_ have served
- **Efficiency metrics** — What % of time an asset actually served vs. available slots

Result: Account Managers can't identify underperforming headlines.

### The Solution

AI-powered tool that:

1. **Identifies** underperforming headlines automatically
2. **Suggests** replacements via 4 different paths:
   - **Path A:** Accept AI suggestion
   - **Path B:** Create A/B test variant
   - **Path C:** Generate 5 alternative options
   - **Path D:** Brainstorm from scratch via conversational AI

---

## 📊 Key Metrics

| Item                              | Value                                               |
| --------------------------------- | --------------------------------------------------- |
| **4-Step UI Flow**                | Select losers → Choose path → Confirm               |
| **4 Replacement Paths**           | A: Apply, B: Test, C: Variants, D: Brainstorm       |
| **Mock Headlines**                | ~1000 with realistic efficiency metrics             |
| **6 Parallel Epics**              | Mock data, Backend, Frontend, Flow, LLM, Brainstorm |
| **19 User Stories**               | Full acceptance criteria per story                  |
| **11 Functional Requirements**    | FR1-FR11                                            |
| **9 Non-Functional Requirements** | NFR1-NFR9                                           |
| **Sprint Duration**               | 12-20 hours                                         |
| **YOLO Mode**                     | No tests, manual only, rapid execution              |

---

## 📁 Document Structure

```
/
├── README.md (this file)
├── HANDOFF_STATUS.md (project status)
├── PRD_SUMMARY.md (quick reference)
├── ARCHITECTURE_SUMMARY.md (engineering handoff)
├── UX_HANDOFF.md (for UX Designer)
│
└── docs/
    ├── prd.md (Main PRD entry point)
    ├── architecture.md (Complete technical architecture - 38 KB)
    │
    ├── prd/ (9 sharded PRD documents)
    │   ├── index.md (Navigation by role)
    │   ├── goals-and-background-context.md
    │   ├── requirements.md (FR/NFR)
    │   ├── user-interface-design-goals.md
    │   ├── technical-assumptions.md
    │   ├── epic-list.md
    │   ├── epic-details.md (All 19 user stories)
    │   └── next-steps.md
    │
    └── architecture/ (4 supporting architecture docs)
        ├── component-hierarchy.md (React components & props)
        ├── streaming-implementation.md (SSE guide)
        ├── state-management.md (Context API patterns)
        └── validation-report.md (Validated against official docs)
```

---

## 🎬 How to Use This Project

### For Product Manager

1. Read: `HANDOFF_STATUS.md`
2. Reference: `docs/prd.md` → `docs/prd/epic-list.md` & `epic-details.md`
3. Track: Story status in `epic-details.md`

### For UX Designer

1. Read: `UX_HANDOFF.md` (complete instructions)
2. Reference: `docs/prd/user-interface-design-goals.md`
3. Read: `docs/prd/epic-details.md` (Epic 3 & 4 for UI requirements)
4. Deliver: Wireframes, UX spec, design checklist

### For Engineering Team

1. Read: `ARCHITECTURE_SUMMARY.md` (complete architecture overview)
2. Reference: `docs/architecture.md` (main technical doc)
3. Detailed specs: `docs/architecture/` (component hierarchy, streaming, state management)
4. Start: Backend (Epic 1, 2) + Frontend (Epic 3, 4) in parallel

### For Frontend Engineers

1. Read: `docs/architecture/component-hierarchy.md` (React components & props)
2. Read: `docs/architecture/state-management.md` (Context API patterns)
3. Reference: `docs/prd/epic-details.md` (Epic 3 & 4 stories)
4. Build: React 18 + TypeScript + Vite + shadcn/ui components

### For Backend Engineers

1. Read: `docs/architecture.md` (Section 6: API Specifications)
2. Read: `docs/architecture/streaming-implementation.md` (SSE guide)
3. Reference: `docs/prd/epic-details.md` (Epic 2, 5, 6 stories)
4. Build: Express + OpenAI SDK v4 + SSE streaming

### For Data Engineers

1. Read: `docs/prd/epic-details.md` (Epic 1 stories)
2. Reference: Architecture doc (mock data schema)
3. Generate: ~1000 mock headlines with realistic metrics

---

## ✅ What's Complete

**Product Planning:**

- [x] Project brief finalized
- [x] BMAD-compliant PRD created
- [x] PRD sharded into 9 focused documents
- [x] 6 epics defined with 19 user stories
- [x] 11 Functional Requirements (FR1-FR11)
- [x] 9 Non-Functional Requirements (NFR1-NFR9)

**Technical Architecture:**

- [x] Complete system architecture (React 18 + Express + OpenAI)
- [x] 4 API endpoints fully specified
- [x] Component hierarchy with props & TypeScript types
- [x] React Context API state management patterns
- [x] SSE streaming implementation guide
- [x] Architecture validated against official docs (React v18.3.1, OpenAI v4.104.0, Express)
- [x] Mock data schema (1000 headlines)

**Team Handoffs:**

- [x] UX handoff document created
- [x] Architecture summary for engineers
- [x] Quick reference guides prepared

---

## 🎯 Next Steps

### Phase 1: Design (✅ Complete)

- ✅ **UX handoff** → Ready for wireframes & UX spec (using `UX_HANDOFF.md`)
- ✅ **Architecture** → Complete technical design (see `ARCHITECTURE_SUMMARY.md`)

### Phase 2: Engineering (2025-11-05 - READY TO START)

- **Backend team** → Epics 1, 2, 5 (Mock data + API + OpenAI)
- **Frontend team** → Epics 3, 4 (Components + Flow)
- **Full-stack** → Epic 6 (Brainstorm streaming feature)
- **Input:** `ARCHITECTURE_SUMMARY.md` + `docs/architecture.md` + Epic stories
- **Timeline:** 15-21 hours to launch

### Phase 3: Demo (2025-11-05 evening)

- Live demo of all 4 replacement paths
- Test all UI flows
- Show Path D (brainstorm) conversational capability

---

## 🎨 The 4 UI Screens

1. **Step 2: Low-Performers Table**

   - Multi-select checkboxes
   - Show: Asset Text | Impressions | Opportunities | Efficiency %
   - "Next" button

2. **Step 3: Replacement Panel**

   - Left: Selected losers (read-only)
   - Right: Original | Suggested Replacement
   - 4 action buttons: Apply | Create Tests | Generate Variants | Brainstorm

3. **Step 3b: Brainstorm Chat (Path D)**

   - Conversation history
   - User input + Send
   - Suggestions list
   - Done/Exit button

4. **Step 4: Confirmation Modal**
   - Success message
   - Continue button

---

## 💡 Key Decisions

| Decision                 | Rationale                                                         |
| ------------------------ | ----------------------------------------------------------------- |
| **4 Replacement Paths**  | Flexibility: quick apply, testing, variants, or custom brainstorm |
| **~1000 Mock Headlines** | Sufficient for demo; shows diversity of low performers            |
| **Path D Streaming**     | Live conversation feel makes demo impressive                      |
| **YOLO Mode**            | 12-20 hour sprint; no time for comprehensive testing              |
| **Desktop-First**        | Mobile support deferred post-launch                               |
| **React Context**        | Simple state management, no Redux overhead                        |
| **OpenAI Direct Calls**  | Minimal overhead, no SDK wrapper needed                           |
| **Manual Testing**       | Clear checklist for verification                                  |

---

## 📞 Team Contacts

| Role                | Owner   | Phase                    |
| ------------------- | ------- | ------------------------ |
| **Product Manager** | John    | ✅ PRD Complete          |
| **UX Designer**     | TBD     | 🔄 Wireframes Needed     |
| **Architect**       | Winston | ✅ Architecture Complete |
| **Frontend Lead**   | TBD     | ⏳ Engineering Phase     |
| **Backend Lead**    | TBD     | ⏳ Engineering Phase     |
| **Data Engineer**   | TBD     | ⏳ Engineering Phase     |
| **LLM Engineer**    | TBD     | ⏳ Engineering Phase     |

---

## 🚀 Success Criteria for Launch Day

✅ All 4 replacement paths (A/B/C/D) functional
✅ Multi-step UI flows without errors
✅ Path D (brainstorm) responsive with streaming
✅ ~1000 mock headlines loaded
✅ All API endpoints working
✅ Manual test checklist passed
✅ Demo runs end-to-end without critical errors

---

## 📖 Additional Reading

- **For detailed PRD:** Start with `docs/prd.md` → `docs/prd/index.md`
- **For UX focus:** Read `docs/prd/user-interface-design-goals.md`
- **For architecture:** Read `docs/architecture.md` (complete technical blueprint)
- **For implementation:** See `docs/architecture/` (streaming, components, state)
- **For validation:** See `docs/architecture/validation-report.md`
- **For quick summary:** See `PRD_SUMMARY.md` + `ARCHITECTURE_SUMMARY.md`

---

## 🎯 Launch Information

**Date:** 2025-11-05
**Time:** 12-20 hour sprint from team start
**Mode:** YOLO (rapid execution, manual testing, no persistence)
**Deliverable:** Live demo of AI-powered headline optimization tool

---

**Status:** ✅ **PRD & Architecture Complete - Ready for Engineering**

---

**What's Ready:**

- ✅ Complete PRD (6 epics, 19 stories)
- ✅ Full technical architecture (validated against official docs)
- ✅ API specifications (4 endpoints)
- ✅ Component hierarchy (React 18 + TypeScript)
- ✅ State management patterns (Context API)
- ✅ Streaming implementation (SSE)
- 🔄 UX wireframes (in progress)

**Start Building:** Use `ARCHITECTURE_SUMMARY.md` as your engineering handoff guide

For questions or clarifications, refer to the relevant handoff document or PRD section.
