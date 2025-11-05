import { Sparkles } from 'lucide-react';
import { Button } from './ui/button';

interface FloatingAIButtonProps {
  onClick: () => void;
}

export default function FloatingAIButton({ onClick }: FloatingAIButtonProps) {
  return (
    <Button
      onClick={onClick}
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-indigo-600 hover:bg-indigo-700 shadow-lg transition-transform hover:scale-110 z-40"
      aria-label="Open AI sidebar"
    >
      <Sparkles className="w-6 h-6 text-white" />
    </Button>
  );
}
