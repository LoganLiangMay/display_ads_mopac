import { Button } from '@/components/ui/button';
import SuggestionRow from './SuggestionRow';
import type { HeadlineData } from '@/types';

interface SuggestionsPanelProps {
  headlines: HeadlineData[];
  suggestions: Record<string, string>;
  loadingSuggestions: Record<string, boolean>;
  onApply: (headlineId: string, suggestion: string) => void;
  onCreateTest: (headlineId: string, suggestion: string) => void;
  onGenerateVariants: (headlineId: string) => void;
  onBrainstorm: (headlineId: string) => void;
  onDone: () => void;
}

export default function SuggestionsPanel({
  headlines,
  suggestions,
  loadingSuggestions,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onBrainstorm,
  onDone,
}: SuggestionsPanelProps) {
  return (
    <div className="flex flex-col h-full border rounded-lg bg-white shadow-sm">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Replacement Suggestions</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {headlines.map((headline) => (
          <SuggestionRow
            key={headline.id}
            headline={headline}
            suggestion={suggestions[headline.id]}
            isLoading={loadingSuggestions[headline.id] || false}
            onApply={onApply}
            onCreateTest={onCreateTest}
            onGenerateVariants={onGenerateVariants}
            onBrainstorm={onBrainstorm}
          />
        ))}
      </div>

      <div className="p-4 border-t">
        <Button onClick={onDone} className="w-full">
          Done
        </Button>
      </div>
    </div>
  );
}
