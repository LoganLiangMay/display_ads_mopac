import { useEffect, useState } from 'react';
import { useAppContext } from './contexts/AppContext';
import AppRouter from './components/AppRouter';
import AIChatSidebar from './components/AIChatSidebar';
import FloatingAIButton from './components/FloatingAIButton';

function App() {
  const { state, actions } = useAppContext();
  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);

  // Log component mount
  useEffect(() => {
    console.log('✅ AIChatSidebar mounted');
    return () => console.log('🧹 AIChatSidebar unmounted');
  }, []);

  // TODO: Replace with real OpenAI API integration in Epic 5
  // See docs/architecture/openai-integration.md for streaming implementation details
  const handleSendMessage = (userInput: string) => {
    // Add user message
    actions.addChatMessage({
      role: 'user',
      content: userInput,
      timestamp: Date.now(),
    });

    // Show loading state
    setIsGeneratingResponse(true);

    // Simulate AI response delay
    setTimeout(() => {
      actions.addChatMessage({
        role: 'assistant',
        content: "I'm an AI assistant (integration coming soon in Epic 5!)",
        timestamp: Date.now(),
      });
      setIsGeneratingResponse(false);
    }, 500);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Main Content */}
      <main className="flex-1">
        <AppRouter />
      </main>

      {/* AI Chat Sidebar */}
      <AIChatSidebar
        isOpen={state.isSidebarOpen}
        onToggle={actions.toggleSidebar}
        messages={state.chatMessages}
        onSendMessage={handleSendMessage}
      />

      {/* Floating Reopen Button (only when sidebar is closed) */}
      {!state.isSidebarOpen && (
        <FloatingAIButton onClick={actions.toggleSidebar} />
      )}

      {/* Loading Indicator for AI Response (optional enhancement) */}
      {isGeneratingResponse && state.isSidebarOpen && (
        <div className="fixed bottom-24 right-8 bg-white px-3 py-2 rounded-lg shadow-md border border-gray-200 text-sm text-gray-600">
          <span className="animate-pulse">AI is typing...</span>
        </div>
      )}
    </div>
  );
}

export default App;
