# Epic 2: Mock Data & Infrastructure

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** High (blocking dependency for other epics)

---

## Epic Goal

Generate and load ~2000 realistic mock hotel ad headlines with proper distribution and rich performance metrics to support demo in both efficiency-only and full-metrics modes; establish data loading mechanism so backend can serve headlines quickly.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool for Marin Software. The tool will help marketers identify underperforming ad headlines and replace them with AI-generated alternatives. This epic establishes the foundational data infrastructure needed to demo the tool's capabilities.

**Industry Context:** Mock data represents a hotel brand (e.g., "LuxeStay Hotels") advertising across Google Ads. Headlines span 10 pre-tagged categories including CTAs, discounts, availability, amenities, room types, property types, hotel names, addresses, and social proof.

**Rich Metrics Support:** To align with Google Ads' enhanced asset-level reporting (Epic 4.5), the mock dataset must support two data scenarios:
- **Rich Metrics Mode:** Assets with full performance data (impressions, clicks, conversions, CTR, CPC, CPA, revenue, spend, ROAS)
- **Efficiency-Only Mode:** Assets with only impressions, impression opportunities, and efficiency metric

Each asset is flagged with `hasRichMetrics: boolean` to enable adaptive UX presentation.

### What We're Building

- Mock dataset of ~2000 hotel ad headlines with realistic metrics (impressions, efficiency, categories, rich performance data)
- Expanded schema supporting both efficiency-only and rich metrics modes
- Data validation and loading mechanism for backend consumption
- Distribution that simulates real-world ad performance (20% low, 50% medium, 30% high performers)
- 50/50 split between assets with rich metrics vs. efficiency-only

### Technology Stack

- Node.js for data generation script
- JSON file storage (in-memory or file-based)
- Backend data loader (Express endpoint integration)

### Success Criteria

- Dataset includes ~2000 unique hotel ad headlines across 10 categories (~200 per category)
- Efficiency distribution matches requirements (20% < 60%, 50% 60-79%, 30% ≥ 80%)
- Rich metrics distribution: 50% of assets have `hasRichMetrics: true`, 50% false (randomly distributed)
- Rich metrics fields are properly populated when `hasRichMetrics: true` and null/zero when false
- Backend can load and serve data with < 100ms latency
- GET /api/headlines endpoint returns filtered data without errors

---

## Stories

### Story 2.1: Generate Mock Data

**As a** backend engineer,
**I want** to generate ~2000 mock hotel ad headlines with realistic metrics including both efficiency-only and rich performance data,
**so that** the demo can showcase both data scenarios (efficiency mode and rich metrics mode) and identify diverse low performers with comprehensive performance context.

**Acceptance Criteria:**

1. Generated dataset includes ~2000 hotel ad headlines across 10 categories: CTA, Discount, Availability, Amenities, Room Type, Property Type, Hotel Name, Hotel Address, Social Proof (~200 headlines per category)
2. Each headline has base fields: id, text, impressions, impression_opportunities, efficiency_metric, category, hasRichMetrics (boolean)
3. When `hasRichMetrics: true` (50% of dataset), additional fields populated: clicks, conversions, ctr (click-through rate), cvr (conversion rate), cpc (cost per click), cpa (cost per acquisition), revenue, spend, roas (return on ad spend)
4. When `hasRichMetrics: false` (50% of dataset), rich metric fields are null or 0
5. Rich metrics distribution is random across all categories (not clustered)
6. Efficiency distribution: 20% < 60% (low), 50% 60-79% (medium), 30% ≥ 80% (high)
7. Impressions range 50-5000; impression_opportunities calculated as impressions × 1.2-2.5
8. Rich metrics are realistic and mathematically consistent (e.g., clicks ≤ impressions, conversions ≤ clicks, revenue = conversions × avg_order_value, roas = revenue / spend)
9. No duplicate headlines
10. Data is saved as JSON file (`backend/data/headlines.json`) accessible to backend
11. Hotel-specific headlines are realistic (e.g., "Book Oceanfront Suite - Save 30%", "Downtown Hotel - Free Parking", "Last 2 Rooms Available Tonight")

**Technical Notes:**

- Use faker.js or similar library for generating realistic ad copy
- Store data in `backend/data/headlines.json` or equivalent
- Ensure consistent schema for all records
- Mock hotel brand: "LuxeStay Hotels" (or similar)
- Use realistic hotel-specific ad copy for each category
- Rich metrics calculation examples:
  - CTR = (clicks / impressions) × 100
  - CVR = (conversions / clicks) × 100
  - CPC = spend / clicks
  - CPA = spend / conversions
  - ROAS = revenue / spend
- Assume avg conversion value ~$200-500 (hotel booking)
- Spend ranges: $50-2000 per asset (proportional to impressions)

**Estimated Effort:** 4-5 hours (increased due to expanded schema and rich metrics calculation logic)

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

## Dependencies

**Blocks:**
- Epic 3 (Backend API Setup) - needs data to serve
- Epic 1 (Frontend Components) - needs data to display
- Epic 4 (Flow Logic) - needs data for multi-select functionality
- Epic 4.5 (Adaptive Metrics UX) - depends on expanded schema with rich metrics flag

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

- [ ] ~2000 unique hotel ad headlines generated with required fields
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

---

## Integration Points

**Connects To:**
- Epic 3, Story 3.2: GET /api/headlines endpoint consumes this data
- Epic 1, Story 1.3: Low-Performers Table displays this data with adaptive columns
- Epic 4, Story 4.2: Multi-select state tracks selections from this data
- Epic 4.5: Adaptive Metrics UX consumes `hasRichMetrics` flag and rich metric fields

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
