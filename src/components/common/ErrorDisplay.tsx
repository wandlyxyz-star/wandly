import {
  DialogRoot,
  DialogBackdrop,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogCloseTrigger,
  Text,
  VStack,
  IconButton,
  Box,
  Spinner,
} from "@chakra-ui/react";
import { X, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface ErrorDisplayProps {
  title?: string;
  subtitle?: string;
  errorMessage: string;
  apiEndpoint?: string;
  retryCount?: number;
  maxRetries?: number;
  onRetry?: () => void;
  isLoading?: boolean;
}

export const ErrorDisplay = ({
  errorMessage,
  retryCount = 0,
  maxRetries = 3,
  onRetry,
  isLoading = false,
}: ErrorDisplayProps) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetryClick = async () => {
    if (onRetry) {
      setIsRetrying(true);
      onRetry();
      // Reset after a delay to show loading state
      setTimeout(() => setIsRetrying(false), 2000);
    }
  };

  const showRetryingState = isRetrying || isLoading;

  return (
    <DialogRoot open={true} size="lg">
      <DialogBackdrop bg="rgba(0, 0, 0, 0.8)" backdropFilter="blur(4px)" />
      <DialogContent
        bg="gray.950/30"
        backdropFilter="blur(20px)"
        border="none"
        borderRadius="20px"
        position="fixed"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        w="90vw"
        maxW="500px"
        mx={0}
        my={0}
        zIndex={1500}
        _before={{
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "20px",
          padding: "1px",
          background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        }}
      >
        <DialogHeader
          display="flex"
          alignItems="center"
          justifyContent="center"
          p={10}
          pb={1}
          position="relative"
        >
          <VStack gap={4} textAlign="center">
            <Box bg="red.500" p={3} borderRadius="full">
              <AlertTriangle size={20} color="gray.300" />
            </Box>
            <Text fontSize="lg" fontWeight="600" color="gray.300" lineHeight="1.4" px={2}>
              {showRetryingState ? "Retrying..." : errorMessage}
            </Text>
          </VStack>
          <DialogCloseTrigger asChild>
            <IconButton
              variant="ghost"
              size="sm"
              color="fg.muted"
              _hover={{ color: "gray.200" }}
              position="absolute"
              top={4}
              right={4}
            >
              <X size={20} />
            </IconButton>
          </DialogCloseTrigger>
        </DialogHeader>

        <DialogBody p={6} pt={4}>
          <VStack gap={6} textAlign="center">
            {showRetryingState ? (
              <VStack gap={4}>
                <Spinner size="lg" color="colorPalette.500" />
                <Text color="fg.muted" fontSize="sm">
                  Attempting to reconnect...
                </Text>
              </VStack>
            ) : (
              <>
                <Text fontSize="sm" color="fg.muted" lineHeight="1.5" px={2}>
                  Please check the API server status and network connection.
                </Text>

                {onRetry && (
                  <VStack gap={3} mt={2}>
                    <Text
                      as="button"
                      onClick={handleRetryClick}
                      bg="colorPalette.500"
                      color="gray.300"
                      px={4}
                      py={2}
                      borderRadius="8px"
                      fontSize="sm"
                      fontWeight="500"
                      cursor="pointer"
                      transition="all 0.2s"
                      _hover={{ bg: "colorPalette.600" }}
                      _active={{ transform: "scale(0.98)" }}
                    >
                      🔄 Try Again
                    </Text>
                    {retryCount > 0 && (
                      <Text fontSize="xs" color="fg.muted">
                        Attempt {retryCount} of {maxRetries}
                      </Text>
                    )}
                  </VStack>
                )}
              </>
            )}
          </VStack>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

