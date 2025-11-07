# OpenAI Integration

## SDK Configuration

**File:** `backend/src/services/openai.service.ts`

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const MODELS = {
  GPT_4O: 'gpt-4o-2024-11-20', // Latest GPT-4o
  GPT_4O_MINI: 'gpt-4o-mini',   // Fallback if budget-conscious
};

export const CONFIG = {
  temperature: 0.7,
  max_tokens: 100,
  timeout: 10000, // 10s
};
```

## Prompt Templates

**File:** `backend/src/services/prompts.service.ts`

```typescript
export const SUGGESTION_PROMPT = (original: string, category: string, context?: string) => `
You are an expert Google Ads copywriter specializing in high-converting headlines.

Task: Generate ONE improved headline based on the original below.

Original Headline: "${original}"
Category: ${category}
${context ? `Context: ${context}` : ''}

Requirements:
- Max 30 characters (strict Google Ads limit)
- Semantically related to original (same intent/offer)
- More compelling and click-worthy
- Use proven ad copy techniques (urgency, value, curiosity)
- Distinct from original (don't just rephrase)

Output only the headline text. No quotation marks, no explanation.
`;

export const VARIANTS_PROMPT = (original: string) => `
You are an expert Google Ads copywriter.

Task: Generate 5 distinct alternative headlines inspired by: "${original}"

Requirements:
- All max 30 characters
- All semantically related but with different angles:
  1. Urgency-focused
  2. Value-focused
  3. Curiosity-driven
  4. Social proof
  5. Benefit-oriented
- No duplicates
- All compelling and actionable

Output as JSON array only:
["variant1", "variant2", "variant3", "variant4", "variant5"]
`;

export const BRAINSTORM_SYSTEM_PROMPT = `
You are an expert Google Ads headline brainstorming assistant.

Your role:
- Help marketers iteratively develop headline ideas through conversation
- Generate 3-5 headline suggestions per response
- Respond to refinement requests ("shorter", "more casual", "add urgency", etc.)
- Maintain context across conversation turns
- Keep all headlines max 30 characters (Google Ads requirement)

Response format:
1. First, acknowledge the user's request conversationally
2. Then provide 3-5 numbered headline suggestions

Example:
"Absolutely! Here are shorter, more urgent options:

1. Summer Sale Ends Soon!
2. Last Day – Save Big
3. Hurry – Sale Ends Today
4. Final Hours – Don't Miss Out
5. Act Now – Limited Time"

Be helpful, creative, and responsive to feedback.
`;
```

## Streaming Implementation (Path D)

**Backend SSE Handler:**

```typescript
import { Router } from 'express';
import { openai, MODELS, BRAINSTORM_SYSTEM_PROMPT } from '../services/openai.service';

router.post('/brainstorm', async (req, res) => {
  const { conversation_history, user_message } = req.body;

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const messages = [
      { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
      ...conversation_history,
      { role: 'user', content: user_message }
    ];

    const stream = await openai.chat.completions.create({
      model: MODELS.GPT_4O,
      messages,
      stream: true,
      temperature: 0.8,
      max_tokens: 300,
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      fullResponse += content;

      // Send text chunk
      res.write(`event: message\n`);
      res.write(`data: ${JSON.stringify({ type: 'text', content })}\n\n`);
    }

    // Extract suggestions from response
    const suggestions = extractSuggestions(fullResponse);

    // Send suggestions
    res.write(`event: suggestions\n`);
    res.write(`data: ${JSON.stringify({ suggestions })}\n\n`);

    // Send done event
    res.write(`event: done\n`);
    res.write(`data: {}\n\n`);

    res.end();
  } catch (error) {
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
});

function extractSuggestions(text: string): string[] {
  // Regex to extract numbered list items
  const regex = /^\d+\.\s*(.+)$/gm;
  const matches = [...text.matchAll(regex)];
  return matches.map(m => m[1].trim()).filter(s => s.length <= 30);
}
```

**Frontend EventSource Consumer:**

```typescript
// frontend/src/hooks/useBrainstorm.ts
export function useBrainstorm() {
  const [streaming, setStreaming] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const sendMessage = async (conversationHistory: Message[], userMessage: string) => {
    setStreaming(true);
    setCurrentMessage('');
    setSuggestions([]);

    const response = await fetch('/api/brainstorm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation_history: conversationHistory, user_message: userMessage }),
    });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(6));

          if (data.type === 'text') {
            setCurrentMessage(prev => prev + data.content);
          } else if (data.suggestions) {
            setSuggestions(data.suggestions);
          }
        }
      }
    }

    setStreaming(false);
  };

  return { streaming, currentMessage, suggestions, sendMessage };
}
```

---
