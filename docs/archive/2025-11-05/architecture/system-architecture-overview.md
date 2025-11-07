# System Architecture Overview

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         React Frontend (localhost:5173)                │ │
│  │                                                         │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │ │
│  │  │ Low-Performers│  │ Replacement  │  │ Brainstorm  │ │ │
│  │  │    Table     │→ │    Panel     │→ │    Chat     │ │ │
│  │  └──────────────┘  └──────────────┘  └─────────────┘ │ │
│  │                                                         │ │
│  │              React Context (Global State)              │ │
│  └─────────────────────┬───────────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────────┘
                         │ HTTP/REST + SSE
                         ↓
┌─────────────────────────────────────────────────────────────┐
│              Express Backend (localhost:3001)                │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                   API Endpoints                         │ │
│  │  GET  /api/headlines                                   │ │
│  │  POST /api/suggestions    (Path A)                     │ │
│  │  POST /api/variants       (Path C)                     │ │
│  │  POST /api/brainstorm     (Path D - SSE streaming)     │ │
│  └─────────────────────┬──────────────────────────────────┘ │
│                        │                                     │
│  ┌─────────────────────┴──────────────────────────────────┐ │
│  │              Business Logic Layer                       │ │
│  │  - Prompt Engineering                                   │ │
│  │  - Data Filtering & Validation                          │ │
│  │  - Error Handling                                       │ │
│  └─────────────────────┬──────────────────────────────────┘ │
│                        │                                     │
│  ┌─────────────────────┴──────────────────────────────────┐ │
│  │              Data Layer                                 │ │
│  │  headlines.json (1000 mock records, in-memory)          │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────────┘
                         │ HTTPS
                         ↓
                  ┌─────────────────┐
                  │   OpenAI API    │
                  │   GPT-4o        │
                  └─────────────────┘
```

## Data Flow

### Path A: Apply Suggested Replacement
```
User selects loser → Backend generates 1 suggestion → User clicks Apply → Confirmation
```

### Path B: Create Test
```
User selects loser → Backend generates 1 suggestion → User clicks Create Test → Confirmation
```

### Path C: Generate Variants
```
User clicks "Generate Variants" → Backend returns 5 options → User selects one → Apply/Test
```

### Path D: Brainstorm from Scratch
```
User clicks "Brainstorm" → Chat modal opens → User describes need → AI streams response →
Suggestions extracted → User refines or selects → Apply/Test
```

---
