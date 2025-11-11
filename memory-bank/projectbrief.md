# Project Brief

## Project Overview
Marketing Copilot Reporting & Analytics Service - A serverless AWS Lambda API service that provides predefined Google Ads reports as JSON. The service exposes a catalog of high-value report templates mapped to Google Ads Query Language (GAQL) under the hood, with optional filters, segments, sorting, and pagination.

## Core Requirements
- Provide reliable, low-latency JSON reports for a single Google Ads customer account per request
- Ship 9 basic UI templates plus curated presets (devices, geo, hour-of-day)
- Enforce safe query composition (only valid fields/segments/metrics per resource)
- Support date ranges, filters, segmentation, sorting, and pagination
- Work entirely on AWS (Lambda, DynamoDB, Secrets Manager, CloudWatch)
- Integrate with Meridian infrastructure (Dispatcher service, shared VPC, monitoring)

## Goals
- **Phase 1 (MVP)**: Basic report pulling with hardcoded templates
- **Phase 2**: Dynamic query building and persistence with DynamoDB
- Provide fast, consistent, reviewable reporting primitives for applications
- Hide GAQL complexity behind a clean API and safe template schema

## Scope
### Phase 1 (MVP)
- Hardcoded template definitions in Lambda code
- Fixed date range (LAST_7_DAYS) initially, then support all basic templates
- Basic validation and error handling
- 9 basic templates: Account, Campaign, Ad Group, Ad/Final URLs, Search Keywords, Search Terms, Paid & Organic, Landing Page, Expanded Landing Page

### Phase 2
- GAQL query builder for dynamic query generation
- DynamoDB template catalog
- Advanced query controls (filters, segments, custom date ranges)
- Response caching

### Out of Scope (MVP)
- Exports (CSV/TSV), scheduled emails, or long-term warehousing
- MCC rollups/cross-account aggregation
- Non-Google channels (Meta Ads, etc.)
- Advanced analytics (attribution/LTV/modeling)
- Response caching (deferred to post-MVP)
- Write operations (read-only reports)

## Success Criteria
- **Latency**: p50 < 1.5s, p95 < 3.5s for common templates, 100 rows/page
- **Reliability**: <1% 5xx errors, <3% GAQL 4xx errors after first month
- **Template coverage**: ≥80% of queries use built-in templates (post-MVP)
- **User satisfaction**: ≥8/10 on "speed to insight" (internal score, post-MVP)
