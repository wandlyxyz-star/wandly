import { HStack, IconButton } from "@chakra-ui/react";
import { ExternalLink, Share } from "lucide-react";

interface EventActionsProps {
  marketUrl?: string;
  eventTitle: string;
  onShare?: () => void;
}

export const EventActions = ({
  marketUrl,
  eventTitle,
  onShare,
}: EventActionsProps) => {
  const handleShare = () => {
    if (onShare) {
      onShare();
    } else if (navigator.share) {
      navigator.share({
        title: eventTitle,
        url: marketUrl || window.location.href,
      });
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(marketUrl || window.location.href);
    }
  };

  return (
    <HStack gap={3} justify="flex-end" pt={2}>
      {marketUrl && (
        <IconButton
          variant="outline"
          size="sm"
          colorScheme="teal"
          onClick={() => window.open(marketUrl, '_blank')}
          title="View on platform"
        >
          <ExternalLink size={16} />
        </IconButton>
      )}

      <IconButton
        variant="outline"
        size="sm"
        colorScheme="blue"
        onClick={handleShare}
        title="Share event"
      >
        <Share size={16} />
      </IconButton>
    </HStack>
  );
};