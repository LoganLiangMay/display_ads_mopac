# Requirements

## Functional Requirements

**FR1**: System shall query and aggregate all headlines across all RSAs in the account into a single unified data set.

**Implementation Note:** MVP Phase 1 uses mock data (2,000 assets). Epic Refactor-2 transitions to real Google Ads data via Dispatcher API (50k-100k+ assets). All FR requirements remain valid for both data sources.

**FR2**: System shall display all assets in a "balance sheet" table with the following columns (in order):
- **Asset Text** (locked/frozen column, always visible during horizontal scroll)
- **Asset Type** (always "Headline" for MVP)
- **Impressions**
- **Clicks**
- **Conversions**
- **CTR** (Click-Through Rate)
- **CVR** (Conversion Rate)
- **CPC** (Cost Per Click)
- **CPA** (Cost Per Acquisition)
- **Cost/Conv** (Cost per Conversion)
- **Rev/Conv** (Revenue per Conversion)
- **Rev** (Revenue)
- **Cost**
- **ROAS** (Return on Ad Spend)
- **Pin Position**
- **Campaign**
- **Ad Group**
- **Ad ID**

**Note**: Asset Text is frozen/locked. All other columns scroll horizontally.

System shall include a date range picker in the page header (top-right position) that filters all displayed data. Preset options: Last 7 Days (default), Last 30 Days, Last 90 Days, Last Year.

**FR3**: System shall provide a working filter system allowing users to filter by ANY of the FR2 columns:
- Asset Text (text search)
- Asset Type (Headline/Description - though MVP only shows Headlines)
- Any performance metric (Impressions, Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS, Pin Position, Campaign, Ad Group, Ad ID)
- System shall support sorting by any column in ascending or descending order
- No custom metrics for MVP

**FR4**: Users shall be able to multi-select assets from the balance sheet for batch operations.

**FR5**: For selected underperforming assets, system shall provide "Replace with Top Performers" action that:
- Displays an auto-selected default replacement suggestion (highest performing + most relevant)
- Provides a dropdown showing ~10 replacement suggestions from other ad groups with their performance metrics visible
- User can select from dropdown to change replacement
- Fetches the complete set of assets for the target ad to avoid duplicates
- De-duplicates within the same ad (do not suggest assets already in that ad)
- Similar ad copy across different ads is acceptable
- (Optional UX future addition: "View all headlines for this ad" panel to confirm cohesion)

**FR6**: For selected high-performing assets, system shall provide "Generate LLM Variants" action that:
- Generates variant headlines with slight variations to "get more juice out of the orange"
- Uses LLM inference to create variants (data-informed variant generation deferred to post-MVP - see `docs/future-additions.md`)
- Returns multiple options for user selection

**FR7**: For all proposed changes (replacements or LLM variants), users shall approve via:
- **Apply to ads**: Implement changes to existing ads
- **Create A/B ad variants**: Use Google Ads Experiment/Variant builder (mock for MVP)

**FR8**: System shall remove all categorization-related functionality (EPIC 1 - FIRST):
- Remove AI categorization step
- Remove category-based tabs or views
- Remove category assignment logic
- Remove any brainstorming logic (if built)
- Clean up all related code

**FR9**: Smart suggestion engine shall select replacement assets based on:
- Highest performing assets (follow the data)
- LLM relevance matching to ensure contextual fit (find RELEVANT copy from other similar ad groups)
- De-duplication (exclude assets already in target ad)
- NOT similarity to existing keywords—focus on performance + relevance
- (Data-informed suggestions deferred to post-MVP - see `docs/future-additions.md`)

**FR10**: System shall support sorting the balance sheet by any of the FR2 columns in ascending or descending order.

**FR11**: ~~System shall persist user filter selections across sessions.~~ **[REMOVED - Not required for MVP, see `docs/future-additions.md` #5]**

**FR12**: System shall provide an optimization metric selection modal when marking assets as under performers. User shall select from any of the 12 numerical metrics: Impressions, Clicks, Conversions, CTR, CVR, Total Cost, CPC, CPA, Cost Per Conversion, Total Revenue, Revenue Per Conversion, or ROAS. The selected metric shall drive replacement suggestion prioritization. Default selection: ROAS. Only assets with ≥100 clicks shall be included in suggestions to ensure statistical validity.

**FR13**: Replacement suggestions shall display the number of ads aggregated for each suggestion (e.g., "# Ads: 12"), providing transparency and confidence signals to users about data reliability.

**FR14**: Users shall be able to delete selected underperforming headlines without replacing them. System shall provide confirmation modal before deletion. Deleted headlines shall be removed from all associated ads.

---

## Non-Functional Requirements

**NFR1**: Balance sheet shall load and display 2,000 assets within 2 seconds.

**NFR2**: Filter operations shall execute in <500ms for responsive UX.

**NFR3**: Smart suggestion engine shall return 10 replacement recommendations within 3 seconds.

**NFR4**: LLM variant generation shall complete within 10 seconds (with streaming feedback for user awareness).

**NFR5**: System shall maintain compatibility with existing React 19 + Express + OpenAI tech stack.

**NFR6**: UI shall remain responsive during LLM operations (use streaming/loading states).

**NFR7**: Balance sheet shall support pagination or virtualized rendering for 2,000+ assets.

**NFR8**: System shall handle edge cases gracefully:
- No top performers available → Show user-friendly message
- LLM API failures → Provide retry mechanism
- Empty data set → Guide user to check account/data source

**NFR9**: ~~Filter state shall be preservable/exportable (e.g., save filter presets).~~ **[REMOVED - Not required for MVP, see `docs/future-additions.md` #5]**

**NFR10**: Code removal epic (Epic 1) shall prioritize clean deletion to enable parallelization with other dev.

---

## Compatibility Requirements

**CR1**: Must maintain compatibility with existing React 19 + TypeScript + Vite frontend stack without framework changes.

**CR2**: Must maintain compatibility with existing Express + TypeScript backend without major architectural changes.

**CR3**: Schema changes required:
- **Remove**: Category-related fields (category_id, category_name, etc.), Opportunities, Efficiency %
- **Add**:
  - Click/conversion/revenue data fields (Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS)
  - Identifier fields (Pin Position, Campaign, Ad Group, Ad ID)
- **Update**: Mock data generation to 2,000 assets (headlines only) with new schema

**CR4**: OpenAI integration must remain functional:
- Reuse existing client setup
- Adapt prompts for variant generation (FR6)
- Use LLM for relevance matching in replacement suggestions (FR9)
- Pure LLM suggestion without heavy data incorporation is acceptable for MVP

**CR5**: Existing SSE streaming infrastructure should be reused for LLM operations if applicable.

**CR6**: UI components from shadcn/ui should be leveraged for balance sheet table (DataTable/Table components) with dropdown for replacement suggestions.

**CR7**: A/B Test functionality will use Google Ads Experiment/Variant builder (mock implementation for MVP).

---
