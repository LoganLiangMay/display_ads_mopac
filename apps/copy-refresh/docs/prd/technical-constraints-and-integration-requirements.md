# Technical Constraints and Integration Requirements

## Existing Technology Stack

**Frontend:**
- React 19.1.1
- TypeScript ~5.9.3
- Vite 7.1.7
- Tailwind CSS 4.1.16
- shadcn/ui components (lucide-react icons)

**Backend:**
- Node.js + TypeScript 5.9.3
- Express 5.1.0
- OpenAI SDK 6.8.0
- CORS 2.8.5
- tsx 4.20.6 (dev server)

**Infrastructure:**
- Frontend dev: Vite dev server
- Backend dev: tsx src/server.ts
- No database (mock data for MVP Phase 1, real Google Ads data via Dispatcher in Phase 2/Epic Refactor-2)
- No authentication (deferred - see `docs/future-additions.md` #17)

---

## Integration Approach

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

## Code Organization and Standards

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

## Deployment and Operations

**Build Process Integration**:
- Frontend: `npm run build` (Vite build)
- Backend: `npm start` (tsx server)
- No changes to build process

**Deployment Strategy**:
- Local dev environment (no prod deployment for MVP)
- Frontend: `npm run dev` (Vite)
- Backend: `npm start` (tsx)

**Monitoring and Logging**:
- Console logging for debugging
- LLM API call logging for troubleshooting

**Configuration Management**:
- `.env` for OpenAI API key
- No additional config for MVP

---

## Risk Assessment and Mitigation

**Technical Risks**:
1. **Code removal complexity** (Epic 1)
   - Risk: Breaking existing functionality while removing categorization
   - Mitigation: Thorough manual testing after removal, parallel dev workflow

2. **LLM suggestion quality** (FR9) - **MOST DIFFICULT**
   - Risk: Pure LLM suggestions without data may not find RELEVANT copy from other ad groups
   - Mitigation: Iterate on prompts, acceptable for MVP, data-informed enhancement post-MVP (see `docs/future-additions.md` #3)

3. **De-dupe logic** (FR5)
   - Risk: Fetching full ad context may be slow or complex
   - Mitigation: Start simple (mock data), optimize later

4. **Balance sheet performance** (2,000 rows)
   - Risk: Slow rendering/filtering with frozen column
   - Mitigation: Use virtualization (shadcn/ui DataTable supports this)

5. **Bug fixing** (Epic 2)
   - Risk: Existing bugs may be deeply embedded
   - Mitigation: Dedicated epic after cleanup to stabilize

**Integration Risks**:
1. **OpenAI API rate limits**
   - Mitigation: Mock fallback, retry logic

2. **Google Ads Experiment API** (A/B test creation)
   - Mitigation: Fully mocked for MVP (see `docs/future-additions.md` #10 for real integration)

**Deployment Risks**:
1. **No tests** (YOLO mode)
   - Risk: Bugs in production
   - Mitigation: Epic 2 bug fixes, manual testing checklist, automated tests post-MVP (see `docs/future-additions.md` #15)

**Mitigation Strategies**:
- **Epic 1 first**: Clean removal enables parallel dev
- **Epic 2 second**: Fix bugs immediately after cleanup
- **Incremental epics**: Small, testable chunks
- **Manual testing**: Clear checklist for validation
- **Future additions doc**: Track deferred features for post-MVP

---
