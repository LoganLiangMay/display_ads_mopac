# Enhancement Scope Definition

## Enhancement Type
- ✅ **Major Feature Modification**
- ✅ **UI/UX Overhaul**

## Enhancement Description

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

## Impact Assessment
- ✅ **Major Impact** (architectural changes required)

**Rationale:**
- Removes 2 full epics worth of categorization logic
- Changes core UX flow from wizard → balance sheet
- Shifts AI usage from categorization → suggestion/generation
- Requires new filtering/aggregation backend logic
- Simplifies user decision-making (2 actions vs 4 paths)

---
