# Coding Standards

## Critical Rules

- **Type Sharing**: Define types in `types/models.ts`, import everywhere
- **API Error Handling**: Use standard error handler middleware
- **Environment Variables**: Access via config objects only
- **State Updates**: Never mutate Context state directly
- **Service Layer**: Routes delegate to services
- **Mock Data Access**: Use MockDataStore functions only
- **No Hardcoded URLs**: Use env vars for API URLs
- **Async/Await**: Use async/await, not .then()/.catch()
- **Git Commits**: AI agents should NEVER use `git commit`. Always stage changes with `git add` and let the human commit.
- **Clean Code**: Remove unused code instead of commenting it out or hiding with underscore prefixes
- **Tailwind CSS**: Always use canonical class names (e.g., `shrink-0` not `flex-shrink-0`, `min-w-32` not `min-w-[8rem]`)

## Naming Conventions

### Components

Components follow PascalCase with descriptive suffixes indicating their purpose:

| Component Type | Convention | Example | Description |
|----------------|-----------|---------|-------------|
| **Pages** | `{Name}Page.tsx` | `BalanceSheetPage.tsx` | Top-level route components that represent full screens |
| **Panels** | `{Name}Panel.tsx` | `SuggestionsPanel.tsx`, `VariantsPanel.tsx` | Feature-specific UI sections within a page |
| **Modals** | `{Name}Modal.tsx` | `AdVariationModal.tsx`, `ApplyChangesModal.tsx` | Dialog/overlay components for user interactions |
| **Business Components** | `{Name}{Type}.tsx` | `BalanceSheetTable.tsx`, `SuggestionRow.tsx` | Domain-specific components with clear type suffix (Table, Row, Card, etc.) |
| **Shared Components** | `{Name}.tsx` (PascalCase) | `DateRangePicker.tsx`, `LoadingSpinner.tsx` | Reusable components used across features |
| **UI Components** | `{name}.tsx` (lowercase) | `button.tsx`, `dialog.tsx`, `input.tsx` | shadcn/ui base components in `components/ui/` |
| **Router Components** | `{Name}Router.tsx` | `AppRouter.tsx` | Routing logic components |

**Specificity Rule:** Prefer specific names over generic ones. Instead of `ActionButtons.tsx`, use `BalanceSheetActionButtons.tsx` if component is feature-specific.

### Flows

Flow names use camelCase with `Flow` suffix, representing multi-step workflows:

| Pattern | Example | Description |
|---------|---------|-------------|
| `{entity}{action}Flow` | `suggestionRequestFlow` | User requests suggestions for selected assets |
| `{entity}{action}Flow` | `assetReplacementFlow` | User approves replacement of assets |
| `{entity}{action}Flow` | `variantGenerationFlow` | User generates and selects variants |

**File Location:** `frontend/src/flows/` or inline in relevant service for simple flows.

### API Endpoints

API endpoints follow RESTful conventions:

| Pattern | HTTP Method | Example | Description |
|---------|------------|---------|-------------|
| `/api/{resource}` | GET | `/api/suggestions` | List or retrieve resources |
| `/api/{resource}/{id}` | GET | `/api/suggestions/123` | Get single resource by ID |
| `/api/{resource}` | POST | `/api/suggestions` | Create new resource or trigger action |
| `/api/{resource}/{action}` | POST | `/api/variants/generate` | Trigger specific action on resource |
| `/api/{resource}/{id}` | PUT | `/api/suggestions/123` | Update existing resource |
| `/api/{resource}/{id}` | DELETE | `/api/suggestions/123` | Delete resource |

**Naming Rules:**
- Resources are plural nouns: `suggestions`, `variants`, `assets`, `headlines`
- Actions are verbs: `generate`, `approve`, `delete`
- Use kebab-case for multi-word resources: `/api/ad-groups`

### Services

Services encapsulate business logic and follow consistent patterns:

| Service Type | Convention | Example | Description |
|--------------|-----------|---------|-------------|
| **Backend Services** | `{domain}.service.ts` (kebab-case) | `suggestions.service.ts`, `google-ads.service.ts` | Business logic services in `backend/src/services/` |
| **Frontend Services** | `{domain}.ts` or `{domain}Service.ts` | `api.ts`, `authService.ts` | Frontend utility services in `frontend/src/lib/` or `frontend/src/services/` |

**Example Backend Service:**
```typescript
// backend/src/services/suggestions.service.ts
export const SuggestionsService = {
  generateSuggestions: async (assetIds: string[]) => { ... },
  rankSuggestions: (suggestions: Suggestion[]) => { ... }
}
```

### Types and Interfaces

TypeScript types use PascalCase:

| Type Category | Convention | Example | Description |
|---------------|-----------|---------|-------------|
| **Domain Models** | PascalCase | `Asset`, `Variant`, `Suggestion` | Core business entities |
| **Props Types** | `{Component}Props` | `BalanceSheetTableProps` | Component prop type definitions |
| **State Types** | `{Name}State` | `AppState`, `FilterState` | State shape definitions |
| **API Response Types** | `{Resource}Response` | `SuggestionsResponse` | API response shapes |
| **Enum Types** | PascalCase | `AssetType`, `MetricType` | Enumeration types |

**File Location:**
- Shared types: `types/models.ts` (cross-cutting types used by frontend and backend)
- Domain-specific: `{domain}.types.ts` (e.g., `suggestions.types.ts`)

### Hooks

Custom React hooks use camelCase with `use` prefix:

| Pattern | Example | Description |
|---------|---------|-------------|
| `use{Entity}` | `useAssets`, `useSuggestions` | Data fetching hooks |
| `use{Action}` | `useFilterAssets`, `useSortAssets` | Action/utility hooks |
| `use{State}` | `useAppState`, `useFilterState` | State management hooks |

**File Location:** `frontend/src/hooks/{hookName}.ts`

### Utility Functions

Utility functions use camelCase:

| Pattern | Example | Description |
|---------|---------|-------------|
| `{verb}{noun}` | `calculateMetrics()`, `formatCurrency()` | Action-oriented utilities |
| `{verb}{adjective}{noun}` | `applyActiveFilters()`, `sortByMetric()` | Specific action utilities |

**File Location:** `frontend/src/utils/` or `backend/src/utils/`

### Files and Folders

| Element | Convention | Example |
|---------|-----------|---------|
| **React Components** | PascalCase | `BalanceSheetTable.tsx` |
| **TypeScript Files** | camelCase or kebab-case | `filterAssets.ts`, `api-client.ts` |
| **Config Files** | kebab-case | `vite.config.ts`, `tsconfig.json` |
| **Folders** | kebab-case | `balance-sheet/`, `api-client/` |

---
