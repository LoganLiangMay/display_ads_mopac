# Epic 5: LLM Integration & Prompt Engineering

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** High (co-worker can start once Epic 3 components are in master)

---

## Epic Goal

Integrate OpenAI API and develop prompts that generate high-quality, contextually relevant headline suggestions across all paths (A/C/D). This epic focuses on prompt engineering, API integration, and quality validation.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. This epic is the **core AI functionality** that makes the tool valuable. Your co-worker will work on this in parallel with frontend development, integrating LLM calls into the components once they're pushed to master.

### What We're Building

- OpenAI API client configuration and error handling
- 3 distinct prompts: single suggestion (Path A), 5 variants (Path C), conversational brainstorm (Path D)
- Prompt templates with variable substitution (original headline, category, context)
- Quality validation process to ensure prompts generate useful headlines
- Performance optimization (token limits, temperature tuning)

### Technology Stack

- **LLM:** OpenAI GPT-4o (model: `gpt-4o-2024-11-20`)
- **SDK:** OpenAI Node SDK v4.104.0+
- **API Pattern:** Direct async/await calls (non-streaming for A/C, streaming for D)
- **Environment:** dotenv for API key management
- **Validation:** Manual testing with 10+ sample headlines per prompt

### Success Criteria

- OpenAI client configured and tested
- All 3 prompts generate high-quality, contextually relevant headlines
- Response times meet requirements (< 5s per request)
- Prompts tested with diverse input categories and styles
- Error handling for API failures, rate limits, invalid keys
- Token usage optimized (max_tokens limits prevent cost overruns)

---

## Stories

### Story 5.1: Set Up OpenAI API Client

**As a** backend,
**I want** to have a configured OpenAI client,
**so that** I can call the API from endpoints.

**Acceptance Criteria:**

1. OpenAI API key loaded from .env on startup
2. API key validated (not empty, correctly formatted)
3. Client configured to use GPT-4o (or specified model)
4. Error handling for invalid key
5. Can make test request and receive response

**Technical Notes:**

- Install OpenAI SDK: `npm install openai`
- Create `.env` file with `OPENAI_API_KEY=sk-...`
- Initialize client in `backend/utils/openai.ts`:
  ```typescript
  import OpenAI from 'openai';

  export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  ```
- Add validation on server startup to check API key exists
- Create test script to verify API connection:
  ```bash
  node scripts/test-openai.js
  ```
- Handle errors: invalid key, network failures, rate limits
- See `docs/architecture/validation-report.md` for OpenAI SDK best practices

**Estimated Effort:** 1 hour

---

### Story 5.2: Develop & Test Suggestion Prompt (Path A)

**As a** backend,
**I want** a prompt that generates contextually relevant replacement headlines,
**so that** users trust the AI suggestions.

**Acceptance Criteria:**

1. Prompt accepts: original headline, category, context
2. Generates 1 headline that is:
   - Semantically related to original (same ad intent)
   - Concise (max 30 chars for Google Ads format)
   - Compelling and distinct from original
3. Tested with 10+ sample headlines; quality acceptable for demo
4. Response latency < 5s

**Technical Notes:**

- Create system prompt that defines the task clearly
- Use GPT-4o with parameters: `temperature: 0.7`, `max_tokens: 100`
- Prompt template:
  ```
  You are an expert Google Ads copywriter specializing in improving underperforming headlines.

  Original headline: "{original_headline}"
  Category: "{category}"
  Context: "{context}"

  Generate ONE improved headline that:
  - Maintains the same ad intent and category
  - Is more compelling and likely to increase click-through rate
  - Is under 30 characters
  - Uses clear, benefit-focused language

  Return only the headline text, no explanations.
  ```
- Test with diverse categories: CTA, Offer, Urgency, Social Proof, Value
- Validate output format (single line, no extra text)
- Handle edge cases: very short headlines, special characters

**Sample Test Cases:**
```
Original: "Buy Now Save Big" (CTA)
Expected: "Save 50% Today Only" or similar

Original: "Free Shipping" (Offer)
Expected: "Free Shipping on All Orders" or similar
```

**Estimated Effort:** 3-4 hours (includes testing and iteration)

---

### Story 5.3: Develop & Test Variants Prompt (Path C)

**As a** backend,
**I want** a prompt that generates 5 diverse alternative headlines,
**so that** users have multiple options to choose from.

**Acceptance Criteria:**

1. Prompt accepts: original headline
2. Generates 5 headlines that are:
   - All distinct from each other
   - Semantically related to original
   - Concise (max 30 chars)
   - Diverse in approach (e.g., different tones, angles)
3. Tested with 10+ samples; no duplicates, good variety
4. Response latency < 5s

**Technical Notes:**

- Use GPT-4o with higher temperature for variety: `temperature: 0.8`, `max_tokens: 150`
- Prompt template:
  ```
  You are an expert Google Ads copywriter specializing in A/B testing.

  Original headline: "{original_headline}"

  Generate 5 DISTINCT alternative headlines that:
  - Each explores a different angle or tone (urgency, value, social proof, etc.)
  - All are under 30 characters
  - All maintain relevance to the original intent
  - None are identical or too similar to each other

  Return the headlines as a numbered list (1-5), one per line, no extra text.
  ```
- Parse response into array of 5 strings
- Validate: exactly 5 variants, all unique, all under 30 chars
- Test variety: check that variants explore different angles
- Handle malformed responses (retry or use fallback)

**Sample Test Case:**
```
Original: "Limited Time Offer"

Expected variants:
1. "Act Now - Ends Soon"
2. "Save Big Today Only"
3. "Exclusive Deal Inside"
4. "Don't Miss Out - Shop Now"
5. "Flash Sale - 24hrs Left"
```

**Estimated Effort:** 3-4 hours (includes testing and iteration)

---

### Story 5.4: Develop & Test Brainstorm Prompt (Path D)

**As a** backend,
**I want** a system prompt that enables conversational brainstorming,
**so that** users can iteratively refine headline ideas.

**Acceptance Criteria:**

1. System prompt defines conversational AI as "headline brainstorm expert"
2. Generates 3-5 suggestions per user turn
3. Handles refinement requests ("Make shorter", "More casual", "Add urgency")
4. Maintains conversation context across turns
5. Tested with 5+ conversation flows; feels natural and responsive
6. Streaming works smoothly (text appears incrementally)

**Technical Notes:**

- Use GPT-4o with streaming: `stream: true`, `temperature: 0.7`, `max_tokens: 300`
- System prompt:
  ```
  You are a Google Ads copywriting expert helping a marketer brainstorm high-performing headlines.

  Your role:
  - Ask clarifying questions to understand the user's goals
  - Generate 3-5 headline suggestions per response
  - Adapt based on user feedback (e.g., "Make it shorter", "More urgent")
  - Keep headlines under 30 characters
  - Maintain a helpful, collaborative tone

  Format your response as:
  [Your conversational response]

  Suggestions:
  1. [Headline 1]
  2. [Headline 2]
  3. [Headline 3]
  ```
- Maintain conversation_history: `[{role: 'system', content: ...}, {role: 'user', content: ...}, {role: 'assistant', content: ...}]`
- Extract suggestions from response (parse numbered list after "Suggestions:")
- Test multi-turn conversations:
  - User: "I need a headline for a 50% off sale"
  - AI: "[Response with 3 suggestions]"
  - User: "Make them shorter"
  - AI: "[Refined suggestions]"
- Validate streaming: chunks arrive incrementally, no long pauses

**Estimated Effort:** 4-5 hours (includes multi-turn testing)

---

## Dependencies

**Blocks:**
- Epic 2 (Backend API) - endpoints need prompts to call OpenAI
- Epic 4 (Flow Logic) - suggestion fetching uses these prompts
- Epic 6 (Brainstorm Feature) - chat uses conversational prompt

**Blocked By:**
- None (can start immediately once OpenAI API key is available)

**Works In Parallel With:**
- Epic 3 (Frontend Components) - can develop prompts while UI is being built
- Once Epic 3 is pushed to master, integrate prompts into API endpoints

---

## Risk Mitigation

**Primary Risk:** Prompts generate low-quality or irrelevant headlines, reducing demo impact.

**Mitigation:**
- Iterative testing with 10+ sample headlines per prompt
- Review samples with product/marketing team before finalizing
- Use higher-quality model (GPT-4o) instead of GPT-3.5
- Add input sanitization to prevent prompt injection
- Implement retry logic for malformed responses
- Log all prompts/responses for quality review

**Secondary Risk:** OpenAI API rate limits or costs exceed budget.

**Mitigation:**
- Set max_tokens limits to control response length
- Implement request caching for identical inputs (optional)
- Monitor API usage via OpenAI dashboard
- Add rate limiting middleware if needed
- Use environment variable to switch between models (GPT-4o vs GPT-3.5-turbo)

**Rollback Plan:**
- If prompts underperform, use hardcoded suggestions as fallback
- Implement feature flag to disable LLM calls during demo if API fails
- Prepare backup demo data with pre-generated suggestions

---

## Definition of Done

- [ ] OpenAI client configured and validated
- [ ] API key loaded from .env and tested
- [ ] Suggestion prompt (Path A) generates high-quality single headlines
- [ ] Variants prompt (Path C) generates 5 diverse alternatives
- [ ] Brainstorm prompt (Path D) enables multi-turn conversations
- [ ] All prompts tested with 10+ diverse samples
- [ ] Response latency meets requirements (< 5s)
- [ ] Streaming works smoothly for Path D
- [ ] Error handling in place for API failures
- [ ] Token usage optimized (max_tokens limits set)
- [ ] Prompts reviewed and approved by product/marketing
- [ ] Integration with API endpoints complete
- [ ] Manual testing confirms quality acceptable for demo

---

## Integration Points

**Connects To:**
- Epic 2, Story 2.3: POST /api/suggestions uses Path A prompt
- Epic 2, Story 2.4: POST /api/variants uses Path C prompt
- Epic 2, Story 2.5: POST /api/brainstorm uses Path D prompt
- Epic 4, Story 4.3: Suggestion fetching calls these endpoints
- Epic 6: Streaming implementation uses Path D prompt

---

## Prompt Testing Checklist

Before marking each story complete, validate prompts with these test cases:

### Path A (Suggestion) Test Cases:
- [ ] Short headline (< 15 chars): "Buy Now"
- [ ] Medium headline (15-25 chars): "Limited Time Offer"
- [ ] Long headline (25-30 chars): "Save Big on Your Next Purchase"
- [ ] CTA category: "Shop Today"
- [ ] Offer category: "Free Shipping"
- [ ] Urgency category: "Ends Tonight"
- [ ] Social Proof category: "Join 10K+ Customers"
- [ ] Value category: "Best Price Guarantee"

### Path C (Variants) Test Cases:
- [ ] Generic headline: "Sale Now On"
- [ ] Specific headline: "50% Off All Shoes"
- [ ] Branded headline: "Nike - Just Do It"
- [ ] Verify all 5 variants are distinct
- [ ] Verify variety in tone/angle

### Path D (Brainstorm) Test Cases:
- [ ] Initial brainstorm request: "I need a headline for a Black Friday sale"
- [ ] Refinement: "Make them shorter"
- [ ] Refinement: "Add more urgency"
- [ ] Refinement: "More casual tone"
- [ ] Multi-turn conversation (3+ turns)

---

## Notes

- This is a greenfield project, no existing prompts to migrate
- YOLO mode: no automated testing, manual validation sufficient
- Focus on demo-quality output, not production-grade robustness
- Iterate quickly based on manual testing feedback
- See `docs/architecture/validation-report.md` for OpenAI SDK v4.104.0 patterns
- GPT-4o model ID: `gpt-4o-2024-11-20` (or use alias `gpt-4o`)
- Temperature tuning: 0.7 for balanced creativity, 0.8 for more variety

---

**Epic Owner:** Backend Engineer (co-worker)
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
**Priority:** High - Can start once Epic 3 components are in master
