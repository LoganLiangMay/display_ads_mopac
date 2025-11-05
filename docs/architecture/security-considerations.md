# Security Considerations

## API Security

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

## Prompt Injection Prevention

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
