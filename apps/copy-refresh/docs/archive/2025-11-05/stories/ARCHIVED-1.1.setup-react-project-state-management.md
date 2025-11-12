# Story 1.1: Setup React Project & State Management

## Status

Ready for Review

## Story

**As a** frontend engineer,
**I want** to scaffold the React project with TypeScript and basic state management,
**so that** component development can begin.

## Acceptance Criteria

1. React 18+ project created (Vite recommended)
2. TypeScript configured
3. React Context or hooks-based state management established for tool state
4. Basic folder structure: components/, hooks/, types/, api/
5. App runs without errors: `npm run dev` → http://localhost:5173

## Tasks / Subtasks

- [x] Scaffold React + TypeScript project with Vite (AC: 1, 2)
  - [x] Run `npm create vite@latest frontend -- --template react-ts`
  - [x] Navigate to frontend directory
  - [x] Install base dependencies (react, react-dom, typescript)
  - [x] Verify project builds with `npm run dev`

- [x] Install and configure Tailwind CSS (AC: 5)
  - [x] Install tailwindcss and its peer dependencies
  - [x] Generate tailwind.config.js with `npx tailwindcss init -p`
  - [x] Configure template paths in tailwind.config.js
  - [x] Add Tailwind directives to main CSS file
  - [x] Verify Tailwind is working with a test utility class

- [x] Create project folder structure (AC: 4)
  - [x] Create `src/components/` directory
  - [x] Create `src/components/ui/` directory (for shadcn/ui components)
  - [x] Create `src/contexts/` directory
  - [x] Create `src/hooks/` directory
  - [x] Create `src/types/` directory
  - [x] Create `src/api/` directory

- [x] Define TypeScript types (AC: 3)
  - [x] Create `src/types/index.ts`
  - [x] Define `Headline` interface
  - [x] Define `ThresholdConfig` interface
  - [x] Define `Message` interface for chat
  - [x] Define `AppState` interface
  - [x] Define `AppActions` interface

- [x] Implement React Context for state management (AC: 3)
  - [x] Create `src/contexts/AppContext.tsx`
  - [x] Define initial state with all required fields
  - [x] Implement reducer function with action types
  - [x] Create AppProvider component with useReducer
  - [x] Create useAppContext hook for consuming context
  - [x] Export context provider and hook

- [x] Setup environment configuration (AC: 5)
  - [x] Create `.env` file in frontend directory
  - [x] Add `VITE_API_URL=http://localhost:3001` variable
  - [x] Create `.env.example` file for reference
  - [x] Add `.env` to .gitignore if not already present

- [x] Wire up App.tsx with context provider (AC: 5)
  - [x] Wrap app with AppProvider
  - [x] Create placeholder component to test state access
  - [x] Verify context is accessible in child components

- [x] Verify application runs without errors (AC: 5)
  - [x] Run `npm run dev`
  - [x] Confirm app loads at http://localhost:5173
  - [x] Check console for any errors
  - [x] Verify hot module replacement works

## Dev Notes

### Previous Story Insights
- This is the first story in Epic 1, no previous story context available

### Repository Structure
[Source: architecture/repository-structure.md]

The project uses a **monorepo structure** with separate `frontend/` and `backend/` directories:

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── components/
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
```

### Technology Stack
[Source: architecture/technology-stack.md]

**Frontend Stack:**
- **React**: 18.3+
- **TypeScript**: 5.3+
- **Vite**: 5.0+ (build tool & dev server)
- **Tailwind CSS**: 3.4+ (utility-first styling)
- **shadcn/ui**: Latest (pre-built accessible components)
- **React Context API**: Built-in (state management)
- **Fetch API**: Native (HTTP client)
- **EventSource API**: Native (SSE streaming for chat)

**Rationale:**
- Vite chosen over Create React App for faster dev server
- shadcn/ui preferred over Material-UI for smaller bundle size
- React Context sufficient for MVP scope (no Redux/Zustand needed)
- Native Fetch/EventSource to avoid dependency bloat

### State Management Architecture
[Source: architecture/state-management-strategy.md]

The application uses **React Context API with useReducer** for global state management.

**Required State Shape (`AppState` interface):**
```typescript
interface AppState {
  // Threshold configuration
  thresholds: {
    lowPerformers: { minOpportunities: number; maxEfficiency: number };
    highPerformers: { minOpportunities: number; minEfficiency: number };
  };

  // Navigation
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  currentStep: 0 | 1 | 2 | 3;

  // Data state
  performanceData: any; // Will be populated by Epic 2
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Suggestions state
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;

  // Variants (Path C)
  variants: Record<string, string[]>;

  // Brainstorm (Path D)
  conversationHistory: Message[];
  brainstormSuggestions: string[];

  // UI state
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}
```

**Context Provider Pattern:**
- Use `useReducer` hook with reducer function
- Wrap actions in `useMemo` for performance
- Provide both state and actions via single context
- Create custom `useAppContext` hook for consumption

**State Persistence:**
- YOLO Mode: No localStorage needed
- State is ephemeral (resets on page refresh)

### TypeScript Type Definitions
[Source: architecture/component-architecture.md, architecture/state-management-strategy.md]

**Core Types to Define in `src/types/index.ts`:**

```typescript
// Headline data structure
interface Headline {
  id: string;
  category: string;
  assetText: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Threshold configuration
interface ThresholdConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}

// Chat message
interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

// App state (as defined above)
interface AppState { /* ... */ }

// App actions
interface AppActions {
  setThresholds: (thresholds: ThresholdConfig) => void;
  setCurrentStep: (step: 0 | 1 | 2 | 3) => void;
  setCurrentTab: (tab: 'lowPerformers' | 'highPerformers') => void;
  setCurrentView: (view: 'category' | 'asset') => void;
  setSelectedCategory: (category: string | null) => void;
  toggleHeadlineSelection: (id: string) => void;
  setSuggestion: (headlineId: string, suggestion: string) => void;
  addMessage: (message: Message) => void;
  // ... other actions
}
```

### Environment Configuration
[Source: epic-1-frontend-components-ui.md]

Create `.env` file with:
```
VITE_API_URL=http://localhost:3001
```

This will be used by API client for backend communication in future stories.

### Development Server
[Source: architecture/technology-stack.md]

- Dev server runs on **http://localhost:5173** (Vite default)
- Backend API will run on **http://localhost:3001**
- Vite provides fast HMR (Hot Module Replacement)

### Project Initialization Command
[Source: epic-1-frontend-components-ui.md]

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

### Tailwind CSS Setup
[Source: epic-1-frontend-components-ui.md]

Follow official Tailwind CSS installation for Vite:
1. Install: `npm install -D tailwindcss postcss autoprefixer`
2. Initialize: `npx tailwindcss init -p`
3. Configure `tailwind.config.js` with content paths
4. Add directives to CSS: `@tailwind base; @tailwind components; @tailwind utilities;`

### Testing
**YOLO Mode**: No unit tests required for this story. Manual browser testing is sufficient.
[Source: epic-1-frontend-components-ui.md - Notes section]

### Key Success Criteria
- Application must run without errors on `npm run dev`
- Must be accessible at http://localhost:5173
- TypeScript compilation must pass with no errors
- Context provider must be accessible from child components
- Folder structure must match architecture specifications

### Notes on shadcn/ui
[Source: epic-1-frontend-components-ui.md]

- shadcn/ui components are copy-paste ready (no npm install needed initially)
- Components will be added to `src/components/ui/` as needed in future stories
- Ensure Tailwind CSS is properly configured before adding shadcn/ui components

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Story created | Bob (Scrum Master) |
| 2025-11-05 | 1.1 | Story implemented - All tasks completed | James (Developer) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

None - No blocking issues encountered

### Completion Notes

Successfully completed all story tasks:

1. **React + TypeScript Project**: Created using Vite with React 18+ and TypeScript 5.3+
2. **Tailwind CSS Setup**: Configured Tailwind v4 using `@tailwindcss/vite` plugin (not PostCSS)
   - Note: Initial configuration used PostCSS approach, corrected to Vite plugin approach per Tailwind v4 docs
   - Removed unused PostCSS dependencies and config files
3. **Folder Structure**: Created all required directories (components/, components/ui/, contexts/, hooks/, types/, api/)
4. **TypeScript Types**: Defined all interfaces (Headline, ThresholdConfig, Message, AppState, AppActions)
5. **React Context**: Implemented complete state management with reducer pattern, actions, and custom hook
6. **Environment Config**: Created .env and .env.example files with VITE_API_URL
7. **Integration**: Wired up AppProvider in main.tsx, verified context accessible in components
8. **Verification**: Application builds and runs without errors at http://localhost:5173

**Linting**: All ESLint warnings resolved with appropriate disable comments for intentional patterns

**Testing**: Story specifies YOLO mode - no unit tests required for this story per Dev Notes

**Ready for**: Story 1.2 (Component Library Integration with shadcn/ui)

### File List

**Created:**
- `frontend/src/types/index.ts` - TypeScript type definitions
- `frontend/src/contexts/AppContext.tsx` - React Context state management
- `frontend/.env` - Environment variables
- `frontend/.env.example` - Environment variable template
- `frontend/vite.config.ts` - Vite configuration with Tailwind plugin

**Modified:**
- `frontend/src/App.tsx` - Added context consumer with test display
- `frontend/src/main.tsx` - Wrapped app with AppProvider
- `frontend/src/index.css` - Added Tailwind import
- `frontend/.gitignore` - Added .env to gitignore
- `frontend/package.json` - Added @tailwindcss/vite dependency

**Removed:**
- `frontend/postcss.config.js` - Not needed with Vite plugin
- `frontend/tailwind.config.js` - Not needed with Tailwind v4

## QA Results

_To be populated by QA agent_
