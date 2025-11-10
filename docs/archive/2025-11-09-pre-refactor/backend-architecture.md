# Backend Architecture

## Service Layer Pattern

Routes delegate to services:
- `routes/` - HTTP handlers (assets, suggestions, variants, changes)
- `services/` - Business logic (suggestions.service, variants.service, openai.service, deduplicate.service)
- `data/` - Mock data store (assets.json with 2,000 assets)
- `utils/` - Helpers (pagination, filters)
- `middleware/` - CORS, error handler

## Key Service Implementations

**SuggestionsService**: Pure data-driven suggestions by sorting assets by selected metric and de-duplicating

**VariantsService**: OpenAI integration generating 3 variants per asset with strategy-specific prompts

**OpenAIService**: Wrapper for OpenAI SDK v6 with error handling and retry logic

---
