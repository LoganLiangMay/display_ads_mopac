# Integration Approach

**Database Integration Strategy**:
- Mock data stored in backend memory (JSON structure)
- New schema: 2,000 assets (headlines only) with columns from FR2
- Epic 3 will generate new mock data

**API Integration Strategy**:
- Reuse existing Express API structure
- Update endpoints to remove categorization logic
- Add/modify endpoints:
  - `GET /api/assets` - Fetch all assets with filtering/sorting
  - `POST /api/suggestions` - Get replacement suggestions (LLM + de-dupe from other ad groups)
  - `POST /api/generate-variants` - Generate LLM variants for high performers
  - `POST /api/apply-changes` - Apply or create A/B tests (mock)

**Frontend Integration Strategy**:
- Remove categorization components (Epic 1)
- Clean up balance sheet table (separate from Generated UI) (Epic 4)
- Integrate filtering/sorting (fix existing bugs)
- Reuse existing state management (React Context API)

**Testing Integration Strategy**:
- Manual testing (YOLO mode for MVP)
- Bug fixes epic (Epic 2) after cleanup
- Automated testing deferred to post-MVP (see `docs/future-additions.md` #15)

---
