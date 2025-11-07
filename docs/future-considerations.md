# Future Considerations & Deferred Features

**Document Purpose:** Capture ideas, features, and concerns that are out of scope for current development but should be revisited in future iterations.

**Last Updated:** 2025-11-07

---

## Deferred Features

### Campaign & Ad Variant Limits

**Status:** Deferred - Not in current scope or stretch goals
**Priority:** TBD
**Complexity:** Medium

**Description:**
Define and implement limits on the number of active campaigns and ad variants to manage system resources and maintain quality.

**Open Questions:**
- How many active campaigns should be allowed per account?
- How many active ad variants per campaign? (Initial thought: ~3)
- Should limits be configurable per account tier or organization?
- What happens when limits are reached? (Hard stop, warning, upgrade prompt?)
- Should there be separate limits for active vs. draft campaigns?

**Considerations:**
- Performance implications of unlimited campaigns/variants
- User experience and quality over quantity
- Database and system resource constraints
- Business model implications (potential tiering opportunity)

**Dependencies:**
- Account/organization management system
- Campaign management architecture
- Resource monitoring capabilities

---

## Future Enhancement Ideas

_Add additional future features here as they come up..._

---

## Technical Debt to Address

_Capture technical debt items that need future attention..._

---

## Research Topics

_Areas requiring further investigation before implementation..._

