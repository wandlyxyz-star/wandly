"use client";

import { Box, HStack, IconButton, Image } from "@chakra-ui/react";
import { Menu } from "lucide-react";
import { ConnectWalletButton } from "@/components/common/ConnectWalletButton";

interface MobileHeaderProps {
  onMenuOpen: () => void;
}

export const MobileHeader = ({ onMenuOpen }: MobileHeaderProps) => {
  return (
    <Box
      data-mobile-header
      position="fixed"
      top={0}
      left={0}
      right={0}
      zIndex={1100}
      display={{ base: "block", lg: "none" }}
    >
      {/* Header Bar - Height: ~80px */}
      <Box
        bg="bg.canvas/80"
        backdropFilter="blur(12px)"
        borderBottom="1px solid"
        borderColor="border.subtle"
        px={4}
        py={4}
      >
        <HStack justify="space-between" align="center">
          <Image
            src="/icons/brand/wandly_logo_backup.svg"
            alt="Wandly"
            height="48px"
            width="auto"
          />

          <HStack gap={2}>
            <ConnectWalletButton size="md" variant="solid" hideIcon />
            <IconButton
              variant="ghost"
              size="md"
              color="fg.muted"
              _hover={{ bg: "bg.subtle", color: "colorPalette.500" }}
              onClick={onMenuOpen}
              borderRadius="8px"
            >
              <Menu size={20} />
            </IconButton>
          </HStack>
        </HStack>
      </Box>
    </Box>
  );
};
