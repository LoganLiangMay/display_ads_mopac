# Source Tree and File Organization

## Current File Organization

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.ts                       # API client wrapper
│   │   ├── components/
│   │   │   ├── balance-sheet/
│   │   │   │   ├── BalanceSheetView.tsx        # Main balance sheet container
│   │   │   │   └── BalanceSheetTable.tsx       # Asset table with filtering/sorting
│   │   │   ├── approval/                       # Approval flow modals
│   │   │   │   ├── AdVariationModal.tsx
│   │   │   │   ├── ApplyChangesModal.tsx
│   │   │   │   ├── DeleteConfirmationModal.tsx
│   │   │   │   └── OptimizationMetricModal.tsx
│   │   │   ├── variants/                       # Variant generation features
│   │   │   │   ├── VariantCard.tsx
│   │   │   │   ├── VariantGenerationPanel.tsx
│   │   │   │   └── VariantTable.tsx
│   │   │   ├── shared/                         # Shared UI components
│   │   │   │   ├── DateRangePicker.tsx
│   │   │   │   ├── LoadingSpinner.tsx
│   │   │   │   └── index.ts
│   │   │   ├── ui/                             # shadcn/ui components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── checkbox.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── popover.tsx
│   │   │   │   ├── radio.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── skeleton.tsx
│   │   │   │   ├── sonner.tsx
│   │   │   │   ├── table.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   └── tooltip.tsx
│   │   │   ├── ActionButtons.tsx               # Action button bar (pagination, bulk actions)
│   │   │   ├── AppRouter.tsx                   # Main routing component
│   │   │   ├── FilterBar.tsx                   # Filter controls
│   │   │   ├── FilterChip.tsx                  # Individual filter chip
│   │   │   ├── FilterConfigModal.tsx           # Filter configuration modal
│   │   │   ├── HighPerformersHeadlinesPanel.tsx
│   │   │   ├── HighPerformersPanel.tsx         # High performers view
│   │   │   ├── ReplacementPanel.tsx            # Replacement suggestion flow
│   │   │   ├── SelectedHeadlinesPanel.tsx      # Selected assets panel
│   │   │   ├── SuggestionRow.tsx               # Individual suggestion row
│   │   │   ├── SuggestionsPanel.tsx            # Suggestions table
│   │   │   └── VariantsPanel.tsx               # Variants selection panel
│   │   ├── contexts/
│   │   │   └── AppContext.tsx                  # Global state management
│   │   ├── data/
│   │   │   └── mockAssets.json                 # Mock data for development
│   │   ├── hooks/                              # Custom React hooks (empty)
│   │   ├── lib/
│   │   │   ├── constants.ts                    # App constants
│   │   │   └── utils.ts                        # Utility functions (cn helper)
│   │   ├── types/
│   │   │   └── index.ts                        # TypeScript type definitions
│   │   ├── utils/
│   │   │   ├── filterAssets.ts                 # Asset filtering logic
│   │   │   └── formatMetrics.ts                # Metric formatting utilities
│   │   ├── App.tsx                             # Root component
│   │   ├── main.tsx                            # App entry point
│   │   └── index.css / App.css                 # Global styles
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── cli/                                # CLI test scripts
│   │   │   ├── test-dedupe.ts
│   │   │   └── test-variants.ts
│   │   ├── data/                               # Mock data stores
│   │   │   ├── ad-contexts.json
│   │   │   ├── aggregated-assets.json
│   │   │   ├── assets.json                     # Main asset data (~2,000 assets)
│   │   │   └── headlines.json
│   │   ├── routes/
│   │   │   └── api.ts                          # All API routes (monolithic)
│   │   ├── services/                           # Business logic services
│   │   │   ├── ads.service.ts                  # Ad management
│   │   │   ├── assets.service.ts               # Asset operations
│   │   │   ├── batch-scoring.service.ts        # Batch semantic scoring
│   │   │   ├── embedding.service.ts            # Text embeddings (OpenAI)
│   │   │   ├── google-ads.service.ts           # Google Ads API integration
│   │   │   ├── headlines.service.ts            # Headline operations
│   │   │   ├── openai.service.ts               # OpenAI API calls (v6 SDK)
│   │   │   ├── pinecone.service.ts             # Vector database operations
│   │   │   ├── prompts.service.ts              # AI prompt management
│   │   │   ├── rag.service.ts                  # RAG (retrieval-augmented generation)
│   │   │   ├── semantic.service.ts             # Semantic search/scoring
│   │   │   ├── suggestions.service.ts          # Suggestion generation/ranking
│   │   │   └── variants.service.ts             # Variant generation
│   │   ├── scripts/                            # Utility scripts
│   │   │   ├── fix-calculated-metrics.ts
│   │   │   ├── migrate-to-pinecone.ts
│   │   │   ├── recreate-pinecone-index.ts
│   │   │   ├── test-*.ts                       # Various test scripts
│   │   │   ├── update-ad-groups.ts
│   │   │   └── update-pinecone-ad-groups.ts
│   │   ├── types/
│   │   │   └── index.ts                        # Backend TypeScript types
│   │   ├── utils/                              # Utility functions
│   │   │   ├── aggregate-assets.ts             # Asset aggregation logic
│   │   │   ├── deduplicate.ts                  # Deduplication utilities
│   │   │   ├── filters.ts                      # Filter utilities
│   │   │   ├── formatVariants.ts               # Variant formatting
│   │   │   ├── generate-ad-contexts.ts
│   │   │   ├── generate-aggregated-assets.ts
│   │   │   ├── generate-watch-assets.ts
│   │   │   ├── pagination.ts                   # Pagination helpers
│   │   │   ├── sorting.ts                      # Sorting utilities
│   │   │   └── validate-aggregated-assets.ts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts                 # Express error handler
│   │   ├── config.ts                           # Centralized config (env vars)
│   │   ├── server.ts                           # Express server setup
│   │   └── test-batch-scoring.ts               # Test file
│   └── package.json
│
└── docs/
    ├── prd/                                    # Product requirements (sharded)
    ├── architecture/                           # Architecture docs (sharded)
    ├── stories/                                # Story files
    └── qa/                                     # QA results
```

## Integration Guidelines

**File Naming:**
- React Components: PascalCase (e.g., `BalanceSheetTable.tsx`)
- API Routes: kebab-case (e.g., `suggestions.ts`)
- Services: kebab-case with `.service.ts` suffix
- Hooks: camelCase with `use` prefix

**Folder Organization:**
- Component grouping by feature (balance-sheet, replacement, variants)
- Shared components in `components/ui/`
- API routes: one file per endpoint group

---
