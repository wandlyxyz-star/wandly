import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { sortCategoriesAlphabetically } from "@/utils/colors";

export const useCategories = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["categories-api"],
    queryFn: async (): Promise<string[]> => {
      console.log('🔄 Fetching categories from /categories API endpoint...');

      try {
        // Use the dedicated /categories endpoint - much faster!
        const response = await apiClient.getCategories();

        // Extract category names from the response
        const categories = response.categories || [];
        const categoryNames = categories.map((cat: string | { category?: string; name?: string }) => {
          // Handle both string and object responses
          if (typeof cat === 'string') {
            return cat;
          }
          return cat.category || cat.name || '';
        }).filter(Boolean);

        console.log(`✅ Found ${categoryNames.length} categories from API`);

        // Sort alphabetically and return
        return sortCategoriesAlphabetically(categoryNames);
      } catch (error) {
        console.error('❌ Error fetching categories:', error);
        return [];
      }
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    refetchInterval: false,
    retry: 1,
  });

  return {
    categories: data || [],
    isLoading,
    error: error?.message || null,
  };
};