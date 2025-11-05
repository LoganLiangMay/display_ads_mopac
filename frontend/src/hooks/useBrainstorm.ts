import { useState } from 'react';
import type { Message } from '../types/index';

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
            } catch {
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
