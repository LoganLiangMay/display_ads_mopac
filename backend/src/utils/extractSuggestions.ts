/**
 * Extract numbered suggestions from AI response text
 *
 * Parses numbered list format (e.g., "1. Headline\n2. Headline\n...")
 * and returns an array of suggestion strings.
 *
 * @param text - The full response text from AI
 * @returns Array of suggestion strings (max 5, max 30 chars each)
 */
export function extractSuggestions(text: string): string[] {
  // Extract numbered list items (e.g., "1. Headline text")
  const regex = /^\d+\.\s*(.+)$/gm;
  const matches = [...text.matchAll(regex)];

  const suggestions = matches
    .map((m) => m[1].trim())
    .filter((s) => s.length > 0 && s.length <= 30); // Max 30 chars

  return suggestions.slice(0, 5); // Max 5 suggestions
}
