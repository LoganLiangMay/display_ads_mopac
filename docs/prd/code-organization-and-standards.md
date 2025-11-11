# Code Organization and Standards

**File Structure Approach**:
- Frontend: `/frontend/src/components/` (Balance sheet, replacement panel, variant panel, etc.)
- Backend: `/backend/src/routes/` (API endpoints)
- Mock data: `/backend/src/data/` (new schema with 2,000 headlines)
- Existing conventions maintained

**Naming Conventions**:
- React components: PascalCase (BalanceSheet.tsx, ReplacementPanel.tsx)
- API routes: kebab-case (/api/assets, /api/suggestions)
- TypeScript types: PascalCase interfaces (Asset, ReplacementSuggestion, Variant)

**Coding Standards**:
- Existing ESLint config maintained
- TypeScript strict mode
- Follow existing patterns from archived codebase

**Documentation Standards**:
- Inline comments for complex logic (especially de-dupe and LLM matching)
- Update README with new flow description
- Maintain `docs/future-additions.md` for deferred features

---
