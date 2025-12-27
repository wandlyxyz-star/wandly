// MarketTablePagination.tsx
import { HStack, IconButton, Text, Input } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NoSSR } from "@/components/common/NoSSR";

interface MarketTablePaginationProps {
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalResults: number;
  onPageChange: (page: number) => void;
}

export const MarketTablePagination = ({
  currentPage,
  totalPages,
  startIndex,
  endIndex,
  totalResults,
  onPageChange,
}: MarketTablePaginationProps) => {
  return (
    <HStack justify="space-between" mt={6}>
      <Text fontSize="sm" color="fg.muted">
        Showing {startIndex + 1} to {endIndex} of {totalResults} results
      </Text>

      <HStack gap={2}>
        <IconButton
          variant="ghost"
          size="sm"
          color="fg.muted"
          _hover={{ bg: "bg.subtle", color: "colorPalette.500" }}
          _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
          borderRadius="8px"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft />
        </IconButton>

        <HStack gap={1} align="center">
          <Text fontSize="sm">Page</Text>
          <NoSSR fallback={<Text fontSize="sm" px={3}>{currentPage}</Text>}>
            <Input
              value={currentPage}
              onChange={(e) => {
                const newPage = parseInt(e.target.value);
                if (!isNaN(newPage) && newPage >= 1 && newPage <= totalPages) {
                  onPageChange(newPage);
                }
              }}
              onBlur={(e) => {
                const newPage = parseInt(e.target.value);
                if (isNaN(newPage) || newPage < 1) {
                  onPageChange(1);
                } else if (newPage > totalPages) {
                  onPageChange(totalPages);
                }
              }}
              size="xs"
              w="50px"
              textAlign="center"
              bg="black"
              border="1px solid"
              borderColor="border.subtle"
              fontSize="sm"
              suppressHydrationWarning
            />
          </NoSSR>
          <Text fontSize="sm">of {totalPages}</Text>
        </HStack>

        <IconButton
          variant="ghost"
          size="sm"
          color="fg.muted"
          _hover={{ bg: "bg.subtle", color: "colorPalette.500" }}
          _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
          borderRadius="8px"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight />
        </IconButton>
      </HStack>
    </HStack>
  );
};
