# Deployment Strategy

## YOLO Mode Deployment (MVP)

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

## Post-MVP Deployment (Optional)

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
