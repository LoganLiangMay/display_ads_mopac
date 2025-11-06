# Technical Architecture Document
## Marin Software - Ad Copy Optimization Tool

**Version:** 1.0
**Date:** 2025-11-04
**Status:** Ready for Implementation
**Sprint Duration:** 12-20 hours
**Launch Target:** 2025-11-05

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture Overview](#system-architecture-overview)
3. [Technology Stack](#technology-stack)
4. [Repository Structure](#repository-structure)
5. [Component Architecture](#component-architecture)
6. [API Specifications](#api-specifications)
7. [State Management Strategy](#state-management-strategy)
8. [OpenAI Integration](#openai-integration)
9. [Mock Data Schema & Generation](#mock-data-schema--generation)
10. [Deployment Strategy](#deployment-strategy)
11. [Performance & Monitoring](#performance--monitoring)
12. [Security Considerations](#security-considerations)
13. [Development Workflow](#development-workflow)

---

## Executive Summary

This document defines the complete technical architecture for the Ad Copy Optimization Tool, a React + Express + OpenAI application that helps marketers identify low-performing ad headlines and generate AI-powered replacements through multiple optimization paths.

**Key Architectural Decisions:**
- **Monorepo structure** with separate frontend/backend directories
- **REST API** architecture (no GraphQL, no microservices)
- **React 18+ with TypeScript** for type safety and modern patterns
- **Express.js** backend with OpenAI SDK integration
- **Server-Sent Events (SSE)** for streaming chat responses
- **React Context API** for lightweight state management
- **shadcn/ui + Tailwind CSS** for rapid UI development
- **YOLO mode**: No tests, manual QA only, local deployment

---

## System Architecture Overview

### High-Level Architecture Diagram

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
│  │  headlines.json (2000 mock records, in-memory)          │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┼─────────────────────────────────────┘
                         │ HTTPS
                         ↓
                  ┌─────────────────┐
                  │   OpenAI API    │
                  │   GPT-4o        │
                  └─────────────────┘
```

### Data Flow

#### Path A: Apply Suggested Replacement
```
User selects loser → Backend generates 1 suggestion → User clicks Apply → Confirmation
```

#### Path B: Create Test
```
User selects loser → Backend generates 1 suggestion → User clicks Create Test → Confirmation
```

#### Path C: Generate Variants
```
User clicks "Generate Variants" → Backend returns 5 options → User selects one → Apply/Test
```

#### Path D: Brainstorm from Scratch
```
User clicks "Brainstorm" → Chat modal opens → User describes need → AI streams response →
Suggestions extracted → User refines or selects → Apply/Test
```

---

## Technology Stack

### Frontend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3+ | UI framework |
| **TypeScript** | 5.3+ | Type safety |
| **Vite** | 5.0+ | Build tool & dev server |
| **Tailwind CSS** | 3.4+ | Utility-first styling |
| **shadcn/ui** | Latest | Pre-built accessible components |
| **React Context API** | Built-in | State management |
| **Fetch API** | Native | HTTP client |
| **EventSource API** | Native | SSE streaming for chat |

**Rationale:**
- **Vite** chosen over Create React App for faster dev server and modern build tooling
- **shadcn/ui** preferred over Material-UI for smaller bundle size and better Tailwind integration
- **React Context** sufficient for this MVP scope (no Redux/Zustand needed)
- **Native Fetch/EventSource** to avoid dependency bloat

### Backend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ LTS | Runtime |
| **Express.js** | 4.18+ | Web framework |
| **TypeScript** | 5.3+ | Type safety |
| **OpenAI SDK** | 4.70+ | LLM integration |
| **dotenv** | Latest | Environment config |
| **cors** | Latest | Cross-origin requests |
| **tsx** | Latest | TypeScript execution (dev) |

**Rationale:**
- **Express** chosen for simplicity and widespread familiarity
- **OpenAI SDK v4.x** for native streaming support and type safety
- **tsx** for development (no build step needed in YOLO mode)

### Development Tools

| Tool | Purpose |
|------|---------|
| **ESLint** | Code quality (minimal config) |
| **Prettier** | Code formatting |
| **Concurrently** | Run frontend + backend simultaneously |

---

## Repository Structure

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LowPerformersTable.tsx
│   │   │   ├── ReplacementPanel.tsx
│   │   │   ├── BrainstormChat.tsx
│   │   │   ├── ConfirmationModal.tsx
│   │   │   └── ui/                      # shadcn/ui components
│   │   ├── contexts/
│   │   │   └── AppContext.tsx           # Global state
│   │   ├── hooks/
│   │   │   ├── useHeadlines.ts
│   │   │   ├── useSuggestions.ts
│   │   │   └── useBrainstorm.ts
│   │   ├── types/
│   │   │   └── index.ts                 # TypeScript types
│   │   ├── api/
│   │   │   └── client.ts                # API utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── api.ts                   # All API endpoints
│   │   ├── services/
│   │   │   ├── openai.service.ts        # OpenAI integration
│   │   │   ├── headlines.service.ts     # Data operations
│   │   │   └── prompts.service.ts       # Prompt templates
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts
│   │   ├── data/
│   │   │   └── headlines.json           # 2000 mock headlines (50% with rich metrics)
│   │   └── server.ts                    # Express app
│   ├── scripts/
│   │   └── generateMockData.ts          # Data generation script
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── docs/
│   ├── prd/
│   ├── architecture.md                  # This file
│   └── architecture/
│       ├── api-specs.md                 # Detailed API contracts
│       ├── component-hierarchy.md       # React component tree
│       ├── state-management.md          # Context API patterns
│       └── streaming-implementation.md  # SSE details
│
├── .gitignore
├── package.json                         # Root workspace config
└── README.md
```

**Key Structure Decisions:**
- **Monorepo** with separate `frontend/` and `backend/` directories
- **Shared types** can be symlinked or duplicated (keep simple for MVP)
- **Scripts** directory for one-off utilities (mock data generation)
- **Detailed architecture docs** in `docs/architecture/` for reference

---

## Component Architecture

### Frontend Component Hierarchy

```
App (AppContext.Provider)
├── StepNavigation (Step indicator)
├── Step 2: LowPerformersTable
│   ├── DataTable (shadcn/ui)
│   ├── Checkbox (multi-select)
│   ├── LoadingSpinner
│   └── NextButton
│
├── Step 3: ReplacementPanel
│   ├── SelectedLosersPanel (read-only)
│   ├── SuggestionsPanel
│   │   ├── SuggestionRow (Original | Suggested)
│   │   └── LoadingSpinner
│   ├── ActionButtons
│   │   ├── ApplyButton
│   │   ├── CreateTestButton
│   │   ├── GenerateVariantsButton
│   │   └── BrainstormButton
│   └── VariantsList (conditional, Path C)
│
├── BrainstormChat (Modal, Path D)
│   ├── ChatHistory
│   │   ├── UserMessage
│   │   └── AIMessage (streaming)
│   ├── ChatInput
│   ├── SuggestionsList
│   └── DoneButton
│
└── ConfirmationModal (Step 4)
    ├── SuccessMessage
    └── ContinueButton
```

### Component Responsibilities

#### `LowPerformersTable.tsx`
- **Purpose:** Display low-performing headlines with multi-select
- **Props:** `headlines: Headline[]`, `onSelect: (ids: string[]) => void`, `selectedIds: string[]`
- **State:** Local checkbox state synced with AppContext
- **API Calls:** Fetches `GET /api/headlines?filter=low_performers` on mount

#### `ReplacementPanel.tsx`
- **Purpose:** Show suggestions for selected headlines and action buttons
- **Props:** `selectedHeadlines: Headline[]`
- **State:** Suggestions array, loading states, active path (A/B/C/D)
- **API Calls:**
  - `POST /api/suggestions` (one per selected headline, parallel)
  - `POST /api/variants` (on Generate Variants click)

#### `BrainstormChat.tsx`
- **Purpose:** Conversational chat interface with streaming
- **Props:** `originalHeadline: Headline`, `onClose: () => void`, `onApply: (suggestion: string) => void`
- **State:** Conversation history, streaming message buffer, suggestions list
- **API Calls:** `POST /api/brainstorm` (SSE streaming)

#### `ConfirmationModal.tsx`
- **Purpose:** Show success message after Apply or Create Test
- **Props:** `action: 'apply' | 'test'`, `headline: string`, `onClose: () => void`
- **State:** None (stateless presentation)

---

## API Specifications

### Base URL
```
http://localhost:3001/api
```

### Authentication
None required (internal tool, YOLO mode)

### Error Response Format
```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {} // Optional debugging info
}
```

---

### Endpoint 1: Get Headlines

**Endpoint:** `GET /api/headlines`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `filter` | string | No | `all` | Filter type: `all`, `low_performers`, `high_performers` |
| `limit` | number | No | `2000` | Max results |

**Request Example:**
```bash
GET /api/headlines?filter=low_performers&limit=50
```

**Response (200 OK):**
```json
{
  "headlines": [
    {
      "id": "hl_001",
      "text": "Buy Now and Save 20%",
      "impressions": 1250,
      "impression_opportunities": 3125,
      "efficiency_metric": 40.0,
      "category": "Offer"
    }
  ],
  "count": 50,
  "filter": "low_performers"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid filter parameter
- `500 Internal Server Error`: Data loading failure

**Implementation Notes:**
- Low performers: `efficiency_metric < 60%`
- High performers: `efficiency_metric > 80%`
- Sort by `efficiency_metric` ascending (worst first) for low performers
- Load from `backend/src/data/headlines.json` (in-memory cache)

---

### Endpoint 2: Generate Suggestion

**Endpoint:** `POST /api/suggestions`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "category": "Offer",
  "context": "Black Friday sale for electronics" // Optional
}
```

**Response (200 OK):**
```json
{
  "suggestion": "Black Friday Deal: Save 20% on Electronics Today",
  "latency_ms": 2341
}
```

**Error Responses:**
- `400 Bad Request`: Missing `original_headline`
- `500 Internal Server Error`: OpenAI API failure
- `503 Service Unavailable`: OpenAI rate limit

**Implementation Notes:**
- Use OpenAI `gpt-4o` model
- Temperature: `0.7` (balance creativity & relevance)
- Max tokens: `50` (headlines are short)
- Prompt template in `backend/src/services/prompts.service.ts`
- Timeout: 10s (fail fast)

**Sample Prompt:**
```
You are an expert Google Ads copywriter. Generate ONE improved headline that:
- Is semantically related to: "{original_headline}"
- Fits the category: {category}
- Is max 30 characters
- Is compelling and distinct
- Uses proven ad copy techniques

Context: {context}

Output only the headline text, no explanation.
```

---

### Endpoint 3: Generate Variants

**Endpoint:** `POST /api/variants`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "variants_count": 5
}
```

**Response (200 OK):**
```json
{
  "variants": [
    "Save 20% Today Only – Shop Now",
    "Limited Time: 20% Off Your Order",
    "Exclusive Deal: 20% Savings Inside",
    "Shop Smart, Save 20% – Act Fast",
    "Your 20% Discount Awaits – Click Here"
  ],
  "latency_ms": 3210
}
```

**Error Responses:**
- `400 Bad Request`: Invalid `variants_count` (must be 1-10)
- `500 Internal Server Error`: OpenAI API failure

**Implementation Notes:**
- Generate all 5 variants in single API call (more efficient than 5 separate calls)
- Use `n=5` parameter in OpenAI API or structure prompt to return JSON array
- Ensure variants are distinct (deduplicate if needed)
- Temperature: `0.9` (higher for diversity)

**Sample Prompt:**
```
Generate 5 distinct Google Ads headlines inspired by: "{original_headline}"

Requirements:
- All max 30 characters
- All semantically related but with different angles (urgency, value, exclusivity, etc.)
- No duplicates
- Compelling and click-worthy

Output as JSON array: ["variant1", "variant2", ...]
```

---

### Endpoint 4: Brainstorm (Streaming)

**Endpoint:** `POST /api/brainstorm`

**Request Body:**
```json
{
  "conversation_history": [
    {"role": "user", "content": "I need a headline for a summer sale"},
    {"role": "assistant", "content": "Great! Here are 3 options..."}
  ],
  "user_message": "Make them shorter and more urgent"
}
```

**Response (Server-Sent Events):**

Stream format:
```
event: message
data: {"type": "text", "content": "Here are "}

event: message
data: {"type": "text", "content": "shorter, urgent "}

event: message
data: {"type": "text", "content": "options:\n\n"}

event: suggestions
data: {"suggestions": ["Summer Sale Ends Soon!", "Last Chance: Save Big", "Hurry – Sale Ends Today"]}

event: done
data: {}
```

**Error Responses:**
- `400 Bad Request`: Malformed conversation history
- `500 Internal Server Error`: OpenAI streaming error

**Implementation Notes:**
- Use `text/event-stream` content type
- OpenAI SDK streaming with `stream: true`
- Parse suggestions from AI response (regex or structured output)
- Maintain conversation context (max 10 turns to avoid token limits)
- Streaming starts within 2s, completes within 5s total

**Frontend EventSource Example:**
```typescript
const eventSource = new EventSource('/api/brainstorm', {
  method: 'POST',
  body: JSON.stringify({ conversation_history, user_message })
});

eventSource.addEventListener('message', (e) => {
  const data = JSON.parse(e.data);
  if (data.type === 'text') {
    appendToChat(data.content);
  }
});

eventSource.addEventListener('suggestions', (e) => {
  const { suggestions } = JSON.parse(e.data);
  displaySuggestions(suggestions);
});

eventSource.addEventListener('done', () => {
  eventSource.close();
});
```

**System Prompt for Brainstorm:**
```
You are an expert Google Ads headline brainstorming assistant.

Your role:
- Help users iteratively refine headline ideas through conversation
- Generate 3-5 headline suggestions per response
- Respond to feedback like "shorter", "more casual", "add urgency"
- Maintain context across conversation turns
- Keep headlines max 30 characters

Format:
- First, respond conversationally to the user's request
- Then output suggestions as a list

Example:
"Absolutely! Here are shorter, more urgent options:

1. Summer Sale Ends Soon!
2. Last Day – Save Big
3. Hurry – Sale Ends Today"
```

---

## State Management Strategy

### React Context Structure

We use **React Context API** for global state (sufficient for MVP scope).

**File:** `frontend/src/contexts/AppContext.tsx`

```typescript
interface AppState {
  // Step navigation
  currentStep: 2 | 3 | 4;

  // Headlines data
  headlines: Headline[];
  selectedHeadlineIds: string[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>; // headlineId -> variants

  // Brainstorm (Path D)
  brainstormHistory: Message[];
  activeBrainstormHeadlineId: string | null;

  // UI state
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}

interface AppActions {
  // Navigation
  goToStep: (step: 2 | 3 | 4) => void;

  // Headlines
  setHeadlines: (headlines: Headline[]) => void;
  toggleHeadlineSelection: (id: string) => void;

  // Suggestions
  setSuggestion: (headlineId: string, suggestion: string) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;

  // Variants
  setVariants: (headlineId: string, variants: string[]) => void;

  // Brainstorm
  addBrainstormMessage: (message: Message) => void;
  clearBrainstormHistory: () => void;

  // Modals
  openConfirmationModal: (action: 'apply' | 'test', headline: string) => void;
  closeConfirmationModal: () => void;
}

type AppContextType = AppState & AppActions;
```

### Context Provider Setup

```typescript
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const actions = useMemo(() => ({
    goToStep: (step: 2 | 3 | 4) => dispatch({ type: 'SET_STEP', payload: step }),
    toggleHeadlineSelection: (id: string) => dispatch({ type: 'TOGGLE_SELECTION', payload: id }),
    // ... other actions
  }), []);

  return (
    <AppContext.Provider value={{ ...state, ...actions }}>
      {children}
    </AppContext.Provider>
  );
}
```

### State Persistence

**YOLO Mode:** No localStorage or backend persistence needed. State is ephemeral (resets on page refresh).

If persistence is added later:
- Use `localStorage` for selections
- Debounce writes (avoid excessive saves)
- Restore on mount

---

## OpenAI Integration

### SDK Configuration

**File:** `backend/src/services/openai.service.ts`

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

### Prompt Templates

**File:** `backend/src/services/prompts.service.ts`

```typescript
export const SUGGESTION_PROMPT = (original: string, category: string, context?: string) => `
You are an expert Google Ads copywriter specializing in high-converting headlines.

Task: Generate ONE improved headline based on the original below.

Original Headline: "${original}"
Category: ${category}
${context ? `Context: ${context}` : ''}

Requirements:
- Max 30 characters (strict Google Ads limit)
- Semantically related to original (same intent/offer)
- More compelling and click-worthy
- Use proven ad copy techniques (urgency, value, curiosity)
- Distinct from original (don't just rephrase)

Output only the headline text. No quotation marks, no explanation.
`;

export const VARIANTS_PROMPT = (original: string) => `
You are an expert Google Ads copywriter.

Task: Generate 5 distinct alternative headlines inspired by: "${original}"

Requirements:
- All max 30 characters
- All semantically related but with different angles:
  1. Urgency-focused
  2. Value-focused
  3. Curiosity-driven
  4. Social proof
  5. Benefit-oriented
- No duplicates
- All compelling and actionable

Output as JSON array only:
["variant1", "variant2", "variant3", "variant4", "variant5"]
`;

export const BRAINSTORM_SYSTEM_PROMPT = `
You are an expert Google Ads headline brainstorming assistant.

Your role:
- Help marketers iteratively develop headline ideas through conversation
- Generate 3-5 headline suggestions per response
- Respond to refinement requests ("shorter", "more casual", "add urgency", etc.)
- Maintain context across conversation turns
- Keep all headlines max 30 characters (Google Ads requirement)

Response format:
1. First, acknowledge the user's request conversationally
2. Then provide 3-5 numbered headline suggestions

Example:
"Absolutely! Here are shorter, more urgent options:

1. Summer Sale Ends Soon!
2. Last Day – Save Big
3. Hurry – Sale Ends Today
4. Final Hours – Don't Miss Out
5. Act Now – Limited Time"

Be helpful, creative, and responsive to feedback.
`;
```

### Streaming Implementation (Path D)

**Backend SSE Handler:**

```typescript
import { Router } from 'express';
import { openai, MODELS, BRAINSTORM_SYSTEM_PROMPT } from '../services/openai.service';

router.post('/brainstorm', async (req, res) => {
  const { conversation_history, user_message } = req.body;

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const messages = [
      { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
      ...conversation_history,
      { role: 'user', content: user_message }
    ];

    const stream = await openai.chat.completions.create({
      model: MODELS.GPT_4O,
      messages,
      stream: true,
      temperature: 0.8,
      max_tokens: 300,
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      fullResponse += content;

      // Send text chunk
      res.write(`event: message\n`);
      res.write(`data: ${JSON.stringify({ type: 'text', content })}\n\n`);
    }

    // Extract suggestions from response
    const suggestions = extractSuggestions(fullResponse);

    // Send suggestions
    res.write(`event: suggestions\n`);
    res.write(`data: ${JSON.stringify({ suggestions })}\n\n`);

    // Send done event
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);

    res.end();
  } catch (error) {
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
});

function extractSuggestions(text: string): string[] {
  // Regex to extract numbered list items
  const regex = /^\d+\.\s*(.+)$/gm;
  const matches = [...text.matchAll(regex)];
  return matches.map(m => m[1].trim()).filter(s => s.length <= 30);
}
```

**Frontend EventSource Consumer:**

```typescript
// frontend/src/hooks/useBrainstorm.ts
export function useBrainstorm() {
  const [streaming, setStreaming] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const sendMessage = async (conversationHistory: Message[], userMessage: string) => {
    setStreaming(true);
    setCurrentMessage('');
    setSuggestions([]);

    const response = await fetch('/api/brainstorm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation_history: conversationHistory, user_message: userMessage }),
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(6));

          if (data.type === 'text') {
            setCurrentMessage(prev => prev + data.content);
          } else if (data.suggestions) {
            setSuggestions(data.suggestions);
          }
        }
      }
    }

    setStreaming(false);
  };

  return { streaming, currentMessage, suggestions, sendMessage };
}
```

---

## Mock Data Schema & Generation

### Data Schema

**File:** `backend/src/data/headlines.json`

```json
{
  "headlines": [
    {
      "id": "hl_001",
      "text": "Buy Now and Save 20%",
      "impressions": 1250,
      "impression_opportunities": 3125,
      "efficiency_metric": 40.0,
      "category": "Offer"
    }
  ],
  "metadata": {
    "total_count": 1000,
    "generation_date": "2025-11-04",
    "version": "1.0"
  }
}
```

**TypeScript Type:**

```typescript
interface Headline {
  id: string;
  text: string;
  impressions: number;
  impression_opportunities: number;
  efficiency_metric: number;
  category: 'CTA' | 'Offer' | 'Urgency' | 'Social Proof' | 'Value';
}
```

### Generation Script

**File:** `backend/scripts/generateMockData.ts`

```typescript
import fs from 'fs';

const CATEGORIES = ['CTA', 'Offer', 'Urgency', 'Social Proof', 'Value'];

const TEMPLATES = {
  CTA: ['Buy Now', 'Shop Today', 'Get Started', 'Sign Up Free', 'Try It Now'],
  Offer: ['Save 20%', '50% Off', 'Free Shipping', 'Limited Deal', 'Exclusive Discount'],
  Urgency: ['Ends Soon', 'Last Chance', 'Today Only', 'Hurry', 'Final Hours'],
  'Social Proof': ['Join 10K+ Users', 'Trusted by Experts', '#1 Rated', '5-Star Reviews', 'Award-Winning'],
  Value: ['Best Price', 'Premium Quality', 'Lifetime Access', 'Money-Back Guarantee', 'Top Features']
};

function generateHeadline(id: number): Headline {
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
  const template = TEMPLATES[category][Math.floor(Math.random() * TEMPLATES[category].length)];

  // Add variation
  const text = `${template} - ${category} Ad ${id}`.slice(0, 30);

  const impressions = Math.floor(Math.random() * 4950) + 50; // 50-5000
  const multiplier = 1.2 + Math.random() * 1.3; // 1.2-2.5
  const impression_opportunities = Math.floor(impressions * multiplier);
  const efficiency_metric = parseFloat(((impressions / impression_opportunities) * 100).toFixed(2));

  return {
    id: `hl_${String(id).padStart(4, '0')}`,
    text,
    impressions,
    impression_opportunities,
    efficiency_metric,
    category
  };
}

function generateDataset(count: number): any {
  const headlines: Headline[] = [];

  // Ensure distribution: 20% low (<60%), 60% medium (60-80%), 20% high (>80%)
  for (let i = 0; i < count; i++) {
    let headline = generateHeadline(i + 1);

    // Force distribution
    if (i < count * 0.2) {
      // Low performers
      headline.efficiency_metric = 30 + Math.random() * 30; // 30-60%
    } else if (i < count * 0.8) {
      // Medium performers
      headline.efficiency_metric = 60 + Math.random() * 20; // 60-80%
    } else {
      // High performers
      headline.efficiency_metric = 80 + Math.random() * 20; // 80-100%
    }

    headline.efficiency_metric = parseFloat(headline.efficiency_metric.toFixed(2));
    headlines.push(headline);
  }

  // Shuffle to randomize
  headlines.sort(() => Math.random() - 0.5);

  return {
    headlines,
    metadata: {
      total_count: count,
      generation_date: new Date().toISOString().split('T')[0],
      version: '1.0'
    }
  };
}

const data = generateDataset(1000);
fs.writeFileSync('backend/src/data/headlines.json', JSON.stringify(data, null, 2));
console.log('✅ Generated 1000 mock headlines');
```

**Run:**
```bash
cd backend
npx tsx scripts/generateMockData.ts
```

---

## Deployment Strategy

### YOLO Mode Deployment (MVP)

**Local Development Only:**
- No production deployment required for MVP
- Run frontend + backend locally during demo
- Use `concurrently` to start both servers

**Setup Script:**

**File:** `package.json` (root)

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm run dev",
    "setup": "npm run setup:backend && npm run setup:frontend",
    "setup:backend": "cd backend && npm install && npm run generate-data",
    "setup:frontend": "cd frontend && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

**Quick Start Guide:**

```bash
# 1. Install dependencies
npm run setup

# 2. Configure OpenAI API key
cd backend
cp .env.example .env
# Edit .env and add OPENAI_API_KEY=sk-...

# 3. Start both servers
npm run dev

# Access app at http://localhost:5173
```

### Post-MVP Deployment (Optional)

If deploying to production after demo:

**Option 1: Vercel (Frontend) + Railway (Backend)**
- Frontend: Vercel (free tier, auto-deploy from Git)
- Backend: Railway (free tier, PostgreSQL if needed)
- Env vars: Set `OPENAI_API_KEY` in Railway dashboard

**Option 2: Single Heroku Dyno**
- Use Express to serve both API and static React build
- Build step: `cd frontend && npm run build && cd .. && cd backend`
- Procfile: `web: cd backend && npm start`

**Option 3: Docker Compose**
- Containerize frontend + backend
- Deploy to AWS ECS, Google Cloud Run, or DigitalOcean

---

## Performance & Monitoring

### Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Initial page load** | < 2s | Lighthouse |
| **Table render (200 rows)** | < 500ms | React Profiler |
| **API: GET /headlines** | < 100ms | Backend logs |
| **API: POST /suggestions** | < 5s | Backend logs |
| **API: POST /variants** | < 5s | Backend logs |
| **Streaming: Time to first token** | < 2s | Frontend timing |
| **Streaming: Total response** | < 5s | Frontend timing |

### Monitoring (YOLO Mode)

**Console logging only:**
- Backend: Log all API requests (method, path, latency, status)
- Frontend: Log state transitions (step changes, API calls)

**Example Logger:**

```typescript
// backend/src/middleware/logger.ts
export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const latency = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${latency}ms`);
  });
  next();
}
```

### Error Tracking

**YOLO Mode:** No Sentry or external error tracking.

**Graceful Degradation:**
- OpenAI API failures: Show user-friendly error ("Failed to generate suggestion. Try again?")
- Network errors: Retry button
- Data loading errors: Fallback message

---

## Security Considerations

### API Security

**YOLO Mode (Internal Tool):**
- No authentication required
- No rate limiting
- CORS enabled for `localhost:5173`

**Minimal Security Measures:**
1. **Environment Variables:** Store `OPENAI_API_KEY` in `.env` (never commit)
2. **Input Validation:** Sanitize user messages before sending to OpenAI (prevent prompt injection)
3. **Error Handling:** Don't expose stack traces to frontend

**Post-MVP Security:**
- Add API key authentication (simple Bearer token)
- Rate limiting (express-rate-limit)
- HTTPS only
- Sanitize all user inputs (DOMPurify for frontend)

### Prompt Injection Prevention

**Risk:** User sends malicious message in brainstorm chat to manipulate AI behavior.

**Mitigation:**
```typescript
function sanitizeUserMessage(message: string): string {
  // Remove potential system prompt injections
  return message
    .replace(/system:/gi, '')
    .replace(/assistant:/gi, '')
    .slice(0, 500); // Limit length
}
```

---

## Development Workflow

### Day 1: Sprint Start (2025-11-04 Evening)

**Parallel Tracks:**

#### Track 1: Backend Setup (2-3 hours)
1. Scaffold Express project with TypeScript
2. Generate mock data (1000 headlines)
3. Implement GET /headlines endpoint
4. Set up OpenAI client
5. Implement POST /suggestions endpoint
6. Test all endpoints with Postman/curl

#### Track 2: Frontend Setup (2-3 hours)
1. Scaffold React + Vite + TypeScript project
2. Install shadcn/ui + Tailwind CSS
3. Set up React Context (AppContext)
4. Build LowPerformersTable component
5. Test data fetching and display

### Day 2: Sprint Main Build (2025-11-05 Morning)

**Epic 2: Backend API** (4-5 hours)
- Implement POST /variants endpoint
- Implement POST /brainstorm (SSE streaming)
- Refine prompts (test with sample headlines)

**Epic 3 & 4: Frontend Components & Flow** (6-8 hours)
- Build ReplacementPanel component
- Wire up Path A (Apply) and Path B (Test)
- Build ConfirmationModal
- Implement multi-step flow navigation

**Epic 5: LLM Integration** (2-3 hours)
- Prompt engineering for all 3 endpoints
- Test with diverse headlines
- Optimize for quality and latency

**Epic 6: Brainstorm Feature** (3-4 hours)
- Build BrainstormChat component
- Implement SSE client (EventSource or fetch streaming)
- Wire up Path D integration
- Test multi-turn conversation

### Day 2: Sprint Finish (2025-11-05 Afternoon)

**Integration Testing** (2-3 hours)
- Manually test all 5 user flows (Paths A, B, C, D, back navigation)
- Fix bugs
- Polish UI (loading states, error messages)

**Demo Prep** (1 hour)
- Prepare demo script
- Ensure data is realistic
- Clean up console logs

---

## Appendix: Additional Architecture Documents

For detailed specifications, see:

- **[API Specs](./architecture/api-specs.md)** - Full request/response contracts
- **[Component Hierarchy](./architecture/component-hierarchy.md)** - React component tree with props
- **[State Management](./architecture/state-management.md)** - Context API patterns and data flow
- **[Streaming Implementation](./architecture/streaming-implementation.md)** - SSE setup for Path D

---

**End of Architecture Document**

**Status:** ✅ Ready for Engineering Implementation
**Next Steps:** Share with engineering team, begin Epic 1 (Mock Data) and Epic 2 (Backend API) in parallel

---

*Generated by Winston the Architect for Marin Software Ad Copy Optimization Tool*
*Launch Target: 2025-11-05*
