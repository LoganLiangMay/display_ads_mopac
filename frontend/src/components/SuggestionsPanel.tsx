import { Button } from '@/components/ui/button';
import SuggestionRow from './SuggestionRow';
import type { HeadlineData } from '@/types';

interface SuggestionsPanelProps {
  headlines: HeadlineData[];
  suggestions: Record<number, string>;
  loadingSuggestions: Record<number, boolean>;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
}

export default function SuggestionsPanel({
  headlines,
  suggestions,
  loadingSuggestions,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onDone,
}: SuggestionsPanelProps) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex-1 px-6 py-6 min-h-0 overflow-hidden">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">AI Suggestions</h2>
        </div>
        <div className="h-full overflow-y-auto space-y-4">
          {headlines.map((headline) => (
            <SuggestionRow
              key={headline.id}
              headline={headline}
              suggestion={suggestions[headline.id]}
              isLoading={loadingSuggestions[headline.id] || false}
              onApply={onApply}
              onCreateTest={onCreateTest}
              onGenerateVariants={onGenerateVariants}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200 px-6 py-4 flex-shrink-0">
        <Button onClick={onDone} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
          Done
        </Button>
      </div>
    </div>
  );
}
