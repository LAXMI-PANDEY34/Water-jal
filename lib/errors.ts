/**
 * Safe error-mapping utilities to avoid leaking internal Supabase, database,
 * or JavaScript error details to end users.
 */

export const DEFAULT_USER_ERROR = "Something went wrong. Please try again.";

/**
 * Logs the full internal error on the server/console and returns a safe,
 * generic message suitable for displaying in the UI.
 *
 * @param error Caught error or Supabase error object
 * @param context Short identifier for log diagnosis (e.g. "createOrderAction")
 * @param fallback Optional user-safe fallback message
 * @returns Safe generic user-facing message
 */
export function toSafeErrorMessage(
  error: unknown,
  context: string,
  fallback: string = DEFAULT_USER_ERROR
): string {
  console.error(`[Water-Jal:${context}]`, error);
  return fallback;
}
