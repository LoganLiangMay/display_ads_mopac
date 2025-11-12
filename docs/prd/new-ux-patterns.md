# New UX Patterns

## Metric-Driven Optimization

**Goal:** Empower users to choose their optimization strategy based on campaign goals.

**Implementation:**
- Modal appears after marking assets as "Under Performers"
- Title: "Finding Replacements"
- Subtitle: "What metric do you want us to optimize for?"
- Dropdown with 5 metric options:
  - Click Through Rate (CTR)
  - Conversion Rate (CVR)
  - Return on Ad Spend (ROAS)
  - Total Conversions
  - Total Revenue
- Default selection: CTR
- "Continue" button navigates to replacement panel
- Selected metric drives suggestion prioritization

**Rationale:** Different campaigns optimize for different goals. Giving users control over the optimization metric makes suggestions more relevant and actionable. User control > system assumptions.

---

## Transparency & Trust Signals

**Goal:** Build user confidence in AI-generated suggestions through data transparency.

**Implementation:**
- **"# Ads" column** in replacement suggestions table (right panel)
- Shows how many ads contributed to each suggestion's metrics
- Example display: "12", "8", "15"
- Tooltip: "This replacement aggregates data from X ads"
- Higher number = more reliable metrics

**Rationale:** Users need to trust suggestions. Showing data breadth (# of ads) provides confidence that metrics are reliable, not from a single ad. Transparency builds trust in the system.

---

## Painted Door: Date Range Filtering

**Goal:** Test user interest in date-based performance analysis.

**Implementation:**
- Date range picker in page header (top-right position)
- Preset options: Last 7 Days (default), Last 30 Days, Last 90 Days, Last Year
- **PAINTED DOOR**: Changing selection does NOT filter data (non-functional for MVP)
- Visual feedback only: dropdown interaction works, selection updates display
- Present on all main screens for consistency

**Rationale:** Unknown if users need date filtering. Painted door tests interest before building complex date segmentation. If users click/interact frequently → build real feature in future.

---