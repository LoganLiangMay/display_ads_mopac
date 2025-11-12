# Risk Assessment and Mitigation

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