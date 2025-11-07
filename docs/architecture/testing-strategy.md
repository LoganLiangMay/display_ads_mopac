# Testing Strategy

**MVP Approach**: **YOLO Mode** (no automated tests)

**Rationale**: Speed to demo prioritized. Manual testing checklist validates functionality.

**Manual Testing Checklist**:
- Screen 1: Assets load, filters work, sorting works, pagination works, selection works
- Screen 2A: Suggestions display, sorted by metric, de-duplicated, delete works, approval works
- Screen 2B: Variants generate (3 types), cards display, selection works, approval works
- API: All endpoints return expected responses
- Error handling: API failures show user-friendly errors

**Post-MVP**: Vitest (frontend), Jest (backend), Playwright (E2E) - see `docs/future-additions.md` #15

---
