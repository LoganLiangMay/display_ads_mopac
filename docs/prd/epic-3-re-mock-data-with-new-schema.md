# Epic 3: Re-Mock Data with New Schema

**Epic Goal**: Generate 2,000 mock assets (headlines only) with new schema (remove categories, add click/conversion/revenue data, add identifier fields).

**Integration Requirements**:

- Compatible with cleaned-up balance sheet UI
- Includes all FR2 columns
- Realistic performance distribution for testing

**Stories**:

## Story 3.1: Define New Asset Schema

As a developer,
I want to define the new TypeScript interface for assets,
so that the schema includes all FR2 columns.

**Acceptance Criteria**:

1. Create `Asset` interface with fields: Asset Text, Asset Type (always "Headline"), Impressions, Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS, Pin Position, Campaign, Ad Group, Ad ID
2. Add `adIds` field (string array) to track which ads contain this asset (enables "# Ads" aggregation count)
3. Remove category-related fields, Opportunities, Efficiency %
4. Type definitions compile successfully

**Integration Verification**:

- IV1: New schema matches FR2 requirements
- IV2: No category fields, Opportunities, or Efficiency present
- IV3: Backend and frontend use same schema (shared types)

---

## Story 3.2: Generate 2,000 Mock Headlines

As a developer,
I want to generate 2,000 mock headlines with realistic data,
so that the balance sheet has sufficient data for testing.

**Acceptance Criteria**:

1. Generate 2,000 assets (all Asset Type = "Headline")
2. Populate all FR2 columns with realistic values
3. Create realistic ad aggregation structure:
   - Some assets appear in 1-2 ads (niche/low usage)
   - Some assets appear in 8-15 ads (popular/high performers, enables high "# Ads" count)
   - Track which assets appear in which ads via `adIds` array
4. Include metric variety for optimization testing (FR12):
   - 20% high CTR + low ROAS (optimize for clicks)
   - 20% high ROAS + low CTR (optimize for revenue)
   - 30% balanced performers
   - 30% underperformers (enable replacement testing)
5. Ensure variety in asset text (no exact duplicates globally)
6. Include realistic Campaign names (e.g., "Spring Sale", "Q4 Promo"), Ad Group names (e.g., "Keywords - Brand"), Pin Position, and Ad ID for each asset

**Integration Verification**:

- IV1: Mock data loads successfully in backend
- IV2: Data includes full range of metrics
- IV3: Performance distribution allows testing both "replace losers" and "generate variants" features

---

## Story 3.3: Integrate Mock Data into Backend

As a developer,
I want to serve mock data via `/api/assets` endpoint,
so that the frontend can fetch and display the balance sheet.

**Acceptance Criteria**:

1. Update `/api/assets` to return 2,000 mock headlines
2. Support filtering query params
3. Support sorting query params (asc/desc)
4. Return JSON with new schema

**Integration Verification**:

- IV1: `/api/assets` endpoint returns 200 OK
- IV2: Response matches new `Asset` schema
- IV3: 2,000 assets returned
