import { useEffect } from "react";
import SelectedHeadlinesPanel from "./SelectedHeadlinesPanel";
import SuggestionsPanel from "./SuggestionsPanel";
import type { HeadlineData } from "@/types";

interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[];
  suggestions: Record<string, string>;
  loadingSuggestions: Record<string, boolean>;
  onBack: () => void;
  onApply: (headlineId: string, suggestion: string) => void;
  onCreateTest: (headlineId: string, suggestion: string) => void;
  onGenerateVariants: (headlineId: string) => void;
  onBrainstorm: (headlineId: string) => void;
  onDone: () => void;
  setSuggestion: (headlineId: string, suggestion: string) => void;
  setLoadingSuggestion: (headlineId: string, loading: boolean) => void;
}

/**
 * Fetches a suggestion for a headline from the API
 */
async function fetchSuggestion(
  originalHeadline: string,
  category: string
): Promise<string> {
  const response = await fetch("/api/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      original_headline: originalHeadline,
      category: category,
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
  onBrainstorm,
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
            headline.text,
            headline.category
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
        <h1 className="text-2xl font-bold mb-6">
          Step 2: Replacement Suggestions
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
          <SelectedHeadlinesPanel
            headlines={selectedHeadlines}
            onBack={onBack}
          />

          <SuggestionsPanel
            headlines={selectedHeadlines}
            suggestions={suggestions}
            loadingSuggestions={loadingSuggestions}
            onApply={onApply}
            onCreateTest={onCreateTest}
            onGenerateVariants={onGenerateVariants}
            onBrainstorm={onBrainstorm}
            onDone={onDone}
          />
        </div>
      </div>
    </div>
  );
}
