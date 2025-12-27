"use client";

import { Box, Grid, Text, VStack, HStack, Badge, Image } from "@chakra-ui/react";
import { useMemo, Fragment } from "react";
import { getCategoryColor } from "@/utils/colors";
import type { CalendarEvent } from "../hooks/useCalendarEvents";

const platformLogos: Record<string, string> = {
  polymarket: "/icons/platforms/polymarket_logo.svg",
  kalshi: "/icons/platforms/kalshi_logo.svg",
  myriad: "/icons/platforms/myriad_logo.svg",
  opinion: "/icons/platforms/opinion_logo.svg",
  Polymarket: "/icons/platforms/polymarket_logo.svg",
  Kalshi: "/icons/platforms/kalshi_logo.svg",
  Myriad: "/icons/platforms/myriad_logo.svg",
  Opinion: "/icons/platforms/opinion_logo.svg",
};

const platformColors: Record<string, string> = {
  polymarket: "#1A56F7",
  Polymarket: "#1A56F7",
  kalshi: "#00D991",
  Kalshi: "#00D991",
  myriad: "#9333EA",
  Myriad: "#9333EA",
  opinion: "#ed6432",
  Opinion: "#ed6432",
};

interface WeekViewProps {
  currentDate: Date;
  getEventsForDate: (date: Date) => CalendarEvent[];
  onDayClick: (date: Date) => void;
}

export const WeekView = ({ currentDate, getEventsForDate, onDayClick }: WeekViewProps) => {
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const { weekDays, hours } = useMemo(() => {
    // Get start of week (Sunday)
    const startOfWeek = new Date(currentDate);
    const dayOfWeek = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

    // Generate 7 days
    const weekDays: Array<{
      date: Date;
      isToday: boolean;
      events: CalendarEvent[];
    }> = [];

    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);

      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();

      // Get events for this day
      const dayEvents = getEventsForDate(date);

      weekDays.push({
        date,
        isToday,
        events: dayEvents,
      });
    }

    // Generate hours (8 AM to 8 PM for display)
    const hours = Array.from({ length: 13 }, (_, i) => i + 8);

    return { weekDays, hours };
  }, [currentDate, getEventsForDate]);

  const weekDayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <Box
      minH={{ base: 0, md: "600px" }}
      maxH={{ base: "none", md: "600px" }}
      h={{ base: "full", md: "auto" }}
      display="flex"
      flexDirection="column"
      overflow="hidden"
    >
      {/* Combined header and grid - Scrollable both directions */}
      <Box
        flex={1}
        overflow="auto"
        css={{
          '&::-webkit-scrollbar': {
            width: '6px',
            height: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(255, 255, 255, 0.3)',
          },
        }}
      >
        <Box minW={{ base: "800px", md: "full" }}>
          {/* Header with days - Scrolls with grid */}
          <Grid
            templateColumns={{ base: "50px repeat(7, minmax(100px, 1fr))", md: "60px repeat(7, 1fr)" }}
            gap={0}
            position="sticky"
            top={0}
            bg="transparent"
            zIndex={1}
          >
            {/* Time column header */}
            <Box
              borderRight="1px solid"
              borderBottom="1px solid"
              borderColor="border.subtle"
              bg="transparent"
              position="sticky"
              left={0}
              zIndex={2}
            />

            {/* Day headers */}
            {weekDays.map((day, index) => (
              <Box
                key={index}
                textAlign="center"
                py={{ base: 1.5, md: 3 }}
                borderRight="1px solid"
                borderBottom="1px solid"
                borderColor="border.subtle"
                bg={day.isToday ? "teal.500/10" : "transparent"}
                overflow="hidden"
              >
                <VStack gap={0}>
                  <Text fontSize={{ base: "9px", md: "xs" }} color="gray.500" className="coconat-regular-text">
                    {weekDayNames[index]}
                  </Text>
                  <Text
                    fontSize={{ base: "sm", md: "lg" }}
                    fontWeight={day.isToday ? "700" : "500"}
                    color={day.isToday ? "teal.500" : "gray.300"}
                    className="coconat-demi"
                  >
                    {day.date.getDate()}
                  </Text>
                  {day.events.length > 0 && (
                    <Badge size="xs" colorScheme="teal" borderRadius="full" fontSize={{ base: "7px", md: "9px" }} mt={{ base: 0.5, md: 1 }}>
                      {day.events.length}
                    </Badge>
                  )}
                </VStack>
              </Box>
            ))}
          </Grid>

          {/* Time grid */}
          <Grid
            templateColumns={{ base: "50px repeat(7, minmax(100px, 1fr))", md: "60px repeat(7, 1fr)" }}
            gap={0}
          >
          {hours.map((hour) => (
            <Fragment key={`hour-${hour}`}>
              {/* Time label */}
              <Box
                textAlign="right"
                pr={2}
                py={2}
                borderRight="1px solid"
                borderBottom="1px solid"
                borderColor="border.subtle"
                minH="60px"
                position="sticky"
                left={0}
                bg="transparent"
                zIndex={1}
              >
                <Text fontSize="xs" color="gray.500" className="coconat-regular-text">
                  {hour > 12 ? hour - 12 : hour}:00 {hour >= 12 ? "PM" : "AM"}
                </Text>
              </Box>

              {/* Day cells */}
              {weekDays.map((day, dayIndex) => {
                // Filter events for this hour
                const hourEvents = day.events.filter((event) => {
                  const eventDate = new Date(event.end_date);
                  return eventDate.getHours() === hour;
                });

                return (
                  <Box
                    key={`${hour}-${dayIndex}`}
                    borderRight="1px solid"
                    borderBottom="1px solid"
                    borderColor={day.isToday ? "teal.500/30" : "border.subtle"}
                    minH="60px"
                    p={1}
                    bg={day.isToday ? "teal.500/5" : "transparent"}
                    _hover={{
                      bg: day.isToday ? "teal.500/10" : "bg.subtle",
                      cursor: "pointer",
                    }}
                    position="relative"
                    onClick={() => onDayClick(day.date)}
                  >
                    {/* Events in this hour */}
                    <VStack align="stretch" gap={1}>
                      {hourEvents.map((event) => {
                        const color = getCategoryColor(event.category);
                        return (
                          <Box
                            key={event.id}
                            bg={`${color}.500/30`}
                            borderLeft="3px solid"
                            borderColor={`${color}.500`}
                            borderRadius="4px"
                            fontSize="11px"
                            color="gray.300"
                            cursor="pointer"
                            _hover={{
                              bg: `${color}.500/40`,
                            }}
                            maxH="50px"
                            overflow="hidden"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(event.url, "_blank");
                            }}
                          >
                            <HStack gap={2} align="center" p={1}>
                              {/* Colonna 1: Testo e data */}
                              <VStack align="start" gap={0.5} flex={1} minW={0} overflow="hidden">
                                <Text
                                  fontWeight="600"
                                  overflow="hidden"
                                  textOverflow="ellipsis"
                                  display="-webkit-box"
                                  css={{
                                    WebkitLineClamp: 1,
                                    WebkitBoxOrient: "vertical"
                                  }}
                                >
                                  {cleanTitle(event.title)}
                                </Text>
                                <Text fontSize="10px" color="gray.400">
                                  {formatTime(event.end_date)}
                                </Text>
                              </VStack>

                              {/* Colonna 2: Logo piattaforma */}
                              {platformLogos[event.platform] ? (
                                <Badge
                                  size="xs"
                                  bg={platformColors[event.platform] || "gray.500"}
                                  borderRadius="50%"
                                  w="20px"
                                  h="20px"
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  p={0}
                                  flexShrink={0}
                                >
                                  <Image
                                    src={platformLogos[event.platform]}
                                    alt={event.platform}
                                    style={{
                                      height: "12px",
                                      width: "auto",
                                      filter: event.platform.toLowerCase() === 'kalshi' ? "brightness(0)" : "brightness(0) invert(1)"
                                    }}
                                  />
                                </Badge>
                              ) : null}
                            </HStack>
                          </Box>
                        );
                      })}
                    </VStack>
                  </Box>
                );
              })}
            </Fragment>
          ))}
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};
