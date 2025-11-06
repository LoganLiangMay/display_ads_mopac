# Technology Stack

## Frontend Stack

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

## Backend Stack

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

## Development Tools

| Tool | Purpose |
|------|---------|
| **ESLint** | Code quality (minimal config) |
| **Prettier** | Code formatting |
| **Concurrently** | Run frontend + backend simultaneously |

---
