"use client";

import { Box, VStack, Text, Icon } from "@chakra-ui/react";
import { Wallet } from "lucide-react";
import { ConnectWalletButton } from "@/components/common/ConnectWalletButton";

export function ConnectWalletPrompt() {
  return (
    <Box
      bg="gray.950/30"
      backdropFilter="blur(20px)"
      border="none"
      borderRadius="20px"
      p={{ base: 8, md: 12 }}
      position="relative"
      overflow="hidden"
      display="flex"
      alignItems="center"
      justifyContent="center"
      maxWidth="600px"
      width="100%"
      boxShadow="0 20px 60px rgba(0, 0, 0, 0.8)"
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
      _after={{
        content: '""',
        position: "absolute",
        top: "-200px",
        right: "-200px",
        width: "600px",
        height: "600px",
        backgroundImage: "url('/icons/brand/wandly_element.svg')",
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        opacity: 0.02,
        filter: "invert(1)",
        zIndex: 0,
      }}
    >
        <VStack
          gap={6}
          align="center"
          position="relative"
          zIndex={1}
          maxWidth="500px"
        >
          {/* Wallet Icon */}
          <Box
            bg="teal.700/20"
            border="2px solid"
            borderColor="teal.700"
            borderRadius="full"
            p={6}
          >
            <Icon fontSize="48px" color="teal.500">
              <Wallet strokeWidth={1.5} />
            </Icon>
          </Box>

          {/* Title */}
          <Text
            fontSize={{ base: "28px", md: "32px" }}
            color="gray.300"
            className="coconat-demi"
            textAlign="center"
          >
            Connect Your Wallet
          </Text>

          {/* Description */}
          <Text
            fontSize="16px"
            color="gray.600"
            className="coconat-regular-text"
            textAlign="center"
            lineHeight="1.6"
          >
            Connect your wallet to view your staking position and withdraw your tokens.
          </Text>

          {/* Connect Button */}
          <ConnectWalletButton />

          {/* Season Info */}
          <Text
            fontSize="12px"
            color="gray.600"
            className="coconat-regular-text"
            textAlign="center"
          >
            Season #1 has ended. Stay tuned for Season #2!
          </Text>
        </VStack>
    </Box>
  );
}
