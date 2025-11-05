# Epic 2: Mock Data & UI Infrastructure

**Status:** Ready for Development
**Sprint Duration:** 18-28 hours (parallel with other epics)
**Priority:** High (blocking dependency for other epics)

---

## Epic Goal

Generate and load ~2000 realistic mock fashion/apparel ad headlines with proper distribution and rich performance metrics to support demo in both efficiency-only and full-metrics modes; establish data loading mechanism so backend can serve headlines quickly; build persistent Cursor-style AI chat sidebar UI as foundation for future AI integration.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool for Marin Software. The tool will help marketers identify underperforming ad headlines and replace them with AI-generated alternatives. This epic establishes the foundational data infrastructure needed to demo the tool's capabilities, plus the UI infrastructure (AI chat sidebar) that will enable AI-assisted workflows in future epics.

**Industry Context:** Mock data represents a fashion/apparel brand (e.g., "UrbanThread" or "NovaWear") advertising across Google Ads. Headlines span 10 pre-tagged categories including CTAs, discounts/promotions, availability/urgency, product features, product types/styles, collections/seasons, brand names, fit/size messaging, social proof, and sustainability/values.

**Rich Metrics Support:** To align with Google Ads' enhanced asset-level reporting (Epic 4.5), the mock dataset must support two data scenarios:
- **Rich Metrics Mode:** Assets with full performance data (impressions, clicks, conversions, CTR, CPC, CPA, revenue, spend, ROAS)
- **Efficiency-Only Mode:** Assets with only impressions, impression opportunities, and efficiency metric

Each asset is flagged with `hasRichMetrics: boolean` to enable adaptive UX presentation.

### What We're Building

**Data Infrastructure:**
- Mock dataset of ~2000 fashion/apparel ad headlines with realistic metrics (impressions, efficiency, categories, rich performance data)
- Expanded schema supporting both efficiency-only and rich metrics modes
- Data validation and loading mechanism for backend consumption
- Distribution that simulates real-world ad performance (20% low, 50% medium, 30% high performers)
- 50/50 split between assets with rich metrics vs. efficiency-only

**UI Infrastructure:**
- Persistent Cursor-style AI chat sidebar (300-400px width, right-side)
- Collapsible sidebar with header, chat area, and input field
- Global state management for sidebar persistence across pages
- Stubbed AI message handling (real integration deferred to Epic 5)

### Technology Stack

**Data:**
- Node.js for data generation script
- OpenAI API (GPT-4o) for LLM-generated headlines with web search
- JSON file storage (in-memory or file-based)
- Backend data loader (Express endpoint integration)
- dotenv for API key management

**UI:**
- React components with TypeScript
- Global state management (Context API or Zustand)
- CSS-in-JS or Tailwind for styling

### Success Criteria

**Data Infrastructure:**
- Dataset includes ~2000 unique fashion/apparel ad headlines across 10 categories (~200 per category)
- Efficiency distribution matches requirements (20% < 60%, 50% 60-79%, 30% ≥ 80%)
- Rich metrics distribution: 50% of assets have `hasRichMetrics: true`, 50% false (randomly distributed)
- Rich metrics fields are properly populated when `hasRichMetrics: true` and null/zero when false
- Backend can load and serve data with < 100ms latency
- GET /api/headlines endpoint returns filtered data without errors

**UI Infrastructure:**
- AI chat sidebar visible on all pages with collapse/expand functionality
- Sidebar state persists across page navigation
- Chat UI correctly renders user and AI message bubbles
- Input field functional with send button (stubbed handlers OK for MVP)

---

## Stories

### Story 2.1: Generate Mock Data

**As a** backend engineer,
**I want** to generate ~2000 mock fashion/apparel ad headlines with realistic metrics including both efficiency-only and rich performance data,
**so that** the demo can showcase both data scenarios (efficiency mode and rich metrics mode) and identify diverse low performers with comprehensive performance context.

**Acceptance Criteria:**

1. Generated dataset includes ~2000 fashion/apparel ad headlines across 10 categories: CTA, Discount/Promotion, Availability/Urgency, Product Features, Product Type/Style, Collection/Season, Brand Name, Fit/Size Messaging, Social Proof, Sustainability/Values (~200 headlines per category)
2. Each headline has base fields: id, text, impressions, impression_opportunities, efficiency_metric, category, hasRichMetrics (boolean)
3. When `hasRichMetrics: true` (50% of dataset), additional fields populated: clicks, conversions, ctr (click-through rate), cvr (conversion rate), cpc (cost per click), cpa (cost per acquisition), revenue, spend, roas (return on ad spend)
4. When `hasRichMetrics: false` (50% of dataset), rich metric fields are null or 0
5. Rich metrics distribution is random across all categories (not clustered)
6. Efficiency distribution: 20% < 60% (low), 50% 60-79% (medium), 30% ≥ 80% (high)
7. Impressions range 50-5000; impression_opportunities calculated as impressions × 1.2-2.5
8. Rich metrics are realistic and mathematically consistent (e.g., clicks ≤ impressions, conversions ≤ clicks, revenue = conversions × avg_order_value, roas = revenue / spend)
9. No duplicate headlines
10. Data is saved as JSON file (`backend/data/headlines.json`) accessible to backend
11. Fashion/apparel-specific headlines are realistic and cover diverse copy styles (examples below)

**Technical Notes:**

- Use OpenAI API (GPT-4o) with web search to generate realistic headlines based on actual fashion/apparel ad examples
- Perform web search for "fashion apparel Google Ads headlines" to gather real-world examples as context
- Generate headlines in batches (~200 per category) using LLM with category-specific prompts
- Store data in `backend/data/headlines.json` or equivalent
- Ensure consistent schema for all records
- Mock fashion brand: "UrbanThread" or "NovaWear" (contemporary lifestyle apparel)
- Configure OPENAI_API_KEY in backend/.env file
- Rich metrics calculation examples:
  - CTR = (clicks / impressions) × 100
  - CVR = (conversions / clicks) × 100
  - CPC = spend / clicks
  - CPA = spend / conversions
  - ROAS = revenue / spend
- Assume avg conversion value ~$75-150 (apparel purchase)
- Spend ranges: $50-2000 per asset (proportional to impressions)

**Example Headlines by Category:**
- **CTA**: "Shop Now", "Discover Your Style", "Tap to Steal the Look"
- **Discount/Promotion**: "First Order 20% Off", "FLASH SALE: 30% Off All Dresses", "Limited Time: Buy 2 Get 1 Free"
- **Availability/Urgency**: "Limited Stock - Shop Now", "24 Hours Only!", "Back in Stock: Bestselling Jeans"
- **Product Features**: "Water-Resistant Parkas Under $120", "Organic Cotton Tees", "Stretch Comfort Denim"
- **Product Type/Style**: "Effortless Style Dresses", "Winter Coats Collection", "Activewear That Moves With You"
- **Collection/Season**: "Spring 2025 Collection", "Capsule Wardrobe Essentials", "New Arrivals This Week"
- **Brand Name**: "UrbanThread: Style Redefined", "NovaWear Premium Quality", "Designed by UrbanThread"
- **Fit/Size Messaging**: "Plus Size Friendly", "Petite Collection", "True to Size Guarantee"
- **Social Proof**: "Bestselling Winter Collection", "5-Star Rated Jeans", "Worn by Thousands"
- **Sustainability/Values**: "Sustainable. Ethical. Stylish", "Eco-Friendly Fashion", "100% Recycled Materials"

**Estimated Effort:** 5-6 hours (includes web search for examples, LLM prompt engineering, batch generation, expanded schema and rich metrics calculation logic)

---

### Story 2.2: Validate and Load Mock Data

**As a** backend engineer,
**I want** to validate the generated data and establish a data loading mechanism,
**so that** the backend can reliably serve headlines without data corruption.

**Acceptance Criteria:**

1. Validation script confirms: all 2000 records present, all required base fields populated, category distribution correct (~200 per category)
2. Validation confirms 50% of records have `hasRichMetrics: true`, 50% false
3. Validation confirms rich metrics are populated when `hasRichMetrics: true` and null/zero when false
4. Validation confirms mathematical consistency of rich metrics (clicks ≤ impressions, ctr = clicks/impressions, etc.)
5. Validation confirms efficiency distribution correct (20/50/30 split)
6. Backend can load data on startup with < 100ms latency
7. GET /api/headlines returns data without errors
8. Data file is versioned (can iterate on data if needed)

**Technical Notes:**

- Create validation script that checks schema and distribution
- Implement data loader in backend startup sequence
- Add logging for data load success/failure
- Consider using JSON schema validation
- Validation should check rich metrics mathematical consistency

**Estimated Effort:** 2-3 hours (increased due to additional validation checks for rich metrics)

---

### Story 2.3: Build Persistent AI Chat Sidebar

**As a** product user,
**I want** a persistent AI chat sidebar available on all pages,
**so that** I can get AI assistance for analyzing headlines, generating alternatives, and optimizing copy throughout my workflow.

**Acceptance Criteria:**

1. Right-side sidebar component (300-400px width) visible on all application pages
2. Sidebar includes header with AI icon, "AI Assistant" title, and collapse/expand button
3. Chat area displays conversation history with user messages (right-aligned, brand color) and AI responses (left-aligned, white background)
4. Fixed input area at bottom with text field ("Ask AI anything..." placeholder) and send button
5. Sidebar is collapsible via close icon in header; can be re-opened via floating button or keyboard shortcut
6. Sidebar state (open/closed) persists across page navigation
7. Chat history persists during session (cleared on page refresh is acceptable for MVP)
8. Responsive: on mobile/tablet, sidebar overlays content; on desktop, pushes content left or overlays
9. Visual design matches Cursor UX style: clean, minimal, with subtle divider/shadow
10. Sidebar is functional but AI integration (message handling, API calls) is stubbed for now

**Technical Notes:**

- Use React component with global state management (Context API or Zustand)
- Sidebar should be rendered in root layout/app component to ensure persistence
- Use CSS transitions for smooth collapse/expand animations
- Consider z-index layering for overlay behavior
- Stub AI message handler with mock responses for now (real integration in Epic 5)
- Design reference: See Frame0 wireframe "AI Chat Sidebar - Cursor Style"
- Accessibility: ensure keyboard navigation and screen reader support

**Design Reference:**
- Frame0 wireframe exported: docs/designs/ai-chat-sidebar-cursor-style.png
- Key features: sparkle icon, collapsible header, chat bubbles, fixed input area
- Colors: User messages (#6366f1 / indigo), AI responses (white with #e5e5e5 border)

**Out of Scope:**
- Real AI integration (handled in Epic 5: LLM Integration)
- Chat history persistence beyond session (future enhancement)
- Advanced features like file attachments, voice input

**Estimated Effort:** 6-8 hours (UI component + state management + responsive behavior)

---

## Dependencies

**Blocks:**
- Epic 3 (Backend API Setup) - needs data to serve
- Epic 1 (Frontend Components) - needs data to display
- Epic 4 (Flow Logic) - needs data for multi-select functionality
- Epic 4.5 (Adaptive Metrics UX) - depends on expanded schema with rich metrics flag
- Epic 5 (LLM Integration) - AI sidebar (Story 2.3) provides UI for AI interactions

**Blocked By:**
- None (can start immediately)

---

## Risk Mitigation

**Primary Risk:** Generated data doesn't match real-world distribution, making demo unrealistic.

**Mitigation:**
- Review sample data with product/marketing team before generating full dataset
- Validate distribution programmatically before loading
- Include logging to verify data quality on backend startup

**Rollback Plan:**
- Regenerate data with adjusted parameters if distribution is incorrect
- Data generation is idempotent and can be re-run without side effects

---

## Definition of Done

- [ ] ~2000 unique fashion/apparel ad headlines generated with required fields
- [ ] All 10 categories represented (~200 headlines each)
- [ ] Rich metrics distribution validated (50/50 split)
- [ ] Efficiency distribution validated (20/50/30 split)
- [ ] Rich metrics mathematical consistency validated
- [ ] Backend loads data successfully on startup
- [ ] GET /api/headlines endpoint functional
- [ ] Validation script passes all checks
- [ ] Data file versioned and committed to repository
- [ ] No errors in backend logs during data load
- [ ] Manual testing confirms data quality and realism
- [ ] AI chat sidebar component built and visible on all pages (Story 2.3)
- [ ] Sidebar collapse/expand functionality working
- [ ] Chat UI renders user and AI messages correctly
- [ ] Sidebar state persists across page navigation

---

## Integration Points

**Connects To:**
- Epic 3, Story 3.2: GET /api/headlines endpoint consumes this data
- Epic 1, Story 1.3: Low-Performers Table displays this data with adaptive columns
- Epic 4, Story 4.2: Multi-select state tracks selections from this data
- Epic 4.5: Adaptive Metrics UX consumes `hasRichMetrics` flag and rich metric fields
- Epic 5: LLM Integration uses AI sidebar (Story 2.3) as UI for all AI interactions

---

## Notes

- This is a greenfield project, no existing system integration required
- YOLO mode: no unit tests required, manual validation sufficient
- Data can be regenerated/iterated if requirements change during development
- Consider adding a seed parameter for reproducible data generation

---

**Epic Owner:** Backend Engineer
**Created:** 2025-11-04
**Last Updated:** 2025-11-05
