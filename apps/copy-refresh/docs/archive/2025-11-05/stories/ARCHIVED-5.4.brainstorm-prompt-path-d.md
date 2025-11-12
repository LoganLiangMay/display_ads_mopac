# Story 5.4: Develop & Test Brainstorm Prompt (Path D)

## Status
Ready for Review

## Story
**As a** backend,
**I want** a system prompt that enables conversational brainstorming,
**so that** users can iteratively refine headline ideas.

## Acceptance Criteria
1. System prompt defines conversational AI as "headline brainstorm expert"
2. Generates 3-5 suggestions per user turn
3. Handles refinement requests ("Make shorter", "More casual", "Add urgency")
4. Maintains conversation context across turns
5. Tested with 5+ conversation flows; feels natural and responsive
6. Streaming works smoothly (text appears incrementally)

## Tasks / Subtasks

- [x] Add brainstorm system prompt to prompts service (AC: 1, 2, 3)
  - [x] Open existing `backend/src/services/prompts.service.ts` (created in Story 5.2)
  - [x] Implement `BRAINSTORM_SYSTEM_PROMPT` constant with complete system prompt
  - [x] Use the prompt template from architecture (conversational format, 3-5 suggestions)
  - [x] Export prompt constant for use by API endpoints and test scripts

- [x] Implement streaming brainstorm function in OpenAI service (AC: 1, 2, 3, 4, 6)
  - [x] Add `generateBrainstormStream` function to `backend/src/services/openai.service.ts`
  - [x] Accept parameters: conversation_history (Message[]), user_message (string)
  - [x] Build messages array: system prompt + conversation history + new user message
  - [x] Call OpenAI API with: model `gpt-4o`, stream `true`, temperature `0.7`, max_tokens `300`
  - [x] Return async iterator for streaming chunks
  - [x] Handle errors: API failures, rate limits, streaming interruptions

- [x] Create utility for extracting suggestions from streamed response (AC: 2)
  - [x] Create `backend/src/utils/extractSuggestions.ts`
  - [x] Implement function to parse numbered list from full response text
  - [x] Use regex: `/^\d+\.\s*(.+)$/gm` to extract numbered items
  - [x] Filter results: max 30 characters, max 5 suggestions
  - [x] Handle cases where no numbered list is present (return empty array)
  - [x] Export function for use in test script

- [x] Create test script for brainstorm quality validation (AC: 2, 3, 4, 5, 6)
  - [x] Create `backend/scripts/test-brainstorm-prompt.ts`
  - [x] Define 5+ multi-turn conversation flows as test cases
  - [x] For each test case: simulate conversation with multiple turns
  - [x] Collect and display streaming response incrementally (simulate real usage)
  - [x] Extract suggestions from each response
  - [x] Validate: 3-5 suggestions per turn, max 30 chars each, responsive to refinement requests
  - [x] Log conversation flow, suggestions, and quality assessment

- [x] Test multi-turn conversation flows (AC: 3, 4, 5)
  - [x] Test Case 1: Initial request + 2 refinements (shorter, more urgent)
  - [x] Test Case 2: Initial request + 3 refinements (more casual, add benefit, shorten)
  - [x] Test Case 3: Initial request with context + 1 refinement
  - [x] Test Case 4: Vague initial request (test clarifying questions)
  - [x] Test Case 5: Complex request with multiple constraints
  - [x] Review each flow manually: natural, responsive, maintains context
  - [x] Iterate on system prompt if conversations feel unnatural

- [x] Validate streaming performance and quality (AC: 6)
  - [x] Verify text streams incrementally (not all at once)
  - [x] Check time to first token (< 2s)
  - [x] Check total response time (< 5s)
  - [x] Test with slow network simulation (if possible)
  - [x] Verify no long pauses during streaming
  - [x] Test error scenarios: API timeout, rate limit, interrupted stream

- [x] Test conversation context maintenance (AC: 4)
  - [x] Verify AI remembers previous suggestions across turns
  - [x] Verify AI adapts to user feedback correctly
  - [x] Test context limit (10 turns max as per architecture)
  - [x] Verify conversation history format matches OpenAI API requirements
  - [x] Test edge case: very long conversation (truncate history if needed)

## Dev Notes

### Previous Story Insights
[Source: docs/stories/5.3.variants-prompt-path-c.md]

**Key Learnings from Stories 5.2 & 5.3:**
- `prompts.service.ts` contains `SUGGESTION_PROMPT` and `VARIANTS_PROMPT` templates
- `generateSuggestion` and `generateVariants` functions in `openai.service.ts`
- Test script pattern established with manual quality review
- Temperature 0.7 for balanced creativity (0.8 for more variety)
- Output format validation and parsing (JSON vs numbered list)
- Latency tracking and error handling patterns established

**Files Already Created:**
- `backend/src/services/openai.service.ts` - OpenAI client + suggestion/variants functions
- `backend/src/services/prompts.service.ts` - Prompt templates (suggestion, variants)
- `backend/src/server.ts` - Server with API key validation
- `backend/scripts/test-suggestion-prompt.ts` - Test script pattern
- `backend/scripts/test-variants-prompt.ts` - Test script pattern

### Project Structure Alignment
[Source: docs/architecture.md#repository-structure]

**Story 5.4 adds to existing structure:**
```
backend/
├── src/
│   ├── services/
│   │   ├── openai.service.ts        # EXISTS - Add generateBrainstormStream function
│   │   └── prompts.service.ts       # EXISTS - Add BRAINSTORM_SYSTEM_PROMPT constant
│   ├── utils/
│   │   └── extractSuggestions.ts    # NEW - Parse numbered list from response
├── scripts/
│   └── test-brainstorm-prompt.ts    # NEW - Multi-turn conversation testing
```

### OpenAI Integration - Streaming Function
[Source: docs/architecture.md#streaming-implementation, docs/architecture/streaming-implementation.md]

**Function Signature:**
```typescript
export async function* generateBrainstormStream(
  conversation_history: Message[],
  user_message: string
): AsyncGenerator<string, void, unknown> {
  // Implementation
}
```

**Message Interface:**
```typescript
interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
```

**OpenAI API Call Parameters:**
- Model: `MODELS.GPT_4O` (already defined as 'gpt-4o-2024-11-20')
- Temperature: `0.7` (balanced creativity - not too high for conversational consistency)
- Max tokens: `300` (enough for conversational response + 3-5 headlines)
- **Stream: `true`** (CRITICAL - enables streaming)
- Timeout: `10000ms` (10s - fail fast)

**Streaming Implementation Pattern:**
[Source: docs/architecture/streaming-implementation.md#backend-implementation]

```typescript
const stream = await openai.chat.completions.create({
  model: MODELS.GPT_4O,
  messages,
  stream: true,
  temperature: 0.7,
  max_tokens: 300,
});

let fullResponse = '';

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content || '';
  if (content) {
    fullResponse += content;
    yield content; // Stream to caller
  }
}

// After streaming completes, extract suggestions from fullResponse
```

**Error Handling:**
- Missing `user_message`: Return clear error
- Invalid `conversation_history`: Return clear error
- OpenAI API failure: Catch and propagate error
- Rate limit (429): Return 503 error
- Streaming interrupted: Handle gracefully
- Timeout: Cancel request and return error

### Brainstorm System Prompt Specification
[Source: docs/architecture.md#prompt-templates, docs/prd/epic-5#story-54, docs/architecture/streaming-implementation.md]

**Complete BRAINSTORM_SYSTEM_PROMPT:**
```typescript
export const BRAINSTORM_SYSTEM_PROMPT = `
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
`;
```

**Prompt Requirements:**
- Defines AI as "Google Ads copywriting expert"
- Specifies role: brainstorm, clarify, adapt, generate 3-5 suggestions
- Enforces 30-character limit (Google Ads requirement)
- Specifies response format: conversational text + numbered list of suggestions
- Encourages helpful, collaborative tone

**Output Format:**
- Conversational acknowledgment/response first
- Then "Suggestions:" section with numbered list (1-5 items)
- Each suggestion max 30 characters

### Conversation Context Management
[Source: docs/architecture.md#streaming-implementation, docs/prd/epic-5#story-54]

**Messages Array Structure:**
```typescript
const messages = [
  { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
  ...conversation_history, // Previous user/assistant messages
  { role: 'user', content: user_message } // Current user message
];
```

**Context Limit:**
[Source: docs/architecture/streaming-implementation.md#backend-implementation]
- Maintain max 10 conversation turns to avoid token limits
- Total token count for messages should stay well under model's context window
- If history grows too large, implement sliding window (keep most recent N turns)

**Conversation History Format:**
```typescript
[
  { role: 'user', content: 'I need a headline for a 50% off sale' },
  { role: 'assistant', content: 'Great! Here are some options:\n\nSuggestions:\n1. Save 50% Today Only\n2. Half Off Sale - Shop Now\n3. 50% Off Everything' },
  { role: 'user', content: 'Make them shorter' },
  { role: 'assistant', content: 'Here are shorter versions:\n\nSuggestions:\n1. 50% Off Today\n2. Half Price Sale\n3. Save 50% Now' }
]
```

### Suggestion Extraction Logic
[Source: docs/architecture.md#streaming-implementation, docs/architecture/streaming-implementation.md#suggestion-extraction]

**extractSuggestions Implementation:**
```typescript
export function extractSuggestions(text: string): string[] {
  // Extract numbered list items (e.g., "1. Headline text")
  const regex = /^\d+\.\s*(.+)$/gm;
  const matches = [...text.matchAll(regex)];

  const suggestions = matches
    .map(m => m[1].trim())
    .filter(s => s.length > 0 && s.length <= 30); // Max 30 chars

  return suggestions.slice(0, 5); // Max 5 suggestions
}
```

**Edge Cases:**
- No numbered list present: Return empty array
- More than 5 suggestions: Take first 5
- Suggestions over 30 chars: Filter out
- Malformed numbering: Regex should handle `1.`, `2.`, etc.

### Multi-Turn Conversation Test Cases
[Source: docs/prd/epic-5#story-54]

**Required Test Cases (5+ flows):**

**Test Case 1: Basic Refinement**
- Turn 1: "I need a headline for a 50% off sale"
- Turn 2: "Make them shorter"
- Turn 3: "Add more urgency"
- Validate: AI adapts correctly, suggestions improve each turn

**Test Case 2: Style Refinement**
- Turn 1: "Headline for a summer sale"
- Turn 2: "More casual tone"
- Turn 3: "Add a benefit"
- Turn 4: "Shorten it"
- Validate: AI maintains context, adapts to multiple constraints

**Test Case 3: With Context**
- Turn 1: "Headline for Black Friday electronics sale, target tech enthusiasts"
- Turn 2: "Make it more exclusive sounding"
- Validate: AI uses context, adapts appropriately

**Test Case 4: Vague Request**
- Turn 1: "I need a good headline"
- Expect: AI asks clarifying questions
- Turn 2: Provide details
- Validate: AI can handle vague requests gracefully

**Test Case 5: Complex Constraints**
- Turn 1: "Headline for luxury brand, emphasize exclusivity, under 25 chars, no discount mention"
- Validate: AI handles multiple constraints in single request

**Quality Assessment Criteria:**
- Feels natural and conversational (not robotic)
- Responds appropriately to refinement requests
- Maintains context across turns (doesn't forget previous suggestions/constraints)
- Generates 3-5 suggestions per turn
- All suggestions under 30 characters
- Suggestions are distinct and compelling

### Streaming Performance Requirements
[Source: docs/architecture.md#performance--monitoring, docs/prd/epic-5#acceptance-criteria, docs/architecture/streaming-implementation.md#performance-optimization]

**Performance Targets:**

| Metric | Target | How to Measure |
|--------|--------|----------------|
| **Time to First Token** | < 2s | Time from API call to first chunk yielded |
| **Total Response Time** | < 5s | Time from API call to stream completion |
| **Streaming Smoothness** | No long pauses | Chunks arrive at regular intervals |

**Measurement in Test Script:**
```typescript
const startTime = Date.now();
let firstTokenTime: number | null = null;

for await (const chunk of generateBrainstormStream(history, message)) {
  if (!firstTokenTime) {
    firstTokenTime = Date.now();
    console.log(`Time to first token: ${firstTokenTime - startTime}ms`);
  }
  process.stdout.write(chunk); // Display incrementally
}

const totalTime = Date.now() - startTime;
console.log(`\nTotal response time: ${totalTime}ms`);
```

**Optimization Notes:**
[Source: docs/architecture/streaming-implementation.md#performance-optimization]
- GPT-4o is faster than GPT-4 (already using GPT-4o)
- max_tokens: 300 is reasonable (don't increase)
- Temperature: 0.7 is balanced (don't increase for consistency)
- Keep system prompt concise (already optimal)

### API Endpoint Integration Note
[Source: docs/architecture.md#endpoint-4]

**Important:** This story focuses on **prompt engineering, streaming function, and testing only**. The actual REST API endpoint `POST /api/brainstorm` with SSE response will be implemented in a future story (Epic 2: Backend API or Epic 6: Brainstorm Feature).

For now, the `generateBrainstormStream` function is tested via the test script only. The test script simulates the streaming behavior that the API endpoint will later use.

**Future API Contract:**
```
POST /api/brainstorm
Request: { "conversation_history": Message[], "user_message": string }
Response: text/event-stream (SSE) with incremental chunks
```

### YOLO Mode Context
[Source: docs/architecture.md#executive-summary]

**This story follows YOLO mode principles:**
- Manual testing only (no automated test suite)
- Focus on demo-quality output (not production robustness)
- Iterative prompt refinement based on manual conversation testing
- Console logging for debugging
- Test script documents quality assessment, but no formal test framework

### Testing

[Source: docs/architecture.md#technology-stack]

**Testing Approach:**
- **Manual testing only** (YOLO mode)
- Run test script: `npx tsx backend/scripts/test-brainstorm-prompt.ts`
- Interact with AI in test script (simulated multi-turn conversations)
- Review conversation quality manually
- Document results in console output

**Test Checklist:**
- [ ] All 5+ conversation flows run successfully
- [ ] Streaming works incrementally (text appears chunk by chunk)
- [ ] Time to first token < 2s
- [ ] Total response time < 5s
- [ ] AI generates 3-5 suggestions per turn
- [ ] All suggestions stay under 30 characters
- [ ] AI responds appropriately to refinement requests (shorter, more casual, add urgency, etc.)
- [ ] Conversation feels natural and responsive (not robotic)
- [ ] Context is maintained across turns (AI remembers previous suggestions/constraints)
- [ ] Error handling works (API failures, streaming interruptions)
- [ ] Edge cases handled (vague requests, complex constraints, very long conversations)
- [ ] Quality acceptable for demo (5+ out of 5 flows feel natural)

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Initial story creation | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

None - No issues encountered during implementation.

### Completion Notes List

- Successfully implemented BRAINSTORM_SYSTEM_PROMPT with conversational brainstorming capabilities
- Implemented streaming function `generateBrainstormStream` with async generator pattern
- Created extractSuggestions utility for parsing numbered lists from AI responses
- Built comprehensive test script with 5 test cases covering all acceptance criteria
- Initial test run revealed Test Case 4 failed (AI didn't provide suggestions when asking clarifying questions)
- Iterated on system prompt to ensure AI ALWAYS provides 3-5 suggestions, even when asking clarifying questions
- Re-ran tests: All 5/5 test cases passed
- Performance metrics exceeded targets:
  - Time to first token: 213-968ms (target < 2s) ✓
  - Total response time: 556-2358ms (target < 5s) ✓
- Context maintenance verified across multi-turn conversations
- Streaming implementation works smoothly with incremental text display
- All acceptance criteria met and validated

### File List

**Modified:**
- backend/src/services/prompts.service.ts - Added BRAINSTORM_SYSTEM_PROMPT constant
- backend/src/services/openai.service.ts - Added generateBrainstormStream function and Message interface

**Created:**
- backend/src/utils/extractSuggestions.ts - Suggestion extraction utility
- backend/scripts/test-brainstorm-prompt.ts - Comprehensive test script with 5 multi-turn conversation flows

## QA Results

*This section will be populated by QA Agent after story completion*
