# Epic 7: Build Approval Actions (MOCKED)

**Epic Goal**: Implement approval flow for applying changes or creating A/B tests (fully mocked for MVP).

**Integration Requirements**:
- Mock Google Ads Experiment/Variant builder
- Confirmation modal
- Success feedback

**Stories**:

## Story 7.1: Build Apply to Ads Action (Mock)
As a user,
I want to apply changes to ads directly,
so that replacements/variants are implemented.

**Acceptance Criteria**:
1. "Apply to ads" button triggers confirmation modal
2. Modal shows summary of changes
3. **Modal handles both replacement AND variant workflows**
4. Display change type (Replace or Variant) in modal
5. User confirms → Mock API call to apply changes
6. Success message displayed

**Integration Verification**:
- IV1: Modal displays correctly
- IV2: Mock API call succeeds
- IV3: Success message shows

---

## Story 7.2: Build A/B Test Creation Action (Mock)
As a user,
I want to create A/B test variants instead of applying directly,
so that I can test changes safely.

**Acceptance Criteria**:
1. "Create A/B variants" button triggers confirmation modal
2. Modal shows summary of A/B test setup (using Google Ads Experiment/Variant builder concept)
3. User confirms → Mock API call
4. Success message displayed

**Integration Verification**:
- IV1: Modal displays correctly
- IV2: Mock API call succeeds
- IV3: Success message shows

---

## Story 7.3: Build Confirmation Modal & Success Feedback
As a user,
I want to see confirmation before applying changes,
so that I can review before committing.

**Acceptance Criteria**:
1. Confirmation modal shows:
   - List of changes (replacements or variants)
   - Action type (Apply, A/B Test, or **Delete**)
   - **For delete workflow**: List of headlines to be deleted
   - Confirm/Cancel buttons
2. Success message after confirmation
3. User returned to balance sheet

**Integration Verification**:
- IV1: Modal matches existing Dialog component style
- IV2: **Delete workflow** integrated and displays correctly
- IV3: Cancel button closes modal without changes
- IV4: Success state updates UI
