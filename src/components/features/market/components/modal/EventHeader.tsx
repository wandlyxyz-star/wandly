import { HStack, VStack, Text, Badge, Image, Box } from "@chakra-ui/react";
import { Calendar, TrendingUp, DollarSign } from "lucide-react";
import { getCategoryColor } from "@/utils/colors";

interface EventHeaderProps {
  title: string;
  category: string;
  subcategory?: string | null;
  imageUrl?: string;
  status: string;
  statusColor: string;
  volume: number;
  liquidity: number;
  endDate: string;
  formatCompactCurrency: (amount: number) => string;
  formatDateTime: (dateString: string) => string;
  getCategoryEmoji: (category: string) => string;
}

export const EventHeader = ({
  title,
  category,
  subcategory,
  imageUrl,
  status,
  statusColor,
  volume,
  liquidity,
  endDate,
  formatCompactCurrency,
  formatDateTime,
  getCategoryEmoji,
}: EventHeaderProps) => {
  return (
    <VStack align="stretch" gap={4}>
      {/* Title and Image */}
      <HStack gap={4} align="start">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            boxSize="80px"
            borderRadius="lg"
            objectFit="cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              if (target.nextElementSibling) {
                (target.nextElementSibling as HTMLElement).style.display = 'flex';
              }
            }}
          />
        ) : (
          <Box
            boxSize="80px"
            bg="gray.700"
            borderRadius="lg"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Text fontSize="2xl">{getCategoryEmoji(category)}</Text>
          </Box>
        )}
        <VStack align="start" flex={1} gap={2}>
          <Text fontSize="xl" fontWeight="600" lineHeight="shorter">
            {title}
          </Text>
          <HStack gap={2} wrap="wrap">
            <Badge
              colorScheme={getCategoryColor(category)}
              size="sm"
              borderRadius="full"
            >
              {category}
            </Badge>
            {subcategory && (
              <Badge colorScheme="gray" size="sm" borderRadius="full">
                {subcategory}
              </Badge>
            )}
            <Badge colorScheme={statusColor} size="sm" borderRadius="full">
              {status}
            </Badge>
          </HStack>
        </VStack>
      </HStack>

      {/* Stats Row */}
      <HStack gap={6} wrap="wrap">
        <HStack gap={2}>
          <DollarSign size={16} />
          <VStack align="start" gap={0}>
            <Text fontSize="sm" color="gray.400">Volume 24h</Text>
            <Text fontSize="md" fontWeight="600">
              {formatCompactCurrency(volume)}
            </Text>
          </VStack>
        </HStack>

        <HStack gap={2}>
          <TrendingUp size={16} />
          <VStack align="start" gap={0}>
            <Text fontSize="sm" color="gray.400">Liquidity</Text>
            <Text fontSize="md" fontWeight="600">
              {formatCompactCurrency(liquidity)}
            </Text>
          </VStack>
        </HStack>

        <HStack gap={2}>
          <Calendar size={16} />
          <VStack align="start" gap={0}>
            <Text fontSize="sm" color="gray.400">Ends</Text>
            <Text fontSize="md" fontWeight="600">
              {formatDateTime(endDate)}
            </Text>
          </VStack>
        </HStack>
      </HStack>
    </VStack>
  );
};