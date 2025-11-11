# Goals and Background Context

## Goals
- Simplify UX by removing multi-step categorization wizard
- Provide single unified view of all RSA headlines for better decision-making
- Enable smart "replace with top performer" suggestions based on relevance and performance
- Support LLM variant generation for high-performing assets
- Reduce cognitive load: 2 actions (Replace Losers, Generate Variants) vs 4 paths (A/B/C/D)
- Maintain Apply/A/B Test approval options
- Fix existing bugs in filtering system
- Clean up codebase by removing unused categorization logic

## Background Context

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
