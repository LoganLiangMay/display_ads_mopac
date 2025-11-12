# API Specifications

**Version:** 2.0
**Updated:** 2025-11-04 (Tabbed Step 1 flow redesign)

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

## Endpoint 1: Generate Performance Report (Step 0)

**Endpoint:** `POST /api/generate-report`

**Purpose:** Triggers report generation based on user-configured thresholds (Step 0 → Step 1 transition)

**Request Body:**
```json
{
  "thresholds": {
    "lowPerformers": {
      "minOpportunities": 1000,
      "maxEfficiency": 60
    },
    "highPerformers": {
      "minOpportunities": 1000,
      "minEfficiency": 80
    }
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "reportGenerated": true
}
```

**Error Responses:**
- `400 Bad Request`: Invalid threshold values
- `500 Internal Server Error`: Report generation failure

**Implementation Notes:**
- Validates threshold inputs (minOpportunities > 0, efficiency 0-100%)
- Stores thresholds in backend session/memory for subsequent GET /api/performance-report call
- Optionally pre-generates report data in background (or defer to GET endpoint)
- Returns immediately (report data fetched via GET /api/performance-report)

---

## Endpoint 2: Get Performance Report (Step 1)

**Endpoint:** `GET /api/performance-report`

**Purpose:** Fetches aggregated performance data for tabbed report display

**Query Parameters:**
None (uses thresholds from POST /api/generate-report)

**Request Example:**
```bash
GET /api/performance-report
```

**Response (200 OK):**
```json
{
  "lowPerformers": {
    "categories": [
      {
        "category": "Offer",
        "impressions": 125000,
        "opportunities": 312500,
        "efficiency": 40.0
      },
      {
        "category": "CTA",
        "impressions": 98000,
        "opportunities": 245000,
        "efficiency": 40.0
      }
    ],
    "assets": [
      {
        "id": "hl_001",
        "category": "Discount",
        "text": "Book Oceanfront Suite - Save 30%",
        "impressions": 1250,
        "opportunities": 3125,
        "efficiency": 40.0,
        "hasRichMetrics": true,
        "clicks": 30,
        "conversions": 5,
        "ctr": 2.4,
        "cvr": 16.67,
        "cpc": 15.50,
        "cpa": 93.00,
        "revenue": 1250.00,
        "spend": 465.00,
        "roas": 2.69
      },
      {
        "id": "hl_002",
        "category": "Amenities",
        "text": "Downtown Hotel - Free Parking",
        "impressions": 980,
        "opportunities": 2450,
        "efficiency": 40.0,
        "hasRichMetrics": false,
        "clicks": null,
        "conversions": null,
        "ctr": null,
        "cvr": null,
        "cpc": null,
        "cpa": null,
        "revenue": null,
        "spend": null,
        "roas": null
      }
    ],
    "count": 65
  },
  "highPerformers": {
    "categories": [
      {
        "category": "Urgency",
        "impressions": 210000,
        "opportunities": 245000,
        "efficiency": 85.7
      }
    ],
    "assets": [
      {
        "id": "hl_150",
        "category": "Availability",
        "text": "Last 2 Rooms - Book Tonight",
        "impressions": 2100,
        "opportunities": 2450,
        "efficiency": 85.7,
        "hasRichMetrics": true,
        "clicks": 84,
        "conversions": 12,
        "ctr": 4.0,
        "cvr": 14.29,
        "cpc": 18.75,
        "cpa": 131.25,
        "revenue": 3600.00,
        "spend": 1575.00,
        "roas": 2.29
      }
    ],
    "count": 23
  }
}
```

**Error Responses:**
- `400 Bad Request`: No thresholds configured (user didn't complete Step 0)
- `500 Internal Server Error`: Data loading or aggregation failure

**Implementation Notes:**
- **Low Performers:** `efficiency < thresholds.lowPerformers.maxEfficiency` AND `opportunities >= thresholds.lowPerformers.minOpportunities`
- **High Performers:** `efficiency >= thresholds.highPerformers.minEfficiency` AND `opportunities >= thresholds.highPerformers.minOpportunities`
- **Rich Metrics:** Each asset includes `hasRichMetrics` boolean flag. When true, rich metrics fields (clicks, conversions, ctr, cvr, cpc, cpa, revenue, spend, roas) are populated. When false, these fields are null.
- Frontend should adapt table columns based on presence of rich metrics in returned dataset
- **Category Aggregation:** Group assets by category, sum impressions/opportunities, calculate avg efficiency
- **Asset Sorting:** Sort low performers by efficiency ascending (worst first), high performers by efficiency descending (best first)
- Load from `backend/src/data/headlines.json` (in-memory cache)
- Efficiency calculation: `(impressions / opportunities) × 100`

---

## Endpoint 3: Generate Suggestion (Step 2)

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

## Endpoint 4: Generate Variants (Step 2 - Path C)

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

## Endpoint 5: Brainstorm (Streaming) (Path D)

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
