# Development Workflow

## Prerequisites
- Node.js v20+
- npm (comes with Node.js)

## Setup
```bash
npm install                     # Install all dependencies
cd backend
cp .env.example .env           # Add OpenAI API key
```

## Development
```bash
# Terminal 1: Frontend
cd frontend
npm run dev                    # http://localhost:5173

# Terminal 2: Backend
cd backend
npm start                      # http://localhost:3001
```

---
