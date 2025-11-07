# Security and Performance

## Security (MVP)
- XSS: React auto-escapes (built-in)
- CORS: Whitelist localhost:5173
- API Key: Backend .env only (gitignored)
- Auth: None (post-MVP)

## Performance
- Frontend: <500KB bundle, code-split modals
- Backend: <2s assets load, <10s variant generation
- Caching: Context API in-memory (no Redis for MVP)

---
