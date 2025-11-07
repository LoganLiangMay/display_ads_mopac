# Epic 6: Brainstorm (Path D) Feature

**Status:** Ready for Development
**Sprint Duration:** 12-20 hours (parallel with other epics)
**Priority:** High (co-worker can start once Epic 3 components are in master)

---

## Epic Goal

Fully implement the conversational brainstorm flow with streaming responses, multi-turn support, and seamless UI integration. This is the most advanced feature path, enabling users to have a dialogue with AI to refine headline ideas iteratively.

---

## Epic Description

### Context

This is a greenfield project building an Ad Copy Optimization Tool. Path D (Brainstorm) is the most sophisticated user path, offering a conversational interface for users who want more control over headline generation. Unlike Paths A/C which provide instant suggestions, Path D enables iterative refinement through dialogue.

### What We're Building

- Backend streaming endpoint (POST /api/brainstorm) using Server-Sent Events (SSE)
- Frontend chat UI that displays streaming responses in real-time
- Multi-turn conversation support with context preservation
- Suggestion extraction from conversational responses
- Integration with Apply/Create Tests flow

### Technology Stack

- **Backend:** Express.js with SSE, OpenAI streaming API
- **Frontend:** React EventSource or fetch ReadableStream for SSE consumption
- **Streaming:** Server-Sent Events (SSE) with text/event-stream content type
- **LLM:** OpenAI GPT-4o with `stream: true`
- **State:** Conversation history stored in React Context

### Success Criteria

- Streaming endpoint responds within 2s and completes within 5s
- Chat UI displays messages as they stream (not all at once)
- Multi-turn conversations maintain context correctly
- Suggestions extracted and displayed as selectable list
- Users can apply/test brainstormed headlines like other paths
- No errors during streaming or conversation flow

---

## Stories

### Story 6.1: Implement Backend Streaming Endpoint

**As a** frontend (Path D),
**I want** to receive headline suggestions as a stream,
**so that** the conversation feels responsive and live.

**Acceptance Criteria:**

1. POST /api/brainstorm endpoint accepts conversation_history + user_message
2. Streams OpenAI response using Server-Sent Events (SSE) or chunked transfer encoding
3. Streaming begins within 2s
4. Client can parse streamed chunks and display incrementally
5. Final response includes JSON with suggestions array extracted
6. Handles errors during streaming gracefully

**Technical Notes:**

- Set SSE headers:
  ```typescript
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  ```
- Use OpenAI streaming API:
  ```typescript
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [...conversation_history, { role: 'user', content: user_message }],
    stream: true,
    temperature: 0.7,
    max_tokens: 300,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    res.write(`event: message\n`);
    res.write(`data: ${JSON.stringify({ content })}\n\n`);
  }
  ```
- After stream ends, parse response to extract suggestions
- Send final event with suggestions:
  ```typescript
  res.write(`event: suggestions\n`);
  res.write(`data: ${JSON.stringify({ suggestions: [...] })}\n\n`);
  res.end();
  ```
- Handle errors: timeout, OpenAI API failure, stream interruption
- See `docs/architecture/streaming-implementation.md` for detailed spec
- See `docs/architecture/validation-report.md` for OpenAI SDK v4.104.0 streaming patterns

**Estimated Effort:** 4-5 hours

---

### Story 6.2: Implement Frontend Chat UI

**As a** user,
**I want** to see a chat interface where I can brainstorm with AI,
**so that** I can explore custom headline ideas.

**Acceptance Criteria:**

1. Chat modal displays conversation history (user/AI messages)
2. User input field and Send button
3. AI responses stream in (text appears incrementally, not all at once)
4. Loading state ("AI is thinking...") shown while awaiting response
5. Suggestions list appears below chat with selectable options
6. Done/Close button returns to replacement panel

**Technical Notes:**

- Use ChatModal component from Epic 3, Story 3.5
- Consume SSE using EventSource or fetch ReadableStream:
  ```typescript
  const eventSource = new EventSource('/api/brainstorm');

  eventSource.addEventListener('message', (event) => {
    const { content } = JSON.parse(event.data);
    setStreamingMessage(prev => prev + content);
  });

  eventSource.addEventListener('suggestions', (event) => {
    const { suggestions } = JSON.parse(event.data);
    setSuggestions(suggestions);
    eventSource.close();
  });
  ```
- Alternative: Use fetch with ReadableStream for POST body support:
  ```typescript
  const response = await fetch('/api/brainstorm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversation_history, user_message })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    // Parse SSE format and update UI
  }
  ```
- Display messages in scrollable container:
  - User messages: right-aligned, blue background
  - AI messages: left-aligned, gray background
- Auto-scroll to bottom on new messages
- Show typing indicator ("AI is thinking...") while streaming
- Handle stream errors (show "Failed to generate" message)

**Estimated Effort:** 4-5 hours

---

### Story 6.3: Integrate Brainstorm with Replacement Flow

**As a** user,
**I want** suggestions from brainstorm to work like suggestions from Paths A/C,
**so that** I can apply or test brainstormed headlines.

**Acceptance Criteria:**

1. Each brainstorm suggestion has Apply and Create Tests buttons
2. Clicking buttons triggers same confirmation modal as Paths A/B
3. After confirmation, user returns to replacement panel (ready for next headline)
4. Brainstorm suggestions can be applied/tested multiple times if refined

**Technical Notes:**

- Display suggestions as cards below chat:
  ```tsx
  <div className="suggestions">
    {suggestions.map((suggestion, i) => (
      <div key={i} className="suggestion-card">
        <span>{suggestion}</span>
        <button onClick={() => handleApply(suggestion)}>Apply</button>
        <button onClick={() => handleCreateTest(suggestion)}>Create Test</button>
      </div>
    ))}
  </div>
  ```
- Reuse Apply/Create Test handlers from Epic 4, Story 4.4
- When user applies a brainstormed suggestion:
  - Show confirmation modal
  - Close chat modal after confirmation
  - Return to replacement panel
- Allow user to continue conversation after applying (optional enhancement)
- Clear conversation history when closing chat (or persist, based on UX preference)

**Estimated Effort:** 2-3 hours

---

## Dependencies

**Blocks:**
- None (this is a feature epic that integrates with existing flow)

**Blocked By:**
- Epic 2, Story 2.5: Needs streaming endpoint scaffolded
- Epic 3, Story 3.5: Needs chat component built
- Epic 5, Story 5.4: Needs conversational prompt developed

**Works In Parallel With:**
- Epic 4 (Flow Logic) - can integrate chat into flow once ready
- Epic 5 (LLM Integration) - can build streaming while prompt is being tuned

---

## Risk Mitigation

**Primary Risk:** Streaming fails or is too slow, making chat feel unresponsive.

**Mitigation:**
- Test streaming latency with various message lengths
- Set timeouts (2s to start streaming, 5s total)
- Implement retry logic for failed streams
- Add fallback: if streaming fails, show full response at once
- Monitor OpenAI API latency during development

**Secondary Risk:** Suggestions not extracted correctly from conversational response.

**Mitigation:**
- Use clear format in prompt: "Suggestions:\n1. ...\n2. ..."
- Parse suggestions with regex or string splitting
- Validate extracted suggestions (must be 1-5 items, under 30 chars each)
- Handle malformed responses gracefully (retry or ask user to rephrase)

**Rollback Plan:**
- If streaming is too complex, implement non-streaming brainstorm (fetch full response)
- If suggestion extraction fails, allow user to manually copy/paste from chat
- Feature flag to disable Path D if it's unstable for demo

---

## Definition of Done

- [ ] Backend streaming endpoint functional (POST /api/brainstorm)
- [ ] SSE streaming works correctly (chunks arrive incrementally)
- [ ] Frontend chat UI displays streaming messages in real-time
- [ ] Multi-turn conversations maintain context
- [ ] Suggestions extracted and displayed as selectable list
- [ ] Apply and Create Tests buttons work for brainstormed suggestions
- [ ] Confirmation modal displays on action
- [ ] Chat closes and returns to replacement panel after action
- [ ] Loading states ("AI is thinking...") display correctly
- [ ] Error handling for stream failures
- [ ] No console errors during conversation flow
- [ ] Manual testing with 5+ conversation flows confirms quality
- [ ] Streaming latency meets requirements (< 2s to start, < 5s total)

---

## Integration Points

**Connects To:**
- Epic 2, Story 2.5: Backend streaming endpoint
- Epic 3, Story 3.5: ChatModal component
- Epic 4, Story 4.6: Brainstorm integration with flow logic
- Epic 5, Story 5.4: Conversational prompt
- Epic 4, Story 4.4: Apply/Create Tests handlers

---

## SSE Implementation Reference

### Backend (Express):
```typescript
app.post('/api/brainstorm', async (req, res) => {
  const { conversation_history, user_message } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [...conversation_history, { role: 'user', content: user_message }],
      stream: true,
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      fullResponse += content;
      res.write(`event: message\ndata: ${JSON.stringify({ content })}\n\n`);
    }

    // Extract suggestions from fullResponse
    const suggestions = extractSuggestions(fullResponse);
    res.write(`event: suggestions\ndata: ${JSON.stringify({ suggestions })}\n\n`);
    res.end();
  } catch (error) {
    res.write(`event: error\ndata: ${JSON.stringify({ error: 'Failed to generate' })}\n\n`);
    res.end();
  }
});
```

### Frontend (React):
```typescript
const handleSendMessage = async (userMessage: string) => {
  const response = await fetch('/api/brainstorm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      conversation_history: conversationHistory,
      user_message: userMessage
    })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let streamingMessage = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('event: message')) {
        const dataLine = lines[lines.indexOf(line) + 1];
        const { content } = JSON.parse(dataLine.replace('data: ', ''));
        streamingMessage += content;
        setCurrentAiMessage(streamingMessage);
      }
      if (line.startsWith('event: suggestions')) {
        const dataLine = lines[lines.indexOf(line) + 1];
        const { suggestions } = JSON.parse(dataLine.replace('data: ', ''));
        setSuggestions(suggestions);
      }
    }
  }
};
```

---

## Testing Checklist

Before marking stories complete, validate with these test scenarios:

### Streaming Tests:
- [ ] First chunk arrives within 2s
- [ ] Full response completes within 5s
- [ ] Text appears incrementally (not all at once)
- [ ] No visible lag or stuttering in UI

### Conversation Tests:
- [ ] Initial brainstorm: "I need a headline for a sale"
- [ ] Follow-up 1: "Make them shorter"
- [ ] Follow-up 2: "Add more urgency"
- [ ] Context preserved across 3+ turns
- [ ] Suggestions extracted correctly each turn

### Error Tests:
- [ ] Handle OpenAI API timeout
- [ ] Handle stream interruption
- [ ] Handle malformed suggestion format
- [ ] Display error message to user

### Integration Tests:
- [ ] Apply button triggers confirmation modal
- [ ] Create Tests button triggers modal with correct text
- [ ] Chat closes after confirmation
- [ ] User returns to replacement panel
- [ ] Can open chat again for another headline

---

## Notes

- This is a greenfield project, no existing chat to integrate with
- YOLO mode: no unit tests required, manual browser testing sufficient
- Streaming is complex - allocate extra time for debugging
- Test in different browsers (Chrome, Firefox) to ensure SSE compatibility
- See `docs/architecture/streaming-implementation.md` for detailed spec
- See `docs/architecture/validation-report.md` for OpenAI SDK streaming patterns
- Alternative to SSE: WebSockets (more complex, not recommended for MVP)

---

**Epic Owner:** Backend Engineer (co-worker)
**Created:** 2025-11-04
**Last Updated:** 2025-11-04
**Priority:** High - Can start once Epic 3 components are in master
