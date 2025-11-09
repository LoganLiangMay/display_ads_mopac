# Key Architecture Decisions

## Critical Scope

1. **Recommendations Engine MOCKED**: Pure data-driven sorting (no LLM semantic matching until Epic 8)
2. **Variants Generation CORE MVP**: Full OpenAI integration with 3 variant types
3. **Testing YOLO**: Manual testing only (automated tests post-MVP)

## Patterns

- Client-Server with REST APIs
- Context API for state
- Service Layer Pattern
- Mock Data In-Memory
- No Authentication
- Local Dev Only

## Technology

- React 19 + Express 5
- Tailwind CSS v4
- OpenAI SDK v6
- TypeScript 5.9
- Vite 7
- shadcn/ui

---
