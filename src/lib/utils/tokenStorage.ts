/**
 * Token Storage Utility
 * Manages JWT token in localStorage
 *
 * Security Notes:
 * - localStorage is safe for JWT tokens in SPAs (vs cookies for XSS protection)
 * - Tokens are httpOnly on backend, client only stores for API calls
 * - Auto-logout on token expiration is handled by API client
 */

const TOKEN_KEY = "wandly_auth_token";

/**
 * Save JWT token to localStorage
 */
export const saveToken = (token: string): void => {
  if (typeof window === "undefined") {
    console.warn("⚠️ saveToken called on server-side");
    return; // SSR check
  }
  try {
    localStorage.setItem(TOKEN_KEY, token);
    console.log("✅ Token saved to localStorage:", {
      key: TOKEN_KEY,
      token_preview: token.substring(0, 20) + "...",
      token_length: token.length
    });
  } catch (error) {
    console.error("❌ Failed to save token:", error);
  }
};

/**
 * Get JWT token from localStorage
 */
export const getToken = (): string | null => {
  if (typeof window === "undefined") {
    console.log("⚠️ getToken called on server-side");
    return null; // SSR check
  }
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    console.log("🔑 getToken called:", {
      has_token: !!token,
      token_preview: token ? token.substring(0, 20) + "..." : "null",
      token_length: token?.length || 0
    });
    return token;
  } catch (error) {
    console.error("❌ Failed to get token:", error);
    return null;
  }
};

/**
 * Remove JWT token from localStorage
 */
export const removeToken = (): void => {
  if (typeof window === "undefined") return; // SSR check
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error("Failed to remove token:", error);
  }
};

/**
 * Check if token exists in localStorage
 */
export const hasToken = (): boolean => {
  return getToken() !== null;
};
