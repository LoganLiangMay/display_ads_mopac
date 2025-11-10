# High Level Architecture

## Technical Summary

CopyCleanup is a **fullstack web application** built on a modern React + Express stack with OpenAI integration for AI-powered optimization features. The architecture follows a **client-server pattern** with a clear separation between frontend presentation and backend business logic.

**Architecture Style**: Traditional client-server with RESTful APIs and server-side AI processing. The frontend is a single-page application (SPA) that communicates with a stateless Express backend via JSON REST APIs. OpenAI GPT-4 powers variant generation through synchronous API calls.

**Key Architectural Characteristics**:
- **Frontend**: React 19 SPA with Context API for state management, Tailwind CSS v4 for styling, and shadcn/ui component library for UI primitives
- **Backend**: Express 5 REST API server with in-memory mock data, OpenAI service layer for LLM operations
- **Integration**: Frontend fetches data via REST endpoints, backend orchestrates OpenAI calls and data transformations
- **Deployment**: Local development only (no production infrastructure for MVP)

**How This Achieves PRD Goals**:
- **Unified balance sheet view** → Frontend DataTable component with 2,000 asset rows, advanced filtering, and sorting
- **Smart replacement suggestions** → Backend `/api/suggestions` endpoint returns top performers sorted by selected metric (CTR/CVR/ROAS) with de-duplication logic
- **LLM variant generation** → Backend `/api/generate-variants` endpoint calls OpenAI API to generate 3 variants per asset with type classification
- **Simplified approval** → ApprovalModal component handles both "Apply" and "A/B Test" actions via single `/api/apply-changes` endpoint

## Platform and Infrastructure Choice

Given this is a **local development MVP** with no production deployment requirements, the platform choice is simplified:

**Selected Platform: Local Development Environment**

**Rationale**:
- PRD specifies "demo" and "MVP" scope with no production deployment
- Existing v4 codebase already uses local dev setup (Vite dev server + tsx backend)
- No need for cloud infrastructure, CI/CD, or hosting services for MVP
- Post-MVP production deployment can leverage Vercel (frontend) + AWS Lambda/EC2 (backend) - see `docs/future-additions.md` #11

**Key Services**:
- **Frontend Dev Server**: Vite 7 (HMR, fast builds)
- **Backend Dev Server**: tsx 4 (TypeScript execution without compilation)
- **AI Service**: OpenAI API (external SaaS, API key required)
- **Data Storage**: In-memory JavaScript objects (no database for MVP)

**Deployment Host and Regions**:
- Local: `localhost:5173` (frontend), `localhost:3001` (backend)
- No regional deployment for MVP

**Alternative Considered**:
We considered Vercel + Supabase for rapid prototyping, but since PRD explicitly states "local dev environment" and "no database", this would be over-engineering for MVP. The simple local setup enables faster iteration without deployment overhead.

## Repository Structure

**Structure**: Monorepo (single repository, multiple packages)

**Monorepo Tool**: npm workspaces (lightweight, no additional tooling needed)

**Package Organization**:
```
copycleanup/
├── frontend/          # React 19 SPA
├── backend/           # Express 5 API server
├── types/             # Shared TypeScript types (planned)
└── docs/              # PRD, architecture, UX specs
```

**Rationale**:
- npm workspaces provides sufficient monorepo management for 2-package setup (frontend + backend)
- Shared types can live in `/types` package for both frontend and backend imports
- No need for Turborepo or Nx overhead given small project size
- Existing v4 structure already follows this pattern

## High Level Architecture Diagram

```mermaid
graph TB
    User[User Browser]

    subgraph Frontend["Frontend (React 19 SPA)"]
        UI[UI Components<br/>shadcn/ui + Tailwind]
        State[State Management<br/>React Context API]
        APIClient[API Client Layer]
    end

    subgraph Backend["Backend (Express 5)"]
        API[REST API Routes<br/>/api/*]
        Services[Business Logic Services]
        MockData[Mock Data Store<br/>In-Memory JSON]
    end

    subgraph External["External Services"]
        OpenAI[OpenAI API<br/>GPT-4]
    end

    User -->|HTTP| UI
    UI <--> State
    State --> APIClient
    APIClient -->|REST JSON| API
    API --> Services
    Services --> MockData
    Services -->|LLM Requests| OpenAI
    OpenAI -->|Generated Text| Services
```

## Architectural Patterns

**Overall Architecture Patterns:**

- **Client-Server Architecture**: Clear separation between React frontend (client) and Express backend (server) with RESTful API boundary. Frontend owns presentation logic, backend owns business logic and data access.
  - _Rationale:_ Standard web architecture pattern that scales well, enables independent frontend/backend development, and maintains clear separation of concerns.

- **Stateless API**: Backend API is stateless (no sessions), all state managed client-side in React Context. Each request is self-contained.
  - _Rationale:_ Simplifies backend, enables horizontal scaling post-MVP, and avoids session management complexity for demo.

**Frontend Patterns:**

- **Component-Based UI**: React components organized by feature (balance-sheet, replacement, variants) with reusable shadcn/ui primitives.
  - _Rationale:_ Maintainability and reusability. Feature-based organization makes code navigation intuitive.

- **Context API for State Management**: Single AppContext provides global state for assets, filters, selections, and modal state. No Redux or Zustand needed for MVP.
  - _Rationale:_ React Context is sufficient for moderate state complexity. Avoids external dependency overhead. Can migrate to Zustand post-MVP if state grows complex.

- **Presentational/Container Pattern**: Smart containers (Views) fetch data and manage state, dumb presentational components (Tables, Cards) receive props and render UI.
  - _Rationale:_ Testability and reusability. Presentational components can be unit tested in isolation.

**Backend Patterns:**

- **Service Layer Pattern**: API routes delegate business logic to service modules (suggestions.service.ts, variants.service.ts, openai.service.ts). Routes handle HTTP concerns, services handle business logic.
  - _Rationale:_ Separation of concerns, testability, and reusability. Services can be tested without HTTP layer, and logic can be reused across multiple routes.

- **Mock Data Adapter Pattern**: Mock data stored as JSON, accessed through service functions that mimic future database queries. When switching to real database post-MVP, only service layer changes.
  - _Rationale:_ Enables future database integration without touching API routes or frontend. Abstracts data source.

**Integration Patterns:**

- **Backend For Frontend (BFF) Lite**: Backend API endpoints are tailored to frontend needs (e.g., `/api/suggestions` returns exactly what ReplacementPanel needs). Not a separate BFF server, but API design follows BFF principles.
  - _Rationale:_ Reduces frontend data transformation logic, improves performance by minimizing over-fetching.

- **Synchronous API Calls (No Streaming for MVP)**: Variant generation and suggestions are synchronous POST requests. OpenAI SDK streaming available but not implemented for MVP.
  - _Rationale:_ Simplicity for MVP. Can add SSE streaming post-MVP for better UX during long LLM operations (see `docs/future-additions.md` #14).

---
