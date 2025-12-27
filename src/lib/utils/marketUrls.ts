/**
 * Market URL utilities with platform referral codes
 */

/**
 * Add referral parameters to market URLs based on platform
 * @param url - The original market URL
 * @param platform - The platform name (e.g., 'Polymarket', 'Opinion')
 * @returns URL with appropriate referral parameter added
 */
export const getMarketUrlWithReferral = (url: string, platform?: string): string => {
  if (!url) return url;

  const normalizedPlatform = platform?.toLowerCase();

  // Polymarket referral
  if (normalizedPlatform === 'polymarket') {
    return url.includes('?') ? `${url}&via=wandly` : `${url}?via=wandly`;
  }

  // Opinion referral
  if (normalizedPlatform === 'opinion') {
    return url.includes('?') ? `${url}&code=1SfARl` : `${url}?code=1SfARl`;
  }

  return url;
};

/**
 * Detect platform from URL and add appropriate referral
 * @param url - The market URL
 * @returns URL with referral parameter if platform is recognized
 */
export const getMarketUrlWithAutoReferral = (url: string): string => {
  if (!url) return url;

  // Detect platform from URL
  if (url.includes('polymarket.com')) {
    return url.includes('?') ? `${url}&via=wandly` : `${url}?via=wandly`;
  }

  if (url.includes('opinion.trade')) {
    return url.includes('?') ? `${url}&code=1SfARl` : `${url}?code=1SfARl`;
  }

  return url;
};
