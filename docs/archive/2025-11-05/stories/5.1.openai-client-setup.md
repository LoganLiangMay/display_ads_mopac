# Story 5.1: Set Up OpenAI API Client

## Status
Ready for Review

## Story
**As a** backend,
**I want** to have a configured OpenAI client,
**so that** I can call the API from endpoints.

## Acceptance Criteria
1. OpenAI API key loaded from .env on startup
2. API key validated (not empty, correctly formatted)
3. Client configured to use GPT-4o (or specified model)
4. Error handling for invalid key
5. Can make test request and receive response

## Tasks / Subtasks

- [x] Install OpenAI SDK and configure environment (AC: 1, 2)
  - [x] Install OpenAI SDK v4.104.0+: `npm install openai`
  - [x] Create `.env.example` file with `OPENAI_API_KEY=sk-...` template
  - [x] Ensure `.env` is in `.gitignore`
  - [x] Install `dotenv` package: `npm install dotenv`

- [x] Create OpenAI service module (AC: 3, 4)
  - [x] Create file at `backend/src/services/openai.service.ts`
  - [x] Import OpenAI SDK and initialize client with API key from environment
  - [x] Configure client with model constants (GPT-4o)
  - [x] Export configured client instance
  - [x] Add error handling for missing or invalid API key

- [x] Add API key validation on server startup (AC: 2, 4)
  - [x] In `backend/src/server.ts`, validate API key exists before starting server
  - [x] Check API key format (starts with 'sk-', appropriate length)
  - [x] Log clear error message if validation fails
  - [x] Prevent server startup if API key is invalid

- [x] Create test script for OpenAI connection (AC: 5)
  - [x] Create `backend/scripts/test-openai.ts` script
  - [x] Import OpenAI service
  - [x] Make simple test request (e.g., chat completion)
  - [x] Log success/failure with response details
  - [x] Handle common errors (invalid key, network failure, rate limits)

- [x] Test the implementation (AC: 1-5)
  - [x] Run test script with valid API key
  - [x] Verify successful connection and response
  - [x] Test with invalid API key (should fail gracefully)
  - [x] Test with missing API key (should fail gracefully)
  - [x] Document test results

## Dev Notes

### Project Structure Alignment
[Source: docs/architecture.md#repository-structure]

The story implementation should follow this structure:
```
backend/
├── src/
│   ├── services/
│   │   └── openai.service.ts        # OpenAI client configuration
│   └── server.ts                    # Server entry point with validation
├── scripts/
│   └── test-openai.ts               # Test script for API validation
├── .env.example                     # Template for environment variables
└── .env                             # Actual API keys (git-ignored)
```

### Technology Stack
[Source: docs/architecture.md#technology-stack]

**Backend Stack:**
- **OpenAI SDK:** v4.70+ (use v4.104.0+ for latest features)
- **Node.js:** 18+ LTS
- **TypeScript:** 5.3+
- **dotenv:** Latest for environment configuration

### OpenAI Integration Details
[Source: docs/architecture.md#openai-integration]

**SDK Configuration Pattern:**
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const MODELS = {
  GPT_4O: 'gpt-4o-2024-11-20', // Latest GPT-4o
  GPT_4O_MINI: 'gpt-4o-mini',   // Fallback if budget-conscious
};

export const CONFIG = {
  temperature: 0.7,
  max_tokens: 100,
  timeout: 10000, // 10s
};
```

**Error Handling Requirements:**
[Source: docs/prd/epic-5-llm-integration-prompt-engineering.md#story-51]
- Invalid API key
- Network failures
- Rate limits
- Empty/missing API key

**API Key Format:**
- Must start with `sk-`
- Standard OpenAI key format
- Loaded from `process.env.OPENAI_API_KEY`

### Validation Best Practices
[Source: docs/architecture/validation-report.md#openai-node-sdk-v4104.0-validation]

**Official OpenAI SDK v4.104.0 Patterns:**
- Client initialization with `new OpenAI({ apiKey })` is current pattern
- TypeScript types fully supported
- Async/await for all API calls
- Stream support with `stream: true` parameter

**Environment Variables:**
[Source: docs/architecture/validation-report.md#security-validation]
- API keys stored in `.env` (never hardcoded)
- Use `dotenv` for environment variable loading
- `.gitignore` must include `.env`
- Provide `.env.example` as template

### Test Script Implementation
[Source: docs/prd/epic-5-llm-integration-prompt-engineering.md#story-51]

Create test script at `backend/scripts/test-openai.ts` that:
- Imports the OpenAI service
- Makes a simple test request
- Returns success/failure with clear messaging
- Tests error scenarios (invalid key, network issues)

Example command: `npx tsx backend/scripts/test-openai.ts`

### Server Startup Validation
[Source: docs/prd/epic-5-llm-integration-prompt-engineering.md#story-51]

Add validation in `backend/src/server.ts` on startup:
- Check `process.env.OPENAI_API_KEY` exists
- Validate format (not empty, starts with 'sk-')
- Log clear error and exit if validation fails
- Only start Express server after validation passes

### Security Considerations
[Source: docs/architecture.md#security-considerations]

**Minimal Security Measures for MVP:**
1. Store `OPENAI_API_KEY` in `.env` (never commit)
2. Include `.env` in `.gitignore`
3. Don't expose API key or stack traces to frontend
4. Basic input validation for prompts (handled in future stories)

### YOLO Mode Context
[Source: docs/architecture.md#executive-summary]

This is a **YOLO mode** project:
- No automated tests required
- Manual validation sufficient
- Focus on demo-quality output
- Console logging for debugging
- Local deployment only

### Testing

[Source: docs/architecture.md#technology-stack]

**Testing Approach:**
- **Manual testing only** (YOLO mode - no automated tests)
- Run test script to verify connection
- Test with valid and invalid API keys
- Verify error messages are clear and helpful

**Test Checklist:**
- [ ] Test script runs successfully with valid API key
- [ ] Test script fails gracefully with invalid API key
- [ ] Test script fails gracefully with missing API key
- [ ] Server startup validation works correctly
- [ ] Error messages are clear and actionable

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Initial story creation | Bob (Scrum Master) |
| 2025-11-04 | 1.1 | Story implementation completed - OpenAI client configured with validation and test script | James (Dev Agent) |

## Dev Agent Record

*This section will be populated by the development agent during implementation*

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

No debug log entries required. All tests passed on first implementation.

### Completion Notes List

- Successfully installed OpenAI SDK v6.8.0 (exceeds required v4.104.0+)
- Implemented robust API key validation with clear error messages
- Created test script with comprehensive error handling (401 unauthorized, 429 rate limits, network failures)
- Configured dotenv to load from project root (.env) to avoid duplication
- All acceptance criteria met and manually verified
- YOLO mode: Manual testing only, no automated test suite required

### File List

**Created:**
- `backend/src/services/openai.service.ts` - OpenAI client configuration and validation
- `backend/src/server.ts` - Server entry point with API key validation
- `backend/scripts/test-openai.ts` - Test script for API connection validation
- `backend/tsconfig.json` - TypeScript configuration
- `backend/package.json` - Dependencies and npm scripts
- `.env.example` - Environment variable template

**Modified:**
- `.gitignore` - Already contained .env (no changes needed)

## QA Results

*This section will be populated by QA Agent after story completion*
