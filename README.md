# Marin Software - Ad Copy Optimization Tool

**Project:** AI-powered headline optimization for Google Ads Account Managers
**Status:** ✅ Planning Complete - Ready for Design & Engineering
**Launch Date:** 2025-11-05 (YOLO Sprint Mode)

---

## 📋 Quick Navigation

### 🎯 Start Here
- **[HANDOFF_STATUS.md](./HANDOFF_STATUS.md)** — Project status & what's complete

### 📚 Core Planning Documents
- **[docs/prd.md](./docs/prd.md)** — Main PRD (with navigation table)
- **[docs/prd/index.md](./docs/prd/index.md)** — Full TOC with links to all sections

### 👥 Team Handoffs
- **[UX_HANDOFF.md](./UX_HANDOFF.md)** — For UX Designer (wireframes, UX spec, design checklist)
- **[ARCHITECT_HANDOFF.md](./ARCHITECT_HANDOFF.md)** — For Architect (system design, API specs, state management)

### 📖 Quick Reference
- **[PRD_SUMMARY.md](./PRD_SUMMARY.md)** — One-page summary of key facts & metrics

---

## 🚀 Project Overview

### The Problem
Google Ads' native asset report doesn't show:
- **Impression opportunities** — How many times an asset *could* have served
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

| Item | Value |
|------|-------|
| **4-Step UI Flow** | Select losers → Choose path → Confirm |
| **4 Replacement Paths** | A: Apply, B: Test, C: Variants, D: Brainstorm |
| **Mock Headlines** | ~1000 with realistic efficiency metrics |
| **6 Parallel Epics** | Mock data, Backend, Frontend, Flow, LLM, Brainstorm |
| **19 User Stories** | Full acceptance criteria per story |
| **11 Functional Requirements** | FR1-FR11 |
| **9 Non-Functional Requirements** | NFR1-NFR9 |
| **Sprint Duration** | 12-20 hours |
| **YOLO Mode** | No tests, manual only, rapid execution |

---

## 📁 Document Structure

```
/
├── README.md (this file)
├── HANDOFF_STATUS.md (project status)
├── PRD_SUMMARY.md (quick reference)
├── UX_HANDOFF.md (for UX Designer)
├── ARCHITECT_HANDOFF.md (for Architect)
│
└── docs/
    ├── prd.md (Main PRD entry point)
    │
    └── prd/ (9 sharded PRD documents)
        ├── index.md (Navigation by role)
        ├── goals-and-background-context.md
        ├── requirements.md (FR/NFR)
        ├── user-interface-design-goals.md
        ├── technical-assumptions.md
        ├── epic-list.md
        ├── epic-details.md (All 19 user stories)
        └── next-steps.md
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

### For Architect
1. Read: `ARCHITECT_HANDOFF.md` (complete instructions)
2. Reference: `docs/prd/technical-assumptions.md`
3. Read: `docs/prd/epic-details.md` (all stories have technical requirements)
4. Deliver: Architecture diagram, API specs, state management, deployment plan

### For Frontend Engineers
1. Read: `docs/prd/epic-details.md` (Epic 3 & 4 stories)
2. Reference: Architecture doc + UX spec
3. Build: React components following UX spec

### For Backend Engineers
1. Read: `docs/prd/epic-details.md` (Epic 2, 5, 6 stories)
2. Reference: Architecture doc + API specs
3. Build: Express endpoints + OpenAI integration

### For Data Engineers
1. Read: `docs/prd/epic-details.md` (Epic 1 stories)
2. Reference: Architecture doc (mock data schema)
3. Generate: ~1000 mock headlines with realistic metrics

---

## ✅ What's Complete

- [x] Project brief finalized
- [x] BMAD-compliant PRD created
- [x] PRD sharded into 9 focused documents
- [x] 6 epics defined with 19 user stories
- [x] 11 Functional Requirements (FR1-FR11)
- [x] 9 Non-Functional Requirements (NFR1-NFR9)
- [x] UX handoff document created
- [x] Architecture handoff document created
- [x] Quick reference guides prepared

---

## 🎯 Next Steps

### Phase 1: Design (Now - Parallel)
- **UX Designer** → Create wireframes & UX spec (using `UX_HANDOFF.md`)
- **Architect** → Create technical design (using `ARCHITECT_HANDOFF.md`)

### Phase 2: Engineering (2025-11-05 morning)
- **6 teams** execute epics in parallel
- **Input:** UX spec + Architecture doc + Epic stories
- **Timeline:** 12-20 hours to launch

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

| Decision | Rationale |
|----------|-----------|
| **4 Replacement Paths** | Flexibility: quick apply, testing, variants, or custom brainstorm |
| **~1000 Mock Headlines** | Sufficient for demo; shows diversity of low performers |
| **Path D Streaming** | Live conversation feel makes demo impressive |
| **YOLO Mode** | 12-20 hour sprint; no time for comprehensive testing |
| **Desktop-First** | Mobile support deferred post-launch |
| **React Context** | Simple state management, no Redux overhead |
| **OpenAI Direct Calls** | Minimal overhead, no SDK wrapper needed |
| **Manual Testing** | Clear checklist for verification |

---

## 📞 Team Contacts

| Role | Owner | Phase |
|------|-------|-------|
| **Product Manager** | John | ✅ PRD Complete |
| **UX Designer** | TBD | 🔄 Design Phase |
| **Architect** | TBD | 🔄 Design Phase |
| **Frontend Lead** | TBD | ⏳ Engineering Phase |
| **Backend Lead** | TBD | ⏳ Engineering Phase |
| **Data Engineer** | TBD | ⏳ Engineering Phase |
| **LLM Engineer** | TBD | ⏳ Engineering Phase |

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
- **For tech focus:** Read `docs/prd/technical-assumptions.md` & `epic-details.md`
- **For quick summary:** See `PRD_SUMMARY.md`

---

## 🎯 Launch Information

**Date:** 2025-11-05
**Time:** 12-20 hour sprint from team start
**Mode:** YOLO (rapid execution, manual testing, no persistence)
**Deliverable:** Live demo of AI-powered headline optimization tool

---

**Status:** ✅ **Planning Complete - Ready for Design & Engineering**

For questions or clarifications, refer to the relevant handoff document or PRD section.
