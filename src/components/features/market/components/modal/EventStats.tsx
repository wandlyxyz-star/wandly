import { VStack, Text, Grid, Box, HStack } from "@chakra-ui/react";
import { MessageCircle, Users, Clock, Database } from "lucide-react";

interface Event {
  comment_count: number;
  created_at: string;
  updated_at: string;
  last_fetched_at?: string;
  volume: number;
  liquidity: number;
}

interface EventStatsProps {
  event: Event;
  formatCompactCurrency: (amount: number) => string;
  formatDateTime: (dateString: string) => string;
  getEventJsonNumber: (event: Event, key: string) => number | null;
}

export const EventStats = ({
  event,
  formatDateTime,
  getEventJsonNumber,
}: EventStatsProps) => {
  const participantCount = getEventJsonNumber(event, 'participants') || getEventJsonNumber(event, 'trader_count');

  return (
    <VStack align="stretch" gap={3}>
      <Text fontSize="lg" fontWeight="600">Event Statistics</Text>
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={4}>
        <Box
          p={4}
          bg="gray.800"
          borderRadius="lg"
          border="1px solid"
          borderColor="gray.700"
        >
          <HStack gap={3}>
            <MessageCircle size={20} color="teal" />
            <VStack align="start" gap={0}>
              <Text fontSize="sm" color="gray.400">Comments</Text>
              <Text fontSize="lg" fontWeight="600">
                {event.comment_count.toLocaleString()}
              </Text>
            </VStack>
          </HStack>
        </Box>

        {participantCount && (
          <Box
            p={4}
            bg="gray.800"
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.700"
          >
            <HStack gap={3}>
              <Users size={20} color="blue" />
              <VStack align="start" gap={0}>
                <Text fontSize="sm" color="gray.400">Participants</Text>
                <Text fontSize="lg" fontWeight="600">
                  {participantCount.toLocaleString()}
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}

        <Box
          p={4}
          bg="gray.800"
          borderRadius="lg"
          border="1px solid"
          borderColor="gray.700"
        >
          <HStack gap={3}>
            <Clock size={20} color="orange" />
            <VStack align="start" gap={0}>
              <Text fontSize="sm" color="gray.400">Created</Text>
              <Text fontSize="sm" fontWeight="600">
                {formatDateTime(event.created_at)}
              </Text>
            </VStack>
          </HStack>
        </Box>

        {event.last_fetched_at && (
          <Box
            p={4}
            bg="gray.800"
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.700"
          >
            <HStack gap={3}>
              <Database size={20} color="purple" />
              <VStack align="start" gap={0}>
                <Text fontSize="sm" color="gray.400">Last Updated</Text>
                <Text fontSize="sm" fontWeight="600">
                  {formatDateTime(event.last_fetched_at)}
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}
      </Grid>
    </VStack>
  );
};