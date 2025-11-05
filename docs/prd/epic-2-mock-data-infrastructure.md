# Epic 2: Mock Data & Infrastructure

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** High (blocking dependency for other epics)

---

## Epic Goal

Generate and load ~1000 realistic mock headlines with proper distribution to support demo; establish data loading mechanism so backend can serve headlines quickly.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool for Marin Software. The tool will help marketers identify underperforming ad headlines and replace them with AI-generated alternatives. This epic establishes the foundational data infrastructure needed to demo the tool's capabilities.

### What We're Building

- Mock dataset of ~1000 headlines with realistic metrics (impressions, efficiency, categories)
- Data validation and loading mechanism for backend consumption
- Distribution that simulates real-world ad performance (20% low, 50% medium, 30% high performers)

### Technology Stack

- Node.js for data generation script
- JSON file storage (in-memory or file-based)
- Backend data loader (Express endpoint integration)

### Success Criteria

- Dataset includes ~1000 unique headlines across 4-5 categories
- Efficiency distribution matches requirements (20% < 60%, 50% 60-79%, 30% ≥ 80%)
- Backend can load and serve data with < 100ms latency
- GET /api/headlines endpoint returns filtered data without errors

---

## Stories

### Story 1.1: Generate Mock Data

**As a** backend engineer,
**I want** to generate ~1000 mock headlines with realistic metrics,
**so that** the demo has sufficient data to identify diverse low performers and suggest replacements.

**Acceptance Criteria:**

1. Generated dataset includes ~1000 headlines across 4-5 categories (e.g., Value Proposition, Call to Action, Feature Highlight, Urgency, Social Proof)
2. Each headline has: id, text, impressions, impression_opportunities, efficiency_metric, category
3. Category distribution: ~200 headlines per category for aggregate reporting
4. Efficiency distribution: 20% < 60% (low), 50% 60-79% (medium), 30% ≥ 80% (high)
5. Impressions range 50-5000; impression_opportunities calculated as impressions × 1.2-2.5
6. No duplicate headlines
7. Data is saved as JSON file or in-memory accessible to backend
8. **NEW:** Data supports both aggregate (category-level) and individual (asset-level) views

**Technical Notes:**

- Use faker.js or similar library for generating realistic ad copy
- Store data in `backend/data/headlines.json` or equivalent
- Ensure consistent schema for all records

**Estimated Effort:** 2-3 hours

---

### Story 1.2: Validate and Load Mock Data

**As a** backend engineer,
**I want** to validate the generated data and establish a data loading mechanism,
**so that** the backend can reliably serve headlines without data corruption.

**Acceptance Criteria:**

1. Validation script confirms: all 1000 records present, all required fields populated, distribution correct
2. Backend can load data on startup with < 100ms latency
3. GET /api/headlines returns data without errors
4. Data file is versioned (can iterate on data if needed)

**Technical Notes:**

- Create validation script that checks schema and distribution
- Implement data loader in backend startup sequence
- Add logging for data load success/failure
- Consider using JSON schema validation

**Estimated Effort:** 1-2 hours

---

## Dependencies

**Blocks:**
- Epic 2 (Backend API Setup) - needs data to serve
- Epic 3 (Frontend Components) - needs data to display
- Epic 4 (Flow Logic) - needs data for multi-select functionality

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

- [ ] ~1000 unique headlines generated with required fields
- [ ] Efficiency distribution validated (20/50/30 split)
- [ ] Backend loads data successfully on startup
- [ ] GET /api/headlines endpoint functional
- [ ] Validation script passes all checks
- [ ] Data file versioned and committed to repository
- [ ] No errors in backend logs during data load
- [ ] Manual testing confirms data quality

---

## Integration Points

**Connects To:**
- Epic 2, Story 2.2: GET /api/headlines endpoint consumes this data
- Epic 3, Story 3.2: Low-Performers Table displays this data
- Epic 4, Story 4.2: Multi-select state tracks selections from this data

---

## Notes

- This is a greenfield project, no existing system integration required
- YOLO mode: no unit tests required, manual validation sufficient
- Data can be regenerated/iterated if requirements change during development
- Consider adding a seed parameter for reproducible data generation

---

**Epic Owner:** Backend Engineer
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
