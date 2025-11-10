import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Handle fetch response errors consistently
 * Throws an Error with the API error message or fallback
 */
export async function handleFetchError(response: Response, fallbackMessage: string): Promise<never> {
  const errorData = await response.json().catch(() => ({
    error: `HTTP ${response.status}: ${response.statusText}`,
  }));
  throw new Error(errorData.error || fallbackMessage);
}
