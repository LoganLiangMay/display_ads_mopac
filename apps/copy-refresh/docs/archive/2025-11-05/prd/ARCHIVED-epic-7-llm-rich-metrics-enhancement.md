# Epic 7: LLM Rich Metrics Enhancement

**Status:** Ready for Development
**Created:** 2025-11-05
**Priority:** Medium
**Type:** Backend/LLM Enhancement
**Sprint Duration:** 4-6 hours
**Dependencies:** Epic 2 (Mock Data with Rich Metrics), Epic 5 (LLM Integration - Base), Epic 6 (Brainstorm Feature)

---

## Context

With the introduction of rich performance metrics (clicks, conversions, CTR, CVR, CPC, CPA, revenue, spend, ROAS) in Epic 2, our LLM-powered headline suggestions can now leverage significantly more context to generate better replacements.

**Current State (Epic 5 & 6):**
- LLM receives basic context: original headline, category, optional user context
- Prompts focus on semantic relevance and ad copy best practices
- No performance data informs suggestions

**Enhanced State (Epic 7):**
- LLM receives rich performance metrics when available
- Prompts intelligently use performance data to identify specific weaknesses
- Suggestions address root causes (e.g., low CTR → more attention-grabbing, high clicks but low conversions → stronger value prop)

---

## Scope Overview

### Primary Changes

1. **API Request Payload Updates:**
   - Extend POST `/api/suggestions`, `/api/variants`, `/api/brainstorm` to accept performance metrics
   - Include `hasRichMetrics` flag and all rich metric fields in request payload

2. **Prompt Engineering Enhancements:**
   - Update suggestion prompts (Path A) to incorporate performance analysis
   - Update variants prompts (Path C) to generate targeted alternatives based on metrics
   - Update brainstorm system prompt (Path D) to offer performance-informed guidance

3. **Backend Logic Updates:**
   - Modify endpoint handlers to extract and pass performance metrics to LLM
   - Add conditional prompt construction based on `hasRichMetrics` flag
   - Ensure graceful fallback when rich metrics unavailable

---

## Stories

### Story 7.1: Update API Payloads for Rich Metrics

**As a** backend engineer,
**I want** to accept performance metrics in LLM endpoint requests,
**so that** prompts can be enriched with performance context.

**Acceptance Criteria:**

1. POST `/api/suggestions` accepts additional optional fields:
   - `hasRichMetrics` (boolean)
   - `performanceMetrics` (object): `{ impressions, clicks, conversions, ctr, cvr, cpc, cpa, revenue, spend, roas }`
2. POST `/api/variants` accepts same additional fields
3. POST `/api/brainstorm` accepts same additional fields (plus conversation history)
4. API validates performance metrics format when provided
5. Endpoints work correctly when performance metrics NOT provided (backward compatibility)
6. Performance metrics are logged for debugging (sanitized, no PII)

**Technical Notes:**
- Use TypeScript interface for `PerformanceMetrics` type
- Validation should check metric ranges are reasonable (e.g., CTR 0-100%, ROAS ≥ 0)
- Maintain backward compatibility with existing Epic 5/6 calls

**Estimated Effort:** 1-2 hours

---

### Story 7.2: Enhance Suggestion Prompt with Performance Analysis (Path A)

**As a** backend engineer,
**I want** to update the suggestion prompt to leverage performance metrics,
**so that** LLM generates more targeted replacements addressing specific weaknesses.

**Acceptance Criteria:**

1. When `hasRichMetrics: true`, prompt includes performance analysis section:
   - Highlight key weaknesses (e.g., "High impressions (5000) but low CTR (0.8%) suggests headline lacks attention-grabbing elements")
   - Suggest focus areas based on metrics (low CTR → compelling hook, high clicks/low conversions → stronger value prop/urgency)
2. When `hasRichMetrics: false`, prompt falls back to original Epic 5 approach (semantic relevance only)
3. Prompt instructs LLM to prioritize performance-informed improvements when metrics available
4. Generated suggestions demonstrably address identified weaknesses (manual testing with 10+ samples)
5. Response latency remains < 5s

**Technical Notes:**
- Use conditional prompt construction based on `hasRichMetrics` flag
- Include metric interpretation logic (e.g., CTR < 1% = "low", 1-3% = "medium", > 3% = "high")
- Test with diverse performance scenarios (low CTR, high clicks/low conversions, low spend efficiency, etc.)

**Estimated Effort:** 2-3 hours

---

### Story 7.3: Enhance Variants Prompt with Performance-Based Diversity (Path C)

**As a** backend engineer,
**I want** to update the variants prompt to generate diverse alternatives addressing different performance dimensions,
**so that** users have options targeting specific improvement areas.

**Acceptance Criteria:**

1. When `hasRichMetrics: true`, prompt generates 5 variants with different strategic focuses:
   - Variant 1: Improve CTR (attention-grabbing, curiosity-driven)
   - Variant 2: Improve CVR (value prop, urgency, scarcity)
   - Variant 3: Reduce CPA (efficiency-focused, qualified traffic)
   - Variant 4: Increase ROAS (premium positioning, high-value offers)
   - Variant 5: Balanced approach (general improvement)
2. When `hasRichMetrics: false`, prompt falls back to original Epic 5 approach (semantic diversity)
3. Variants are meaningfully distinct and address identified weaknesses
4. All variants remain concise (max 30 chars for Google Ads)
5. Manual testing confirms strategic diversity across 10+ samples

**Technical Notes:**
- Explicitly instruct LLM to generate variants with different strategic angles
- Include performance context in prompt (current metrics + suggested improvement areas)
- Ensure variants don't all converge on same solution

**Estimated Effort:** 1-2 hours

---

### Story 7.4: Enhance Brainstorm System Prompt with Performance Coaching (Path D)

**As a** backend engineer,
**I want** to update the brainstorm system prompt to act as a performance-aware coach,
**so that** users receive contextual guidance during conversational ideation.

**Acceptance Criteria:**

1. System prompt defines AI as "performance marketing expert" when `hasRichMetrics: true`
2. AI proactively references performance metrics in conversation (e.g., "I notice your CTR is quite low at 0.9%. Let's focus on creating more compelling hooks.")
3. AI asks clarifying questions based on metrics (e.g., "Your conversions are strong, but CPA is high. Are you targeting premium customers or looking to expand reach?")
4. AI suggests headline ideas that address specific metric weaknesses
5. When `hasRichMetrics: false`, system prompt falls back to original Epic 6 approach (general brainstorm expert)
6. Conversation feels natural and performance-informed across multi-turn exchanges (test 5+ conversation flows)

**Technical Notes:**
- Update system prompt to include performance context upfront
- Include metric interpretation guidelines for AI (what's good/bad performance)
- Maintain conversational tone while being data-driven

**Estimated Effort:** 1-2 hours

---

## Dependencies

**Blocks:**
- None (enhances existing LLM functionality)

**Blocked By:**
- Epic 2 (Mock Data Infrastructure) - requires rich metrics in dataset
- Epic 5 (LLM Integration - Base) - requires base prompts and endpoints to be implemented
- Epic 6 (Brainstorm Feature) - requires brainstorm endpoint to be implemented

---

## Success Metrics

- LLM suggestions demonstrably address performance weaknesses (manual evaluation)
- Variants show clear strategic diversity when rich metrics available
- Brainstorm conversations reference performance data naturally
- API endpoints handle both rich and non-rich scenarios gracefully
- No increase in API latency (remains < 5s for suggestions/variants, < 2s stream start for brainstorm)

---

## Definition of Done

- [ ] API payloads updated to accept performance metrics
- [ ] Suggestion prompt (Path A) enhanced with performance analysis
- [ ] Variants prompt (Path C) generates performance-targeted diversity
- [ ] Brainstorm prompt (Path D) acts as performance coach
- [ ] Backward compatibility maintained (works without performance metrics)
- [ ] Manual testing confirms quality improvement with rich metrics (10+ test cases)
- [ ] API latency benchmarks met
- [ ] No errors when switching between rich/non-rich scenarios

---

## Risk Mitigation

**Primary Risk:** LLM suggestions become overly data-focused and lose creative quality.

**Mitigation:**
- Balance performance analysis with creative freedom in prompts
- Test suggestions for both data-driven relevance AND ad copy quality
- Include prompt instructions to maintain compelling, human-friendly language

**Rollback Plan:**
- Keep Epic 5/6 prompts unchanged initially
- Implement Epic 7 as conditional enhancements (toggled by `hasRichMetrics`)
- Can quickly disable rich metrics logic if quality degrades

---

## Notes

- This epic is OPTIONAL for MVP but highly valuable for demo
- Builds directly on Epic 5 & 6 (LLM integration already implemented)
- Primary work is prompt engineering + API payload updates (no major architectural changes)
- Can be implemented incrementally (Story 7.1 → 7.2 → 7.3 → 7.4)
- Stories 7.2-7.4 can be developed in parallel after 7.1 completes

---

## Integration Points

**Connects To:**
- Epic 2: Consumes rich metrics from mock data
- Epic 5, Story 5.2: Enhances suggestion prompt
- Epic 5, Story 5.3: Enhances variants prompt
- Epic 6, Story 6.1: Updates brainstorm endpoint to accept performance metrics
- Epic 6, Story 6.2: Enhances brainstorm system prompt

---

**Epic Owner:** Backend Engineer (LLM Integration Lead)
**Created:** 2025-11-05
**Last Updated:** 2025-11-05
