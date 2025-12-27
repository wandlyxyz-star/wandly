// Utility functions for category handling across the application

export const getCategoryString = (category: string | object | unknown): string => {
  return typeof category === 'string' ? category : JSON.stringify(category);
};

export const getCategoryName = (category: string | { name?: string; category?: string; normalized_category?: string } | unknown): string => {
  if (typeof category === 'string') {
    return category;
  }
  if (category && typeof category === 'object') {
    // Prefer normalized_category if available
    if ('normalized_category' in category && category.normalized_category) {
      return (category as { normalized_category: string }).normalized_category;
    }
    if ('name' in category && category.name) {
      return (category as { name: string }).name;
    }
    if ('category' in category && category.category) {
      return (category as { category: string }).category;
    }
  }
  return 'General';
};

export const getCategoryKey = (category: string | object | unknown, index: number): string => {
  const categoryString = getCategoryString(category);
  return `${categoryString}-${index}`;
};