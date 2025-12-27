import { VStack, Text, HStack, Badge, Box, Grid } from "@chakra-ui/react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Outcome {
  id: string;
  title: string;
  price: number;
  outcome: string;
  tokens?: number;
}

interface EventOutcomesProps {
  outcomes?: Outcome[];
  formatCompactCurrency: (amount: number) => string;
}

export const EventOutcomes = ({
  outcomes,
  formatCompactCurrency,
}: EventOutcomesProps) => {
  if (!outcomes || outcomes.length === 0) return null;

  return (
    <VStack align="stretch" gap={3}>
      <Text fontSize="lg" fontWeight="600">Market Outcomes</Text>
      <Grid templateColumns="repeat(auto-fit, minmax(250px, 1fr))" gap={3}>
        {outcomes.map((outcome) => (
          <Box
            key={outcome.id}
            p={4}
            bg="gray.500"
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.400"
            _hover={{
              borderColor: "teal.500",
              bg: "gray.600"
            }}
            transition="all 0.2s"
          >
            <VStack align="stretch" gap={2}>
              <HStack justify="space-between" align="start">
                <Text fontSize="md" fontWeight="600" flex={1}>
                  {outcome.title}
                </Text>
                <Badge
                  colorScheme={outcome.price > 0.5 ? "green" : "red"}
                  size="sm"
                  borderRadius="full"
                  gap={1}
                >
                  {outcome.price > 0.5 ? (
                    <TrendingUp size={12} />
                  ) : (
                    <TrendingDown size={12} />
                  )}
                  {(outcome.price * 100).toFixed(1)}%
                </Badge>
              </HStack>

              <VStack align="stretch" gap={1}>
                <HStack justify="space-between">
                  <Text fontSize="sm" color="gray.500">Price</Text>
                  <Text fontSize="sm" fontWeight="600">
                    ${outcome.price.toFixed(3)}
                  </Text>
                </HStack>

                {outcome.tokens && (
                  <HStack justify="space-between">
                    <Text fontSize="sm" color="gray.500">Tokens</Text>
                    <Text fontSize="sm" fontWeight="600">
                      {formatCompactCurrency(outcome.tokens)}
                    </Text>
                  </HStack>
                )}
              </VStack>
            </VStack>
          </Box>
        ))}
      </Grid>
    </VStack>
  );
};