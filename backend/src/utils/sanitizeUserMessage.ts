/**
 * Sanitize user message to prevent prompt injection attacks
 *
 * Replaces "system:" and "assistant:" keywords to prevent role confusion
 * in the conversation history. Also limits length to prevent token abuse.
 *
 * @param message - The raw user message
 * @returns Sanitized message (max 500 chars)
 */
export function sanitizeUserMessage(message: string): string {
  return message
    .replace(/system:/gi, '[SYSTEM]') // Prevent system prompt injection
    .replace(/assistant:/gi, '[ASSISTANT]') // Prevent assistant role injection
    .slice(0, 500) // Limit to 500 chars
    .trim();
}
