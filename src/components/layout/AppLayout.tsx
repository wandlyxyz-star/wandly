"use client";

import { Box, HStack, ScrollArea } from "@chakra-ui/react";
import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { MobileSideMenu } from "@/components/layout/MobileSideMenu";
import { useSidebar } from "@/contexts/SidebarContext";

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { isCollapsed, setIsCollapsed, sidebarWidth } = useSidebar();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleMobileMenuOpen = () => {
    setIsMobileMenuOpen(true);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <Box
      h="100vh"
      overflow="hidden"
      position="relative"
      bg="black"
    >
      {/* Animated background gradient */}
      <Box
        className="hero-gradient-bg"
        position="fixed"
        top={0}
        left={0}
        right={0}
        bottom={0}
        pointerEvents="none"
        zIndex={0}
      />
      {/* Mobile Header */}
      <MobileHeader onMenuOpen={handleMobileMenuOpen} />

      {/* Mobile Side Menu */}
      <MobileSideMenu
        isOpen={isMobileMenuOpen}
        onClose={handleMobileMenuClose}
      />

      <HStack gap={0} h="full">
        {/* Desktop Sidebar */}
        <Box
          position="fixed"
          left={0}
          top={0}
          h="100vh"
          zIndex={1000}
          w={`${sidebarWidth}px`}
          transition="width 0.3s ease"
          display={{ base: "none", lg: "block" }}
        >
          <Sidebar isCollapsed={isCollapsed} onToggle={handleToggle} />
        </Box>

        {/* Main content */}
        <ScrollArea.Root
          flex={1}
          ml={{ base: 0, lg: `${sidebarWidth}px` }}
          pt={{ base: "90px", lg: 0 }}
          pb={{ base: "70px", lg: 0 }}
          h="100vh"
          transition="margin-left 0.3s ease"
        >
          <ScrollArea.Viewport>
            <ScrollArea.Content px={{ base: 2, lg: 4 }}>
              {children}
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar
            orientation="vertical"
            css={{
              '@media (max-width: 1023px)': {
                marginTop: '100px',
                marginBottom: '80px'
              }
            }}
          >
            <ScrollArea.Thumb />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      </HStack>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </Box>
  );
};
