# Tech Stack

This is the **DEFINITIVE** technology selection for the entire project. All development must use these exact versions.

## Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|-----------|---------|---------|-----------|
| **Frontend Language** | TypeScript | ~5.9.3 | Type-safe frontend development | Strict type checking prevents runtime errors. React 19 + TS combination provides excellent DX with autocomplete and refactoring support. |
| **Frontend Framework** | React | ^19.1.1 | Core UI framework | React 19 includes compiler optimizations (auto-memoization), improved hooks, and modern concurrent features. Existing v4 codebase uses React 19. |
| **UI Component Library** | shadcn/ui | Latest (components copied) | Pre-built accessible components | Copy-paste component library (no npm package). Provides DataTable, Dialog, Button, Input, Select with full customization. Tailwind v4 compatible. |
| **State Management** | React Context API | Built-in (React 19) | Global state (assets, filters, selections) | Sufficient for moderate state complexity. Zero dependencies. Hooks-based API. Can migrate to Zustand post-MVP if state grows complex. |
| **Backend Language** | TypeScript | ~5.9.3 | Type-safe backend development | Same TypeScript version as frontend for consistency. Enables shared types between frontend/backend. |
| **Backend Framework** | Express | ^5.1.0 | RESTful API server | Express 5 brings new router features (`next("router")`), parameter modifiers (`?`, `*`, `+`), and improved error handling. Industry-standard, mature ecosystem. |
| **API Style** | REST | N/A | JSON-based HTTP APIs | Traditional REST with GET/POST endpoints. Simple, well-understood, compatible with existing v4 patterns. No need for GraphQL/tRPC complexity for MVP. |
| **Database** | None (Mock Data) | N/A | In-memory JSON for MVP | No database for MVP. Mock data stored as JavaScript objects in backend. Enables rapid iteration without database setup/migrations. Post-MVP: PostgreSQL or Supabase. |
| **Cache** | None | N/A | No caching layer for MVP | Frontend state cache via Context API. No Redis/Memcached needed for local dev. Post-MVP: Add Redis for API response caching. |
| **File Storage** | None | N/A | No file uploads in MVP | All data is in-memory. Post-MVP: S3 or Supabase Storage if users export CSV reports. |
| **Authentication** | None | N/A | No auth for MVP demo | Open access for demo. Post-MVP: Auth0, Supabase Auth, or Google OAuth (see `docs/future-additions.md` #17). |
| **Frontend Testing** | None (YOLO) | N/A | No tests for MVP | YOLO mode - speed to demo prioritized. Post-MVP: Vitest for unit/integration tests (see `docs/future-additions.md` #15). |
| **Backend Testing** | None (YOLO) | N/A | No tests for MVP | YOLO mode - manual testing only. Post-MVP: Jest for unit tests (see `docs/future-additions.md` #15). |
| **E2E Testing** | None (YOLO) | N/A | No E2E tests for MVP | YOLO mode - manual testing checklist. Post-MVP: Playwright for end-to-end workflows (see `docs/future-additions.md` #15). |
| **Build Tool** | Vite | ^7.1.7 | Frontend dev server and production builds | Fast HMR (<50ms), optimized production builds, native ESM support. Vite 7 is latest stable. |
| **Bundler** | Vite (uses esbuild/Rollup) | ^7.1.7 | JavaScript bundling and minification | Built into Vite. esbuild for dev (fast), Rollup for prod (optimized). No separate bundler config needed. |
| **IaC Tool** | None | N/A | No infrastructure as code for MVP | Local dev only. Post-MVP: Terraform or AWS CDK for cloud deployment. |
| **CI/CD** | None | N/A | Manual deployment for MVP | No CI/CD pipeline needed for local dev. Post-MVP: GitHub Actions for automated testing and deployment. |
| **Monitoring** | Console logging | N/A | Debug logging to console | `console.log` for dev debugging. Post-MVP: Sentry (error tracking) + DataDog (APM). |
| **Logging** | Console logging | N/A | Backend request/response logging | Simple console logs in Express middleware. Post-MVP: Winston or Pino for structured logging. |
| **CSS Framework** | Tailwind CSS | ^4.1.16 | Utility-first styling | Tailwind v4 with new `@import "tailwindcss"` syntax, `@utility` API, and Vite plugin. Modern, fast, compatible with shadcn/ui. |
| **Icon Library** | lucide-react | ^0.552.0 | React icon components | Tree-shakeable SVG icons. 1000+ icons. React 19 compatible. Used throughout shadcn/ui components. |
| **HTTP Client** | Fetch API | Built-in (browser) | Frontend API requests | Native browser API. No axios dependency. Simple, modern, Promise-based. Custom wrapper in `lib/api.ts`. |
| **Backend Runtime** | Node.js | v20+ recommended | JavaScript runtime | Modern LTS version. Native ES Modules support. Required for Express 5 and tsx. |
| **Backend Dev Server** | tsx | ^4.20.6 | TypeScript execution without compilation | Fast TS execution. No `tsc` build step needed for dev. Hot reload support. |
| **AI/LLM Integration** | OpenAI SDK | ^6.8.0 | GPT-4 chat completions and streaming | OpenAI SDK v6 with updated streaming API (`chat.completions.stream()`). Supports structured outputs, function calling (post-MVP). |
| **CORS Middleware** | cors | ^2.8.5 | Cross-origin request handling | Standard Express middleware. Enables frontend (localhost:5173) to call backend (localhost:3001). |
| **Environment Variables** | dotenv | ^17.2.3 | Load .env files | Manages OpenAI API key and other secrets. Standard Node.js pattern. |
| **Utility Libraries** | clsx, tailwind-merge | ^2.1.1, ^3.3.1 | Conditional className composition | `cn()` utility for merging Tailwind classes. Used extensively in shadcn/ui components. |

---
