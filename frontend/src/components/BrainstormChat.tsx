import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useBrainstorm } from '../hooks/useBrainstorm';
import type { HeadlineData, Message } from '../types/index';

interface BrainstormChatProps {
  originalHeadline: HeadlineData;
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
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { streaming, currentMessage, suggestions, error, sendMessage, reset } = useBrainstorm();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory, currentMessage]);

  const handleSend = async () => {
    if (!userInput.trim() || streaming) return;

    // Input validation (max 500 chars)
    const trimmedInput = userInput.slice(0, 500).trim();

    const newUserMessage: Message = {
      role: 'user',
      content: trimmedInput,
      timestamp: Date.now()
    };

    setConversationHistory(prev => [...prev, newUserMessage]);
    setUserInput('');

    await sendMessage(conversationHistory, trimmedInput);
  };

  // Add completed AI message to history after streaming completes
  useEffect(() => {
    if (!streaming && currentMessage && !error) {
      const aiMessage: Message = {
        role: 'assistant',
        content: currentMessage,
        timestamp: Date.now()
      };
      setConversationHistory(prev => [...prev, aiMessage]);
    }
  }, [streaming, currentMessage, error]);

  const handleClose = () => {
    reset();
    setConversationHistory([]);
    setUserInput('');
    onClose();
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !streaming) {
      handleSend();
    }
  };

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">

        <DialogHeader>
          <DialogTitle>Brainstorm Headlines</DialogTitle>
          <p className="text-sm text-gray-500 mt-1">Original: {originalHeadline.text}</p>
        </DialogHeader>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto space-y-3 px-6 py-4">
          {conversationHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`message p-3 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-blue-100 ml-auto max-w-[80%]'
                  : 'bg-gray-100 max-w-[80%]'
              }`}
            >
              <span className="text-xs font-semibold text-gray-600">
                {msg.role === 'user' ? 'You' : 'AI Assistant'}
              </span>
              <p className="text-sm mt-1 whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}

          {/* Streaming message */}
          {streaming && (
            <div className="message bg-gray-100 p-3 rounded-lg max-w-[80%]">
              <span className="text-xs font-semibold text-gray-600">AI Assistant</span>
              <p className="text-sm mt-1 whitespace-pre-wrap">
                {currentMessage || 'AI is thinking...'}
                {currentMessage && <span className="animate-pulse">▊</span>}
              </p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="message bg-red-100 p-3 rounded-lg border border-red-200">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="suggestions border-t px-6 pt-3 max-h-48 overflow-y-auto">
            <h4 className="text-sm font-semibold mb-2">Suggestions:</h4>
            <ul className="space-y-2">
              {suggestions.map((suggestion, idx) => (
                <li
                  key={idx}
                  className="flex justify-between items-center p-2 bg-green-50 rounded border border-green-200"
                >
                  <span className="text-sm">{suggestion}</span>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => onApply(suggestion)}>
                      Apply
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onCreateTest(suggestion)}>
                      Create Tests
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Chat Input */}
        <div className="chat-input border-t px-6 py-3 flex gap-2">
          <Input
            placeholder="e.g., 'Make it shorter and more urgent'"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={streaming}
            maxLength={500}
          />
          <Button onClick={handleSend} disabled={streaming || !userInput.trim()}>
            {streaming ? 'Sending...' : 'Send'}
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Done
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
