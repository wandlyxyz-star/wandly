"use client";

import { Box, Grid, Text, VStack, HStack, Badge } from "@chakra-ui/react";
import { useMemo } from "react";
import { getCategoryColor } from "@/utils/colors";
import type { CalendarEvent } from "../hooks/useCalendarEvents";

interface DayViewProps {
  currentDate: Date;
  getEventsForDate: (date: Date) => CalendarEvent[];
}

export const DayView = ({ currentDate, getEventsForDate }: DayViewProps) => {
  const { hours, dayEvents } = useMemo(() => {
    // Generate hours (0-23)
    const hours = Array.from({ length: 24 }, (_, i) => i);

    // Get events for this day
    const dayEvents = getEventsForDate(currentDate);

    return { hours, dayEvents };
  }, [currentDate, getEventsForDate]);

  const formatTime = (hour: number) => {
    if (hour === 0) return "12:00 AM";
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return "12:00 PM";
    return `${hour - 12}:00 PM`;
  };

  const isToday = useMemo(() => {
    const today = new Date();
    return (
      currentDate.getDate() === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  }, [currentDate]);

  return (
    <Box minH="600px" maxH="600px" display="flex" flexDirection="column">
      {/* Header */}
      <Box
        borderBottom="2px solid"
        borderColor="border.subtle"
        py={4}
        px={6}
        bg={isToday ? "teal.500/10" : "bg.subtle"}
        flexShrink={0}
      >
        <HStack justify="space-between">
          <VStack align="start" gap={0}>
            <Text fontSize="xs" color="gray.500" className="coconat-regular-text">
              {currentDate.toLocaleDateString("en-US", { weekday: "long" })}
            </Text>
            <Text
              fontSize="3xl"
              fontWeight="700"
              color={isToday ? "teal.500" : "gray.300"}
              className="coconat-demi"
            >
              {currentDate.getDate()}
            </Text>
            <Text fontSize="sm" color="gray.400" className="coconat-regular-text">
              {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </Text>
          </VStack>

          {dayEvents.length > 0 && (
            <VStack align="end" gap={1}>
              <Badge colorScheme="teal" borderRadius="full" fontSize="sm" px={3} py={1}>
                {dayEvents.length} {dayEvents.length === 1 ? "Event" : "Events"}
              </Badge>
              <Text fontSize="xs" color="gray.500">
                closing today
              </Text>
            </VStack>
          )}
        </HStack>
      </Box>

      {/* Time grid */}
      <Box flex={1} overflowY="auto">
        <Grid templateColumns="100px 1fr" gap={0}>
          {hours.map((hour) => {
            // Filter events for this hour
            const hourEvents = dayEvents.filter((event) => {
              const eventDate = new Date(event.end_date);
              return eventDate.getHours() === hour;
            });

            return (
              <>
                {/* Time label */}
                <Box
                  key={`time-${hour}`}
                  textAlign="right"
                  pr={4}
                  py={3}
                  borderRight="2px solid"
                  borderBottom="1px solid"
                  borderColor="border.subtle"
                  minH="60px"
                  bg="bg.subtle"
                >
                  <Text
                    fontSize="sm"
                    color="gray.500"
                    fontWeight="500"
                    className="coconat-demi"
                  >
                    {formatTime(hour)}
                  </Text>
                </Box>

                {/* Event area */}
                <Box
                  key={`event-${hour}`}
                  borderBottom="1px solid"
                  borderColor="border.subtle"
                  minH="60px"
                  p={2}
                  _hover={{
                    bg: "bg.subtle",
                    cursor: "pointer",
                  }}
                  position="relative"
                >
                  {/* Events in this hour */}
                  <VStack align="stretch" gap={2}>
                    {hourEvents.length === 0 ? (
                      <Box
                        textAlign="center"
                        py={6}
                        color="gray.600"
                        fontSize="sm"
                        opacity={0}
                        _groupHover={{ opacity: 0.5 }}
                      >
                        No events
                      </Box>
                    ) : (
                      hourEvents.map((event) => {
                        const color = getCategoryColor(event.category);
                        return (
                          <Box
                            key={event.id}
                            bg={`${color}.500/20`}
                            borderLeft="4px solid"
                            borderColor={`${color}.500`}
                            p={3}
                            borderRadius="8px"
                            _hover={{
                              bg: `${color}.500/30`,
                              transform: "translateX(4px)",
                            }}
                            transition="all 0.2s"
                          >
                            <VStack align="stretch" gap={1}>
                              <Text
                                fontSize="md"
                                fontWeight="600"
                                color="gray.200"
                                className="coconat-demi"
                              >
                                {event.title}
                              </Text>
                              <HStack gap={2}>
                                <Badge size="sm" colorScheme={color} variant="subtle">
                                  {event.category}
                                </Badge>
                                <Badge size="sm" variant="outline" colorScheme="gray">
                                  {event.platform}
                                </Badge>
                              </HStack>
                              <Text fontSize="xs" color="gray.400" mt={1}>
                                Closes at {formatTime(hour)}
                              </Text>
                            </VStack>
                          </Box>
                        );
                      })
                    )}
                  </VStack>
                </Box>
              </>
            );
          })}
        </Grid>
      </Box>
    </Box>
  );
};
