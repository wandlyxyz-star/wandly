"use client";

import {
  Box,
  VStack,
  Text,
  HStack,
  Badge,
  Drawer,
  Portal,
  Image,
  IconButton,
} from "@chakra-ui/react";
import { Calendar, ExternalLink, X } from "lucide-react";
import { getCategoryColor } from "@/utils/colors";
import type { CalendarEvent } from "../hooks/useCalendarEvents";

const platformLogos: Record<string, string> = {
  polymarket: "/icons/platforms/polymarket_txt_logo.svg",
  kalshi: "/icons/platforms/kalshi_txt_logo.svg",
  myriad: "/icons/platforms/myriad_txt_logo.svg",
  opinion: "/icons/platforms/opinion_txt_logo.svg",
  Polymarket: "/icons/platforms/polymarket_txt_logo.svg",
  Kalshi: "/icons/platforms/kalshi_txt_logo.svg",
  Myriad: "/icons/platforms/myriad_txt_logo.svg",
  Opinion: "/icons/platforms/opinion_txt_logo.svg",
};

interface DayEventsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  events: CalendarEvent[];
}

export const DayEventsDrawer = ({
  isOpen,
  onClose,
  selectedDate,
  events,
}: DayEventsDrawerProps) => {
  if (!selectedDate) return null;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const cleanTitle = (title: string) => {
    // Remove date patterns at the end of title like "- October 8, 5PM ET", "- Jan 15", etc.
    return title
      // With time: "- October 8, 5PM ET"
      .replace(/\s*[-–—]\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{1,2}(:\d{2})?\s*(AM|PM|am|pm)\s*(ET|PT|CT|MT|EST|PST|CST|MST)?.*$/i, '')
      // Without time: "- October 8" or "- October 8, 2025"
      .replace(/\s*[-–—]\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(,?\s+\d{4})?$/i, '')
      // Abbreviated months
      .replace(/\s*[-–—]\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}(,?\s+\d{4})?$/i, '')
      // Numeric dates
      .replace(/\s*[-–—]\s*\d{1,2}\/(0?[1-9]|1[0-2])\/(20)?\d{2}$/i, '')
      .replace(/\s*[-–—]\s*(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])\/(20)?\d{2}$/i, '')
      .trim();
  };

  return (
    <Drawer.Root open={isOpen} onOpenChange={(e) => !e.open && onClose()} size="md" placement="end">
      <Portal>
        <Drawer.Backdrop bg="blackAlpha.700" />
        <Drawer.Positioner>
          <Drawer.Content
            bg="gray.950/50"
            backdropFilter="blur(20px)"
            border="none"
            _before={{
              content: '""',
              position: "absolute",
              inset: 0,
              padding: "1px",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              pointerEvents: "none",
            }}
          >
            <Drawer.Header borderBottom="1px solid" borderColor="whiteAlpha.100" pb={4} position="relative">
              <HStack gap={4} align="flex-start">
                <Box mt={0.5}>
                  <Calendar size={20} color="var(--chakra-colors-teal-500)" />
                </Box>
                <VStack align="start" gap={0} pr={10}>
                  <Drawer.Title
                    fontSize="lg"
                    color="gray.200"
                    fontFamily="Commissioner, sans-serif"
                    fontWeight="600"
                  >
                    {formatDate(selectedDate)}
                  </Drawer.Title>
                  <Text fontSize="sm" color="gray.500" className="coconat-regular-text">
                    {events.length} {events.length === 1 ? "event" : "events"} closing
                  </Text>
                </VStack>
              </HStack>

              {/* Close button - positioned absolutely */}
              <IconButton
                size="sm"
                variant="ghost"
                onClick={onClose}
                _hover={{ bg: "gray.800" }}
                aria-label="Close drawer"
                position="absolute"
                top={3}
                right={3}
              >
                <X size={20} />
              </IconButton>
            </Drawer.Header>

            <Drawer.Body p={0}>
              {events.length === 0 ? (
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  minH="300px"
                  color="gray.600"
                  textAlign="center"
                  p={6}
                >
                  <VStack gap={2}>
                    <Calendar size={48} opacity={0.3} />
                    <Text className="coconat-regular-text">
                      No events closing on this day
                    </Text>
                  </VStack>
                </Box>
              ) : (
                <VStack align="stretch" gap={0}>
                  {events.map((event) => {
                    const color = getCategoryColor(event.category);
                    console.log('Platform value:', event.platform, 'Has logo:', !!platformLogos[event.platform]);
                    return (
                      <Box
                        key={event.id}
                        p={6}
                        borderBottom="1px solid"
                        borderColor="whiteAlpha.100"
                        _hover={{
                          bg: "gray.900/50",
                          cursor: "pointer",
                        }}
                        transition="all 0.2s"
                        onClick={() => window.open(event.url, "_blank")}
                      >
                        <VStack align="stretch" gap={3}>
                          {/* Category badge and external link */}
                          <HStack justify="space-between" align="center">
                            <Badge
                              size="sm"
                              bg={`${color}.500/20`}
                              color={`${color}.300`}
                              borderRadius="full"
                              px={2}
                              py={0.5}
                            >
                              {event.category}
                            </Badge>
                            <ExternalLink size={16} color="var(--chakra-colors-gray-500)" />
                          </HStack>

                          {/* Title */}
                          <Text
                            fontSize="md"
                            fontWeight="600"
                            color="gray.200"
                            fontFamily="Commissioner, sans-serif"
                            lineHeight="1.4"
                          >
                            {cleanTitle(event.title)}
                          </Text>

                          {/* Time and Platform */}
                          <HStack justify="space-between" align="center">
                            <HStack gap={1} color="gray.500" fontSize="sm">
                              <Text className="coconat-regular-text">Closes at</Text>
                              <Text fontWeight="600" color="gray.400">
                                {formatTime(event.end_date)}
                              </Text>
                            </HStack>

                            {platformLogos[event.platform] ? (
                              <Image
                                src={platformLogos[event.platform]}
                                alt={event.platform}
                                style={{
                                  height: event.platform.toLowerCase() === 'polymarket' ? "15px" : "12px",
                                  width: "auto"
                                }}
                              />
                            ) : (
                              <Text fontSize="xs" color="gray.500">
                                {event.platform}
                              </Text>
                            )}
                          </HStack>
                        </VStack>
                      </Box>
                    );
                  })}
                </VStack>
              )}
            </Drawer.Body>

            <Drawer.CloseTrigger />
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
};
