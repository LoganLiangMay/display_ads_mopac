# Components

This section identifies major logical components across the fullstack and defines their boundaries, responsibilities, and interfaces.

## Frontend Components

**BalanceSheetView**: Main landing screen with filterable/sortable table, pagination, and action buttons

**ReplacementActionPanel**: Screen 2A with split-panel layout showing underperformers and suggestions

**VariantGenerationPanel**: Screen 2B with split-panel showing high performers and generated variant cards

**AppContext**: Global state management via React Context API

**API Client Layer**: Typed wrapper functions for all backend endpoints

## Backend Components

**Assets Route Handler**: GET/DELETE /api/assets with filtering, sorting, pagination logic

**Suggestions Route Handler**: POST /api/suggestions orchestrating suggestion generation

**Variants Route Handler**: POST /api/generate-variants orchestrating OpenAI variant generation

**SuggestionsService**: Business logic for data-driven suggestions (sort by metric, de-duplicate)

**VariantsService**: Business logic for LLM variant generation (3 types: same-length, emotional, benefit-focused)

**OpenAIService**: Abstraction layer for OpenAI API calls with error handling

**MockDataStore**: In-memory storage providing database-like query interface

---
