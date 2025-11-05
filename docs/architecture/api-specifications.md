# API Specifications

## Base URL
```
http://localhost:3001/api
```

## Authentication
None required (internal tool, YOLO mode)

## Error Response Format
```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {} // Optional debugging info
}
```

---

## Endpoint 1: Get Headlines

**Endpoint:** `GET /api/headlines`

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `filter` | string | No | `all` | Filter type: `all`, `low_performers`, `high_performers` |
| `limit` | number | No | `1000` | Max results |

**Request Example:**
```bash
GET /api/headlines?filter=low_performers&limit=50
```

**Response (200 OK):**
```json
{
  "headlines": [
    {
      "id": "hl_001",
      "text": "Buy Now and Save 20%",
      "impressions": 1250,
      "impression_opportunities": 3125,
      "efficiency_metric": 40.0,
      "category": "Offer"
    }
  ],
  "count": 50,
  "filter": "low_performers"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid filter parameter
- `500 Internal Server Error`: Data loading failure

**Implementation Notes:**
- Low performers: `efficiency_metric < 60%`
- High performers: `efficiency_metric > 80%`
- Sort by `efficiency_metric` ascending (worst first) for low performers
- Load from `backend/src/data/headlines.json` (in-memory cache)

---

## Endpoint 2: Generate Suggestion

**Endpoint:** `POST /api/suggestions`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "category": "Offer",
  "context": "Black Friday sale for electronics" // Optional
}
```

**Response (200 OK):**
```json
{
  "suggestion": "Black Friday Deal: Save 20% on Electronics Today",
  "latency_ms": 2341
}
```

**Error Responses:**
- `400 Bad Request`: Missing `original_headline`
- `500 Internal Server Error`: OpenAI API failure
- `503 Service Unavailable`: OpenAI rate limit

**Implementation Notes:**
- Use OpenAI `gpt-4o` model
- Temperature: `0.7` (balance creativity & relevance)
- Max tokens: `50` (headlines are short)
- Prompt template in `backend/src/services/prompts.service.ts`
- Timeout: 10s (fail fast)

**Sample Prompt:**
```
You are an expert Google Ads copywriter. Generate ONE improved headline that:
- Is semantically related to: "{original_headline}"
- Fits the category: {category}
- Is max 30 characters
- Is compelling and distinct
- Uses proven ad copy techniques

Context: {context}

Output only the headline text, no explanation.
```

---

## Endpoint 3: Generate Variants

**Endpoint:** `POST /api/variants`

**Request Body:**
```json
{
  "original_headline": "Buy Now and Save 20%",
  "variants_count": 5
}
```

**Response (200 OK):**
```json
{
  "variants": [
    "Save 20% Today Only – Shop Now",
    "Limited Time: 20% Off Your Order",
    "Exclusive Deal: 20% Savings Inside",
    "Shop Smart, Save 20% – Act Fast",
    "Your 20% Discount Awaits – Click Here"
  ],
  "latency_ms": 3210
}
```

**Error Responses:**
- `400 Bad Request`: Invalid `variants_count` (must be 1-10)
- `500 Internal Server Error`: OpenAI API failure

**Implementation Notes:**
- Generate all 5 variants in single API call (more efficient than 5 separate calls)
- Use `n=5` parameter in OpenAI API or structure prompt to return JSON array
- Ensure variants are distinct (deduplicate if needed)
- Temperature: `0.9` (higher for diversity)

**Sample Prompt:**
```
Generate 5 distinct Google Ads headlines inspired by: "{original_headline}"

Requirements:
- All max 30 characters
- All semantically related but with different angles (urgency, value, exclusivity, etc.)
- No duplicates
- Compelling and click-worthy

Output as JSON array: ["variant1", "variant2", ...]
```

---

## Endpoint 4: Brainstorm (Streaming)

**Endpoint:** `POST /api/brainstorm`

**Request Body:**
```json
{
  "conversation_history": [
    {"role": "user", "content": "I need a headline for a summer sale"},
    {"role": "assistant", "content": "Great! Here are 3 options..."}
  ],
  "user_message": "Make them shorter and more urgent"
}
```

**Response (Server-Sent Events):**

Stream format:
```
event: message
data: {"type": "text", "content": "Here are "}

event: message
data: {"type": "text", "content": "shorter, urgent "}

event: message
data: {"type": "text", "content": "options:\n\n"}

event: suggestions
data: {"suggestions": ["Summer Sale Ends Soon!", "Last Chance: Save Big", "Hurry – Sale Ends Today"]}

event: done
data: {}
```

**Error Responses:**
- `400 Bad Request`: Malformed conversation history
- `500 Internal Server Error`: OpenAI streaming error

**Implementation Notes:**
- Use `text/event-stream` content type
- OpenAI SDK streaming with `stream: true`
- Parse suggestions from AI response (regex or structured output)
- Maintain conversation context (max 10 turns to avoid token limits)
- Streaming starts within 2s, completes within 5s total

**Frontend EventSource Example:**
```typescript
const eventSource = new EventSource('/api/brainstorm', {
  method: 'POST',
  body: JSON.stringify({ conversation_history, user_message })
});

eventSource.addEventListener('message', (e) => {
  const data = JSON.parse(e.data);
  if (data.type === 'text') {
    appendToChat(data.content);
  }
});

eventSource.addEventListener('suggestions', (e) => {
  const { suggestions } = JSON.parse(e.data);
  displaySuggestions(suggestions);
});

eventSource.addEventListener('done', () => {
  eventSource.close();
});
```

**System Prompt for Brainstorm:**
```
You are an expert Google Ads headline brainstorming assistant.

Your role:
- Help users iteratively refine headline ideas through conversation
- Generate 3-5 headline suggestions per response
- Respond to feedback like "shorter", "more casual", "add urgency"
- Maintain context across conversation turns
- Keep headlines max 30 characters

Format:
- First, respond conversationally to the user's request
- Then output suggestions as a list

Example:
"Absolutely! Here are shorter, more urgent options:

1. Summer Sale Ends Soon!
2. Last Day – Save Big
3. Hurry – Sale Ends Today"
```

---
