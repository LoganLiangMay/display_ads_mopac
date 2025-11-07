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

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Components | PascalCase | `BalanceSheetTable.tsx` |
| Hooks | camelCase with 'use' | `useAssets.ts` |
| Services | kebab-case.service.ts | `suggestions.service.ts` |
| Types | PascalCase | `Asset`, `Variant` |

---
