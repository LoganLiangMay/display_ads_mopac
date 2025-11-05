# Post-MVP Enhancement Backlog

A lightweight collection of enhancement ideas and features to consider after MVP launch. These are not prioritized or committed - they're captured here to preserve the thinking without derailing current work.

---

## Enhancement Ideas

### 1. Asset Performance Aggregation View

**User Need:**
For portfolio analysis and asset reuse identification, users want to see aggregate performance of assets across all usage contexts (similar to what Google Ads currently provides).

**Current State (MVP):**
- **Category View:** Shows performance by AI-categorized groups (aggregate)
- **Asset View:** Individual ledger showing each asset instance with its associated ad group
  - This is NOT an aggregate view
  - Each row represents a specific asset in a specific ad/ad group
  - **Key differentiator:** Google doesn't provide this granular view
  - **Strategic value:** Enables surgical optimization - users can remove underperforming asset instances while keeping high-performing ones
  - Example: An asset performing well in 5% of ads but poorly in 95% should be removed from the 95%, not wholesale deletion

**Why MVP Asset View is More Valuable Than Aggregation:**
The granular Asset View solves the core cleanup use case better than an aggregate view would:
- Prevents blunt instrument mistakes (removing assets that perform well in some contexts)
- Enables precise, context-aware optimization
- Provides visibility Google doesn't offer

**Proposed Enhancement:**
Add an aggregate asset view for DIFFERENT use cases (not a replacement for granular view):
- Portfolio analysis: "What's my best copy overall?"
- Reuse identification: "Which assets should I use in new campaigns?"
- Trend analysis: "How is this headline performing on average?"

Possible UX approaches:
- New top-level tab: Category / Asset (granular) / Asset Portfolio (aggregate)
- Toggle within Asset View: "Show instances" / "Show aggregates"
- Drill pattern: Start with aggregate, expand to see instances

**Value Proposition:**
- Complements surgical optimization with strategic portfolio insights
- Identifies high-performing assets for reuse across campaigns
- Provides high-level performance trends for copy strategy

**Complexity Estimate:**
Medium - requires aggregating performance data across asset instances, new data structures, and UX design to differentiate from granular view

**Open Questions:**
- What specific portfolio analysis questions do users need answered?
- Should aggregate view show "appears in X ads" metrics?
- How do we make the distinction between granular vs. aggregate clear in the UI?
- Is this valuable enough to prioritize over other enhancements?

**Date Added:** 2025-11-05

---

## Adding New Ideas

When adding ideas to this backlog, include:
- **User Need:** What problem does this solve?
- **Current State:** What exists today?
- **Proposed Enhancement:** What would we add/change?
- **Value Proposition:** Why is this valuable?
- **Complexity Estimate:** Rough sizing (Small/Medium/Large)
- **Open Questions:** What needs to be validated?
- **Date Added:** When was this captured?
