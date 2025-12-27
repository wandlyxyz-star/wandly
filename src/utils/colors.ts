// Color mapping for 14 main parent categories - each completely unique
// Using all 10 base Chakra colors + 4 distinct light/dark variants
const CATEGORY_COLOR_MAP: Record<string, string> = {
  "Politics": "yellow.500",           // Yellow
  "Sports": "green.500",              // Green
  "Crypto": "orange.500",             // Orange
  "Business": "blue.500",             // Blue
  "Entertainment": "purple.500",      // Purple
  "Technology": "cyan.500",           // Cyan
  "Science": "teal.500",              // Teal
  "News & Current Events": "red.500", // Red
  "Weather & Climate": "blue.200",    // Light Blue (visually distinct from blue.500)
  "Gaming": "pink.500",               // Pink
  "Culture & Society": "green.200",   // Light Green/Mint (visually distinct from green.500)
  "Geopolitics": "orange.700",        // Dark Orange/Brown (visually distinct from orange.500)
  "Prominent Figures": "purple.300",  // Light Purple/Lavender (visually distinct from purple.500)
  "Other": "gray.500",                // Gray
};

// Helper function to get category color using Chakra color names with shades
export const getCategoryColor = (category: string): string => {
  // Ensure category is a string and handle null/undefined
  if (!category || typeof category !== 'string') {
    return "gray";
  }

  // Check for exact match in our mapping
  const exactMatch = CATEGORY_COLOR_MAP[category];
  if (exactMatch) {
    // Extract base color (before the dot)
    return exactMatch.split('.')[0];
  }

  // Fallback to consistent hash-based color for unknown categories
  const fallbackColors = ["blue", "teal", "purple", "green", "orange", "red", "pink", "yellow", "cyan"];
  const hash = category.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  return fallbackColors[Math.abs(hash) % fallbackColors.length];
};

// Helper function to get the full color with shade (e.g., "red.300")
export const getCategoryColorWithShade = (category: string): string => {
  // Ensure category is a string and handle null/undefined
  if (!category || typeof category !== 'string') {
    return "gray.500";
  }

  // Check for exact match in our mapping
  const exactMatch = CATEGORY_COLOR_MAP[category];
  if (exactMatch) {
    return exactMatch;
  }

  // Fallback
  return `${getCategoryColor(category)}.500`;
};

// Function to sort categories alphabetically
export const sortCategoriesAlphabetically = (categories: string[]): string[] => {
  return [...categories]
    .filter((category): category is string => typeof category === 'string' && category != null && category !== '')
    .sort((a, b) => {
      // Type safety check
      if (typeof a !== 'string' || typeof b !== 'string') {
        return 0;
      }
      // Simple alphabetical sort
      return a.localeCompare(b);
    });
};