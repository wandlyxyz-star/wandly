"use client";

import { Box, Grid, Text, VStack, HStack, Image } from "@chakra-ui/react";
import { useMemo, memo, useCallback } from "react";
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

// Memoized utility function for cleaning titles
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

// Memoized DayCell component to prevent unnecessary re-renders
interface DayCellProps {
  day: {
    date: Date;
    isCurrentMonth: boolean;
    isToday: boolean;
    events: CalendarEvent[];
  };
  onDayClick: (date: Date) => void;
}

const DayCell = memo(({ day, onDayClick }: DayCellProps) => {
  const handleClick = useCallback(() => {
    onDayClick(day.date);
  }, [day.date, onDayClick]);

  // Calculate how many events can fit based on available height
  const EVENT_HEIGHT = 20; // md breakpoint height in pixels
  const GAP = 4; // gap between events (md: 1 = 4px)
  const DATE_HEIGHT = 24; // approximate height of date number
  const CELL_PADDING = 16; // md: 2 = 8px top + 8px bottom
  const MORE_INDICATOR_HEIGHT = 20; // height of "+X ..." row

  // Estimate available height in cell
  // Cells in the grid have dynamic height based on viewport
  // For a typical calendar with 5 rows: (viewport - headers) / 5 rows
  // Conservative estimate: 120px per cell on desktop
  const estimatedCellHeight = 120;
  const availableHeight = estimatedCellHeight - DATE_HEIGHT - CELL_PADDING;

  // Calculate how many events can fit (leaving space for "..." if needed)
  const maxVisibleEventsWithoutIndicator = Math.floor(availableHeight / (EVENT_HEIGHT + GAP));
  const maxVisibleEventsWithIndicator = Math.floor((availableHeight - MORE_INDICATOR_HEIGHT - GAP) / (EVENT_HEIGHT + GAP));

  // Show "..." if there are more events than can fit
  const hasMoreEvents = day.events.length > maxVisibleEventsWithoutIndicator;
  const maxVisibleEvents = hasMoreEvents ? maxVisibleEventsWithIndicator : maxVisibleEventsWithoutIndicator;

  const visibleEvents = useMemo(() =>
    day.events.slice(0, maxVisibleEvents),
    [day.events, maxVisibleEvents]
  );

  return (
    <Box
      p={{ base: 0.5, sm: 1, md: 2 }}
      border="1px solid"
      borderColor="border.subtle"
      bg={day.isToday ? "teal.500/10" : "transparent"}
      opacity={day.isCurrentMonth ? 1 : 0.4}
      _hover={{
        bg: day.isToday ? "teal.500/20" : "bg.subtle",
        cursor: "pointer",
      }}
      transition="all 0.2s"
      onClick={handleClick}
      overflow="hidden"
      h="full"
      display="flex"
      flexDirection="column"
    >
      <VStack
        align="stretch"
        gap={{ base: 0.5, md: 1 }}
        h="full"
        overflow="hidden"
      >
        {/* Date number */}
        <HStack justify="space-between" flexShrink={0}>
          <Text
            fontSize={{ base: "10px", md: "xs" }}
            fontWeight={day.isToday ? "700" : "500"}
            color={day.isToday ? "teal.500" : "gray.400"}
            className="coconat-demi"
          >
            {day.date.getDate()}
          </Text>
        </HStack>

        {/* Events - fixed height, fill dynamically */}
        <VStack
          align="stretch"
          gap={{ base: 0.5, md: 1 }}
          flex={1}
          overflow="hidden"
          minH={0}
        >
          {visibleEvents.map((event) => {
            const color = getCategoryColor(event.category);

            return (
              <Box
                key={event.id}
                h={{ base: "16px", sm: "18px", md: "20px" }}
                minH={{ base: "16px", sm: "18px", md: "20px" }}
                maxH={{ base: "16px", sm: "18px", md: "20px" }}
                flexShrink={0}
              >
                <HStack
                  gap={1}
                  bg={`${color}.500/20`}
                  borderLeft="2px solid"
                  borderColor={`${color}.500`}
                  px={{ base: 1.5, md: 2 }}
                  borderRadius="4px"
                  fontSize={{ base: "8px", sm: "9px", md: "10px" }}
                  color="gray.300"
                  opacity={day.isCurrentMonth ? 1 : 0.5}
                  _hover={{
                    bg: `${color}.500/30`,
                    opacity: day.isCurrentMonth ? 1 : 0.7,
                  }}
                  w="full"
                  h="full"
                  overflow="hidden"
                  alignItems="center"
                >
                  <Text
                    flex={1}
                    overflow="hidden"
                    textOverflow="ellipsis"
                    whiteSpace="nowrap"
                    minW={0}
                  >
                    {cleanTitle(event.title)}
                  </Text>

                  {platformLogos[event.platform] ? (
                    <Box
                      bg={platformColors[event.platform] || "gray.500"}
                      borderRadius="50%"
                      w={{ base: "10px", sm: "12px", md: "14px" }}
                      h={{ base: "10px", sm: "12px", md: "14px" }}
                      minW={{ base: "10px", sm: "12px", md: "14px" }}
                      minH={{ base: "10px", sm: "12px", md: "14px" }}
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                    >
                      <Image
                        src={platformLogos[event.platform]}
                        alt={event.platform}
                        style={{
                          height: "6px",
                          width: "auto",
                          filter:
                            event.platform.toLowerCase() === "kalshi"
                              ? "brightness(0)"
                              : "brightness(0) invert(1)",
                        }}
                      />
                    </Box>
                  ) : null}
                </HStack>
              </Box>
            );
          })}

          {/* Show "..." row if there are more events */}
          {hasMoreEvents && (
            <HStack
              flexShrink={0}
              justifyContent="flex-end"
              alignItems="baseline"
              gap={1.5}
              mt="auto"
            >
              <Box
                fontSize={{ base: "12px", sm: "14px", md: "16px" }}
                fontWeight="700"
                color="gray.500"
                opacity={day.isCurrentMonth ? 1 : 0.5}
                lineHeight="1"
                display="flex"
                alignItems="center"
                position="relative"
                top="-3px"
              >
                ...
              </Box>
              <Box
                bg="gray.900"
                px={2}
                py={1}
                borderRadius="full"
                fontSize={{ base: "8px", sm: "9px", md: "10px" }}
                fontWeight="600"
                color="gray.300"
                opacity={day.isCurrentMonth ? 1 : 0.5}
                lineHeight="1.2"
              >
                +{day.events.length - visibleEvents.length}
              </Box>
            </HStack>
          )}
        </VStack>
      </VStack>
    </Box>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return (
    prevProps.day.date.getTime() === nextProps.day.date.getTime() &&
    prevProps.day.isCurrentMonth === nextProps.day.isCurrentMonth &&
    prevProps.day.isToday === nextProps.day.isToday &&
    prevProps.day.events.length === nextProps.day.events.length
  );
});

DayCell.displayName = 'DayCell';

interface MonthViewProps {
  currentDate: Date;
  getEventsForDate: (date: Date) => CalendarEvent[];
  onDayClick: (date: Date) => void;
}

const MonthViewComponent = ({ currentDate, getEventsForDate, onDayClick }: MonthViewProps) => {

  const { days, isCurrentMonthView, totalRows } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Check if this is the current month/year
    const today = new Date();
    const isCurrentMonthView =
      year === today.getFullYear() &&
      month === today.getMonth();

    // Get first day of month and its day of week
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);
    const startDayOfWeek = monthStart.getDay(); // 0 = Sunday

    // Get days from previous month to fill first week
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const prevMonthDays = startDayOfWeek;

    // Calculate total cells needed dynamically
    const daysInMonth = monthEnd.getDate();
    const totalDaysNeeded = prevMonthDays + daysInMonth;
    const totalRows = Math.ceil(totalDaysNeeded / 7);
    const totalCells = totalRows * 7;

    const days: Array<{
      date: Date;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: CalendarEvent[];
    }> = [];

    // Add previous month days only if needed for first week
    for (let i = prevMonthDays - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, daysInPrevMonth - i);
      const dayEvents = getEventsForDate(date);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        events: dayEvents,
      });
    }

    // Add current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const today = new Date();
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();

      // Get events for this day
      const dayEvents = getEventsForDate(date);

      days.push({
        date,
        isCurrentMonth: true,
        isToday,
        events: dayEvents,
      });
    }

    // Add next month days to fill remaining cells
    const remainingDays = totalCells - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      const dayEvents = getEventsForDate(date);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        events: dayEvents,
      });
    }

    return { days, isCurrentMonthView, totalRows };
  }, [currentDate, getEventsForDate]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <Box
      h="full"
      minH={{ base: 0, md: "600px" }}
      display="flex"
      flexDirection="column"
      flex={1}
      overflow="hidden"
    >
      <VStack align="stretch" gap={0} flex={1} overflow="hidden" minH={0}>
        {/* Week day headers */}
        <Grid templateColumns="repeat(7, 1fr)" gap={0} flexShrink={0}>
        {weekDays.map((day) => (
          <Box
            key={day}
            textAlign="center"
            py={{ base: 1, md: 2 }}
            borderBottom="2px solid"
            borderColor="border.subtle"
          >
            <Text
              fontSize={{ base: "10px", md: "xs" }}
              fontWeight="600"
              color="gray.500"
              className="coconat-demi"
            >
              {day}
            </Text>
          </Box>
        ))}
      </Grid>

      {/* Calendar grid - Using optimized DayCell components */}
      <Grid
        templateColumns="repeat(7, 1fr)"
        templateRows={`repeat(${totalRows}, 1fr)`}
        gap={0}
        flex={1}
        minH={0}
        overflow="hidden"
      >
        {days.map((day, index) => (
          <DayCell
            key={`${day.date.getTime()}-${index}`}
            day={day}
            onDayClick={onDayClick}
          />
        ))}
      </Grid>
      </VStack>
    </Box>
  );
};

// Export memoized version to prevent unnecessary re-renders
export const MonthView = memo(MonthViewComponent, (prevProps, nextProps) => {
  // Only re-render if month/year changes or getEventsForDate reference changes
  return (
    prevProps.currentDate.getMonth() === nextProps.currentDate.getMonth() &&
    prevProps.currentDate.getFullYear() === nextProps.currentDate.getFullYear() &&
    prevProps.getEventsForDate === nextProps.getEventsForDate &&
    prevProps.onDayClick === nextProps.onDayClick
  );
});

MonthView.displayName = 'MonthView';
