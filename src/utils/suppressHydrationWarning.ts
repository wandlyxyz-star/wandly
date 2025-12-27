'use client'

/**
 * Utility to suppress hydration warnings for browser extensions
 */

// Browser extension attributes that commonly cause hydration mismatches
export const BROWSER_EXTENSION_ATTRIBUTES = [
  'data-dashlane-rid',
  'data-dashlane-classification',
  'data-dashlane-label',
  'data-lastpass-icon-root',
  'data-lastpass-root',
  'data-1password-ignore',
  'data-1password-uuid',
  'data-bitwarden-watching',
  'data-lpignore',
  'data-form-type',
] as const

/**
 * Check if hydration warning should be suppressed
 */
export function shouldSuppressHydrationWarning(element: Element): boolean {
  return BROWSER_EXTENSION_ATTRIBUTES.some(attr =>
    element.hasAttribute(attr)
  )
}

/**
 * Set up global error handler for hydration warnings
 */
export function setupHydrationErrorHandler() {
  if (typeof window !== 'undefined') {
    const originalError = console.error
    console.error = (...args) => {
      // Suppress specific hydration warnings from browser extensions
      if (args[0]?.includes?.('data-dashlane') ||
          args[0]?.includes?.('data-lastpass') ||
          args[0]?.includes?.('Hydration failed') ||
          args[0]?.includes?.('server rendered HTML didn\'t match')) {
        return
      }
      originalError.apply(console, args)
    }
  }
}