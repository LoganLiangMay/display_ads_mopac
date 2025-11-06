# Streaming Implementation Guide (Path D: Brainstorm)

**Project:** Marin Software - Ad Copy Optimization Tool
**Version:** 1.0
**Date:** 2025-11-04

---

## Overview

Path D (Brainstorm) requires **streaming responses** from OpenAI to provide a responsive, ChatGPT-like experience. This document details the full implementation of Server-Sent Events (SSE) for real-time AI responses.

---

## Why Streaming?

**User Experience:**
- Text appears incrementally (feels responsive, not frozen)
- Time to first token < 2s (user sees progress immediately)
- Better perceived performance vs. waiting 5s for full response

**Technical Benefits:**
- Native browser support (EventSource API)
- Simple protocol (no WebSockets needed)
- Works with standard HTTP/HTTPS

---

## Architecture Overview

```
┌─────────────────┐         POST /api/brainstorm          ┌──────────────────┐
│                 │──────────────────────────────────────→ │                  │
│  React Client   │                                        │  Express Backend │
│                 │                                        │                  │
│  EventSource /  │ ←────────────────────────────────────  │  SSE Stream      │
│  Fetch Streaming│      text/event-stream (SSE)          │                  │
└─────────────────┘                                        └────────┬─────────┘
                                                                    │
                                                                    │ stream: true
                                                                    ↓
                                                            ┌──────────────────┐
                                                            │   OpenAI API     │
                                                            │   (GPT-4o)       │
                                                            └──────────────────┘
```

**Data Flow:**
1. User types message in chat
2. Frontend sends `POST /api/brainstorm` with conversation history
3. Backend calls OpenAI with `stream: true`
4. Backend forwards each chunk to frontend via SSE
5. Frontend displays text incrementally
6. Backend extracts suggestions from full response
7. Frontend displays suggestions as selectable list

---

## Backend Implementation

### 1. Express Endpoint Setup

**File:** `backend/src/routes/api.ts`

```typescript
import { Router } from 'express';
import { openai, MODELS } from '../services/openai.service';
import { BRAINSTORM_SYSTEM_PROMPT } from '../services/prompts.service';
import { extractSuggestions } from '../utils/extractSuggestions';

const router = Router();

router.post('/brainstorm', async (req, res) => {
  const { conversation_history, user_message } = req.body;

  // Validation
  if (!user_message || typeof user_message !== 'string') {
    return res.status(400).json({ error: 'user_message is required' });
  }

  if (!Array.isArray(conversation_history)) {
    return res.status(400).json({ error: 'conversation_history must be an array' });
  }

  // Sanitize user input (prevent prompt injection)
  const sanitizedMessage = sanitizeUserMessage(user_message);

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering if deployed

  // Build messages array
  const messages = [
    { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
    ...conversation_history,
    { role: 'user', content: sanitizedMessage }
  ];

  try {
    // Call OpenAI with streaming enabled
    const stream = await openai.chat.completions.create({
      model: MODELS.GPT_4O,
      messages,
      stream: true,
      temperature: 0.8, // Higher for creative brainstorming
      max_tokens: 300,
    });

    let fullResponse = '';

    // Stream chunks to client
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';

      if (content) {
        fullResponse += content;

        // Send text chunk to client
        res.write(`event: message\n`);
        res.write(`data: ${JSON.stringify({ type: 'text', content })}\n\n`);
      }
    }

    // Extract suggestions from complete response
    const suggestions = extractSuggestions(fullResponse);

    // Send suggestions event
    res.write(`event: suggestions\n`);
    res.write(`data: ${JSON.stringify({ suggestions })}\n\n`);

    // Send done event
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);

    res.end();

  } catch (error) {
    console.error('[Brainstorm Error]', error);

    // Send error event
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ error: 'Failed to generate response' })}\n\n`);
    res.end();
  }
});

export default router;
```

### 2. Input Sanitization

**File:** `backend/src/utils/sanitizeUserMessage.ts`

```typescript
export function sanitizeUserMessage(message: string): string {
  return message
    .replace(/system:/gi, '[SYSTEM]') // Prevent system prompt injection
    .replace(/assistant:/gi, '[ASSISTANT]')
    .slice(0, 500) // Limit to 500 chars
    .trim();
}
```

### 3. Suggestion Extraction

**File:** `backend/src/utils/extractSuggestions.ts`

```typescript
export function extractSuggestions(text: string): string[] {
  // Extract numbered list items (e.g., "1. Headline text")
  const regex = /^\d+\.\s*(.+)$/gm;
  const matches = [...text.matchAll(regex)];

  const suggestions = matches
    .map(m => m[1].trim())
    .filter(s => s.length > 0 && s.length <= 30); // Max 30 chars (Google Ads limit)

  return suggestions.slice(0, 5); // Max 5 suggestions
}
```

**Alternative: Structured Output**

For more reliable extraction, use OpenAI's JSON mode:

```typescript
const stream = await openai.chat.completions.create({
  model: MODELS.GPT_4O,
  messages,
  stream: true,
  response_format: { type: 'json_object' }, // Force JSON output
  temperature: 0.8,
  max_tokens: 300,
});

// Update system prompt to request JSON format:
// "Output format: { "response": "conversational text", "suggestions": ["headline1", "headline2", ...] }"
```

---

## Frontend Implementation

### 1. Custom Hook: `useBrainstorm`

**File:** `frontend/src/hooks/useBrainstorm.ts`

```typescript
import { useState } from 'react';
import { Message } from '../types';

export function useBrainstorm() {
  const [streaming, setStreaming] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (
    conversationHistory: Message[],
    userMessage: string
  ) => {
    setStreaming(true);
    setCurrentMessage('');
    setSuggestions([]);
    setError(null);

    try {
      const response = await fetch('/api/brainstorm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_history: conversationHistory,
          user_message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Use Fetch API with ReadableStream (better than EventSource for POST)
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6); // Remove 'data: ' prefix

            if (dataStr.trim() === '') continue; // Empty data

            try {
              const data = JSON.parse(dataStr);

              if (data.type === 'text') {
                setCurrentMessage(prev => prev + data.content);
              } else if (data.suggestions) {
                setSuggestions(data.suggestions);
              } else if (data.error) {
                setError(data.error);
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', dataStr);
            }
          }
        }
      }

      setStreaming(false);

    } catch (err) {
      console.error('[Brainstorm Error]', err);
      setError('Failed to connect to brainstorm service');
      setStreaming(false);
    }
  };

  const reset = () => {
    setCurrentMessage('');
    setSuggestions([]);
    setError(null);
  };

  return {
    streaming,
    currentMessage,
    suggestions,
    error,
    sendMessage,
    reset,
  };
}
```

### 2. BrainstormChat Component Integration

**File:** `frontend/src/components/BrainstormChat.tsx`

```typescript
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useBrainstorm } from '../hooks/useBrainstorm';
import { Headline, Message } from '../types';

interface BrainstormChatProps {
  originalHeadline: Headline;
  onClose: () => void;
  onApply: (suggestion: string) => void;
  onCreateTest: (suggestion: string) => void;
}

export function BrainstormChat({
  originalHeadline,
  onClose,
  onApply,
  onCreateTest,
}: BrainstormChatProps) {
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');

  const { streaming, currentMessage, suggestions, error, sendMessage } = useBrainstorm();

  const handleSend = async () => {
    if (!userInput.trim()) return;

    const newUserMessage: Message = { role: 'user', content: userInput };
    setConversationHistory(prev => [...prev, newUserMessage]);
    setUserInput('');

    await sendMessage(conversationHistory, userInput);

    // Add AI response to history once streaming completes
    if (currentMessage) {
      setConversationHistory(prev => [
        ...prev,
        { role: 'assistant', content: currentMessage }
      ]);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">

        <DialogHeader>
          <DialogTitle>Brainstorm Headlines</DialogTitle>
          <p className="text-sm text-gray-500">Original: {originalHeadline.text}</p>
        </DialogHeader>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto space-y-3 py-4">
          {conversationHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`message p-3 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-blue-100 ml-auto max-w-[80%]'
                  : 'bg-gray-100 max-w-[80%]'
              }`}
            >
              <span className="text-xs font-semibold">
                {msg.role === 'user' ? 'You' : 'AI Assistant'}
              </span>
              <p className="text-sm mt-1 whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}

          {/* Streaming message */}
          {streaming && (
            <div className="message bg-gray-100 p-3 rounded-lg max-w-[80%]">
              <span className="text-xs font-semibold">AI Assistant</span>
              <p className="text-sm mt-1 whitespace-pre-wrap">
                {currentMessage}
                <span className="animate-pulse">▊</span>
              </p>
            </div>
          )}

          {error && (
            <div className="message bg-red-100 p-3 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="suggestions border-t pt-3 max-h-48 overflow-y-auto">
            <h4 className="text-sm font-semibold mb-2">Suggestions:</h4>
            <ul className="space-y-2">
              {suggestions.map((suggestion, idx) => (
                <li
                  key={idx}
                  className="flex justify-between items-center p-2 bg-green-50 rounded"
                >
                  <span className="text-sm">{suggestion}</span>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => onApply(suggestion)}>
                      Apply
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onCreateTest(suggestion)}>
                      Test
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Chat Input */}
        <div className="chat-input border-t pt-3 flex gap-2">
          <Input
            placeholder="e.g., 'Make it shorter and more urgent'"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !streaming && handleSend()}
            disabled={streaming}
          />
          <Button onClick={handleSend} disabled={streaming || !userInput.trim()}>
            {streaming ? 'Sending...' : 'Send'}
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
```

---

## Testing Streaming

### Backend Test (curl)

```bash
curl -N -X POST http://localhost:3001/api/brainstorm \
  -H "Content-Type: application/json" \
  -d '{
    "conversation_history": [],
    "user_message": "I need a headline for a summer sale"
  }'
```

**Expected Output:**
```
event: message
data: {"type":"text","content":"Great"}

event: message
data: {"type":"text","content":"! Here"}

event: message
data: {"type":"text","content":" are"}

...

event: suggestions
data: {"suggestions":["Summer Sale: Save Big Today","Limited Time: Summer Savings","Hot Summer Deals - Shop Now"]}

event: done
data: {}
```

### Frontend Test

1. Open browser DevTools → Network tab
2. Filter by "brainstorm"
3. Send a message in chat
4. Verify:
   - Request type: `POST`
   - Response type: `text/event-stream`
   - Response tab shows streaming chunks
5. Verify UI:
   - Text appears incrementally (not all at once)
   - Suggestions appear at end
   - No console errors

---

## Performance Optimization

### 1. Reduce Latency

**Time to First Token (TTFT):**
- Use GPT-4o (faster than GPT-4)
- Keep `max_tokens` low (300 is sufficient)
- Minimize system prompt length

**Backend Optimization:**
```typescript
const stream = await openai.chat.completions.create({
  model: MODELS.GPT_4O, // Faster than GPT-4
  messages,
  stream: true,
  temperature: 0.8,
  max_tokens: 300, // Shorter = faster
  stream_options: { include_usage: false }, // Skip usage stats
});
```

### 2. Handle Slow Connections

**Frontend: Show "Connecting..." State**

```typescript
const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'streaming' | 'done'>('idle');

// In sendMessage:
setConnectionState('connecting');

// Once first chunk received:
if (data.type === 'text') {
  setConnectionState('streaming');
}

// In UI:
{connectionState === 'connecting' && <p>Connecting to AI...</p>}
{connectionState === 'streaming' && <p>AI is typing...</p>}
```

### 3. Abort Long Requests

**Frontend: Add Abort Controller**

```typescript
const sendMessage = async (conversationHistory: Message[], userMessage: string) => {
  const abortController = new AbortController();

  try {
    const response = await fetch('/api/brainstorm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation_history, user_message }),
      signal: abortController.signal, // Allow abort
    });

    // ... streaming logic
  } catch (err) {
    if (err.name === 'AbortError') {
      console.log('Request aborted by user');
    }
  }

  // To abort (e.g., on component unmount or cancel button):
  // abortController.abort();
};
```

---

## Error Handling

### Backend Errors

| Error | Cause | Response |
|-------|-------|----------|
| **400 Bad Request** | Missing/invalid user_message | `{ "error": "user_message is required" }` |
| **500 OpenAI API Error** | OpenAI rate limit, network error | Send `event: error` with message |
| **Streaming Interrupted** | Connection dropped mid-stream | Frontend detects incomplete stream |

### Frontend Error Handling

```typescript
// Detect incomplete stream (no 'done' event received)
let streamComplete = false;

for await (const chunk of reader) {
  // ... parse chunks

  if (line.includes('event: done')) {
    streamComplete = true;
  }
}

if (!streamComplete && !error) {
  setError('Connection interrupted. Please try again.');
}
```

---

## Alternative: WebSockets (Not Recommended for MVP)

**Why SSE over WebSockets?**

| Feature | SSE | WebSockets |
|---------|-----|------------|
| **Complexity** | Simple (HTTP) | Complex (ws://) |
| **Browser Support** | Native (EventSource) | Native |
| **Reconnection** | Automatic | Manual |
| **Bidirectional** | No (server→client only) | Yes |
| **Use Case** | Perfect for streaming | Overkill for this app |

**Verdict:** SSE is sufficient for Path D. No need for WebSockets.

---

## Deployment Considerations

### Production Checklist

1. **CORS:** Ensure backend allows frontend origin
   ```typescript
   app.use(cors({ origin: 'https://your-frontend.com' }));
   ```

2. **Nginx/Reverse Proxy:** Disable buffering for SSE
   ```nginx
   location /api/brainstorm {
     proxy_buffering off;
     proxy_set_header X-Accel-Buffering no;
   }
   ```

3. **Timeouts:** Increase server timeout for long streams
   ```typescript
   const server = app.listen(3001);
   server.timeout = 30000; // 30s
   ```

4. **Rate Limiting:** Protect endpoint from abuse
   ```typescript
   import rateLimit from 'express-rate-limit';

   const brainstormLimiter = rateLimit({
     windowMs: 60 * 1000, // 1 minute
     max: 10, // 10 requests per minute
   });

   router.post('/brainstorm', brainstormLimiter, async (req, res) => { ... });
   ```

---

**End of Streaming Implementation Guide**

**Status:** ✅ Ready for Implementation
**Estimated Time:** 3-4 hours (backend + frontend + testing)
