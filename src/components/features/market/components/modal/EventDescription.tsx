import { VStack, Text, Box } from "@chakra-ui/react";
import { ReactElement } from "react";

interface EventDescriptionProps {
  description?: string;
  renderDescriptionWithLinks: (description: string) => ReactElement;
}

export const EventDescription = ({
  description,
  renderDescriptionWithLinks,
}: EventDescriptionProps) => {
  if (!description) return null;

  return (
    <VStack align="stretch" gap={3}>
      <Text fontSize="lg" fontWeight="600">Description</Text>
      <Box
        p={4}
        bg="gray.800"
        borderRadius="lg"
        border="1px solid"
        borderColor="gray.700"
      >
        {renderDescriptionWithLinks(description)}
      </Box>
    </VStack>
  );
};