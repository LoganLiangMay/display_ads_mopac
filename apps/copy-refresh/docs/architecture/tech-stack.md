# Tech Stack

## Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Shadcn/ui + Tailwind CSS
- **State Management**: React hooks (useState, useEffect) + Context API
- **Data Fetching**: Fetch API with custom hooks
- **Testing**: Vitest + React Testing Library (Phase 3)

## Backend
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js (Phase 1-3) → AWS Lambda (Phase 4)
- **Caching**: AWS ElastiCache Redis with 24-hour TTL
- **Testing**: Jest + ts-jest (Phase 3)

## External Services
- **Google Ads API**: Via Dispatcher service (batch operations for assets, labels, experiments)
- **OpenRouter**: Unified AI gateway (OpenAI models: gpt-4o-mini, text-embedding-3-small)
- **Pinecone**: Vector database for RAG pipeline (per-account namespaces)
- **AWS ElastiCache**: Redis caching (100k+ assets, 24-hour TTL)
- **AWS Lambda**: Serverless deployment (Phase 4)
- **AWS CloudWatch**: Logging and monitoring (Phase 4)

## Development Tools
- **TypeScript**: Strict mode, ESLint + Prettier
- **Git**: Version control
- **npm**: Package management
- **tsx**: TypeScript execution for backend

---
