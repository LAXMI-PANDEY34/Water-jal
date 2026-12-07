/**
 * Open-redirect protection helper for authentication and middleware redirects.
 */

/**
 * Validates that a redirect target is a safe internal relative path.
 * Rejects protocol-relative URLs ("//"), backslash prefixes ("/\\"),
 * explicit schemes ("://"), control characters, and empty/non-slash inputs.
 *
 * @param path Candidate redirect path from query string or request
 * @param fallback Safe fallback path (defaults to "/")
 * @returns Validated internal path or fallback
 */
export function getSafeRedirect(path: string | null | undefined, fallback: string = "/"): string {
  if (typeof path !== "string" || path.length === 0) {
    return fallback;
  }

  if (/[\u0000-\u001F\u007F]/.test(path)) {
    return fallback;
  }

  if (!path.startsWith("/")) {
    return fallback;
  }

  if (path.startsWith("//") || path.startsWith("/\\")) {
    return fallback;
  }

  if (path.includes("://")) {
    return fallback;
  }

  return path;
}
