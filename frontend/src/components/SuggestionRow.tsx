import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { HeadlineData } from '@/types';

interface SuggestionRowProps {
  headline: HeadlineData;
  suggestion: string | undefined;
  isLoading: boolean;
  onApply: (headlineId: string, suggestion: string) => void;
  onCreateTest: (headlineId: string, suggestion: string) => void;
  onGenerateVariants: (headlineId: string) => void;
  onBrainstorm: (headlineId: string) => void;
}

export default function SuggestionRow({
  headline,
  suggestion,
  isLoading,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onBrainstorm,
}: SuggestionRowProps) {
  return (
    <div className="p-4 border rounded-md bg-white space-y-3">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Original</h3>
        <p className="text-sm text-gray-900">{headline.text}</p>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">AI Suggestion</h3>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : suggestion ? (
          <p className="text-sm text-blue-900 font-medium">{suggestion}</p>
        ) : (
          <p className="text-sm text-red-600">Failed to generate suggestion</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => suggestion && onApply(headline.id, suggestion)}
          disabled={isLoading || !suggestion}
          size="sm"
        >
          Apply
        </Button>
        <Button
          variant="outline"
          onClick={() => suggestion && onCreateTest(headline.id, suggestion)}
          disabled={isLoading || !suggestion}
          size="sm"
        >
          Create Tests
        </Button>
        <Button
          variant="outline"
          onClick={() => onGenerateVariants(headline.id)}
          disabled={isLoading || !suggestion}
          size="sm"
        >
          Generate Variants
        </Button>
        <Button
          variant="outline"
          onClick={() => onBrainstorm(headline.id)}
          disabled={isLoading}
          size="sm"
        >
          Brainstorm
        </Button>
      </div>
    </div>
  );
}
