import { useEffect } from "react";
import SelectedHeadlinesPanel from "./SelectedHeadlinesPanel";
import SuggestionsPanel from "./SuggestionsPanel";
import type { HeadlineData } from "@/types";
import { DateRangePicker } from "@/components/shared/DateRangePicker";

interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[];
  suggestions: Record<number, string>;
  loadingSuggestions: Record<number, boolean>;
  onBack: () => void;
  onApply: (headlineId: number, suggestion: string) => void;
  onCreateTest: (headlineId: number, suggestion: string) => void;
  onGenerateVariants: (headlineId: number) => void;
  onDone: () => void;
  setSuggestion: (headlineId: number, suggestion: string) => void;
  setLoadingSuggestion: (headlineId: number, loading: boolean) => void;
}

/**
 * Fetches a suggestion for a headline from the API
 */
async function fetchSuggestion(
  originalHeadline: string
): Promise<string> {
  const response = await fetch("/api/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      original_headline: originalHeadline,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  return data.suggestion || "";
}

export default function ReplacementPanel({
  selectedHeadlines,
  suggestions,
  loadingSuggestions,
  onBack,
  onApply,
  onCreateTest,
  onGenerateVariants,
  onDone,
  setSuggestion,
  setLoadingSuggestion,
}: ReplacementPanelProps) {
  // Fetch suggestions for all selected headlines when selection changes
  useEffect(() => {
    const fetchAllSuggestions = async () => {
      const fetchPromises = selectedHeadlines.map(async (headline) => {
        // Skip if suggestion already exists
        if (suggestions[headline.id]) {
          return;
        }

        setLoadingSuggestion(headline.id, true);
        try {
          const suggestion = await fetchSuggestion(
            headline.text
          );
          setSuggestion(headline.id, suggestion);
        } catch (error) {
          console.error(
            `Failed to fetch suggestion for headline ${headline.id}:`,
            error
          );
          // Set empty string to indicate error
          setSuggestion(headline.id, "");
        } finally {
          setLoadingSuggestion(headline.id, false);
        }
      });

      await Promise.allSettled(fetchPromises);
    };

    if (selectedHeadlines.length > 0) {
      fetchAllSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHeadlines.map((h) => h.id).join(",")]); // Run when selected headline IDs change

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Replacement Suggestions</h1>
            <p className="text-sm text-gray-600 mt-1">Review and apply AI-generated replacements</p>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Split Panel Container */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="w-[50vw] border-r border-gray-200 overflow-hidden p-6">
          <SelectedHeadlinesPanel
            headlines={selectedHeadlines}
            onBack={onBack}
          />
        </div>

        <div className="w-[50vw] overflow-hidden p-6">
          <SuggestionsPanel
            headlines={selectedHeadlines}
            suggestions={suggestions}
            loadingSuggestions={loadingSuggestions}
            onApply={onApply}
            onCreateTest={onCreateTest}
            onGenerateVariants={onGenerateVariants}
            onDone={onDone}
          />
        </div>
      </div>
    </div>
  );
}
