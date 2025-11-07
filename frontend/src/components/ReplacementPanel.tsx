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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-2xl font-bold">
            Step 2: Replacement Suggestions
          </h1>
          <DateRangePicker />
        </div>

        <div className="flex w-full border border-gray-300 rounded-lg overflow-hidden bg-white h-[calc(100vh-12rem)]">
          <div className="flex-1">
            <SelectedHeadlinesPanel
              headlines={selectedHeadlines}
              onBack={onBack}
            />
          </div>

          <div className="w-0.5 bg-gray-600"></div>

          <div className="flex-1">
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
    </div>
  );
}
