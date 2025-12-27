"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Box,
  Grid,
  Text,
  VStack,
  HStack,
  IconButton,
  Button,
  Portal,
  Popover,
} from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, Calendar, ArrowLeft, Check } from "lucide-react";

interface DatePickerProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  calendarViewMode?: "month" | "week"; // Add calendar view mode
}

type PickerViewMode = "days" | "weeks" | "months" | "years";

export const DatePicker = ({ selectedDate, onDateChange, calendarViewMode = "month" }: DatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<PickerViewMode>(calendarViewMode === "week" ? "weeks" : "months");
  const [displayDate, setDisplayDate] = useState(new Date(selectedDate));
  const [tempSelectedDate, setTempSelectedDate] = useState<Date>(selectedDate);

  // Reset viewMode and tempSelectedDate when modal opens or calendarViewMode changes
  useEffect(() => {
    if (isOpen) {
      setViewMode(calendarViewMode === "week" ? "weeks" : "months");
      setTempSelectedDate(selectedDate);
      setDisplayDate(new Date(selectedDate));
      // Reset year range to start at decade of selected year
      const year = selectedDate.getFullYear();
      setYearRangeStart(Math.floor(year / 10) * 10);
    }
  }, [isOpen, calendarViewMode, selectedDate]);

  const months = useMemo(() => [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ], []);

  // State for tracking the year range start
  const [yearRangeStart, setYearRangeStart] = useState(() => {
    const currentYear = new Date().getFullYear();
    // Round down to nearest decade (2020, 2010, etc.)
    return Math.floor(currentYear / 10) * 10;
  });

  // Generate years based on the year range (12 cells in 4x3 grid for 10 years)
  // First 9 years fill first 3 rows, 10th year centered in 4th row
  const years = useMemo(() => {
    const yearsList = Array.from({ length: 12 }, (_, i) => {
      if (i < 9) return yearRangeStart + i; // First 9 years (3 complete rows)
      if (i === 9 || i === 11) return null; // Position 10 and 12 empty (4th row sides)
      if (i === 10) return yearRangeStart + 9; // Position 11 (10th year, center of 4th row)
      return null;
    });
    return yearsList;
  }, [yearRangeStart]);

  // Generate weeks for the current month
  const weeks = useMemo(() => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const weeks: Array<{ start: Date; end: Date; label: string }> = [];

    const currentWeekStart = new Date(firstDay);
    currentWeekStart.setDate(firstDay.getDate() - firstDay.getDay()); // Start from Sunday

    while (currentWeekStart <= lastDay) {
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);

      const startDay = currentWeekStart.getDate();
      const endDay = weekEnd.getDate();
      const startMonth = months[currentWeekStart.getMonth()];
      const endMonth = months[weekEnd.getMonth()];

      let label = "";
      if (startMonth === endMonth) {
        label = `${startMonth} ${startDay}-${endDay}`;
      } else {
        label = `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
      }

      weeks.push({
        start: new Date(currentWeekStart),
        end: new Date(weekEnd),
        label
      });

      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    }

    return weeks;
  }, [displayDate, months]);

  const handlePrevious = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newDate = new Date(displayDate);
    switch (viewMode) {
      case "weeks":
        // Can't go back if current month is the same as today's month
        const currentMonth = displayDate.getMonth();
        const currentYear = displayDate.getFullYear();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
        if (currentYear === todayYear && currentMonth === todayMonth) return;
        newDate.setMonth(newDate.getMonth() - 1);
        setDisplayDate(newDate);
        break;
      case "months":
        // Can't go back if current year is the same as today's year
        if (displayDate.getFullYear() === today.getFullYear()) return;
        newDate.setFullYear(newDate.getFullYear() - 1);
        setDisplayDate(newDate);
        break;
      case "years":
        // Check if the new year range would include or be after current year
        const newRangeStart = yearRangeStart - 10;
        const newRangeEnd = newRangeStart + 9;
        const currentYearNow = today.getFullYear();
        // Can't go back if the new range would be entirely before current year
        if (newRangeEnd < currentYearNow) return;
        setYearRangeStart(prev => prev - 10);
        break;
    }
  };

  const handleNext = () => {
    const newDate = new Date(displayDate);
    switch (viewMode) {
      case "weeks":
        newDate.setMonth(newDate.getMonth() + 1);
        setDisplayDate(newDate);
        break;
      case "months":
        newDate.setFullYear(newDate.getFullYear() + 1);
        setDisplayDate(newDate);
        break;
      case "years":
        setYearRangeStart(prev => prev + 10);
        break;
    }
  };

  const handleWeekClick = (weekStart: Date) => {
    // Don't allow selecting weeks that are entirely in the past
    if (isWeekInPast(weekStart)) return;
    setTempSelectedDate(weekStart);
  };

  const handleMonthClick = (monthIndex: number) => {
    const newDate = new Date(displayDate);
    newDate.setMonth(monthIndex);

    // Don't allow selecting past months
    if (isMonthInPast(monthIndex)) return;

    setDisplayDate(newDate);
    if (calendarViewMode === "week") {
      setViewMode("weeks");
    } else {
      setTempSelectedDate(newDate);
    }
  };

  const handleConfirm = () => {
    onDateChange(tempSelectedDate);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  const handleBack = () => {
    if (viewMode === "years") {
      // Return to weeks if in week mode, otherwise to months
      if (calendarViewMode === "week") {
        setViewMode("weeks");
      } else {
        setViewMode("months");
      }
    } else if (viewMode === "months") {
      if (calendarViewMode === "week") {
        setViewMode("weeks");
      }
      // In month mode, months is the starting view, no back
    }
  };

  const handleYearClick = (year: number) => {
    // Don't allow selecting past years
    if (isYearInPast(year)) return;

    const newDate = new Date(displayDate);
    newDate.setFullYear(year);
    setDisplayDate(newDate);
    // Return to the appropriate view based on calendar mode
    if (calendarViewMode === "week") {
      setViewMode("weeks");
    } else {
      setViewMode("months");
    }
  };

  const getHeaderText = () => {
    const year = displayDate.getFullYear();
    const month = months[displayDate.getMonth()];

    switch (viewMode) {
      case "weeks":
        return `${month} ${year}`;
      case "months":
        return `${year}`;
      case "years":
        return `${yearRangeStart} - ${yearRangeStart + 9}`;
    }
  };

  // Check if previous button should be disabled
  const isPreviousDisabled = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (viewMode) {
      case "weeks":
        // Can't go back if current month is the same as today's month
        const currentMonth = displayDate.getMonth();
        const currentYear = displayDate.getFullYear();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
        return currentYear === todayYear && currentMonth === todayMonth;
      case "months":
        // Can't go back if current year is the same as today's year
        return displayDate.getFullYear() === today.getFullYear();
      case "years":
        // Can't go back if the new range would be entirely before current year
        const newRangeStart = yearRangeStart - 10;
        const newRangeEnd = newRangeStart + 9;
        const currentYearNow = today.getFullYear();
        return newRangeEnd < currentYearNow;
      default:
        return false;
    }
  };

  // Check if a week is in the past
  const isWeekInPast = (weekStart: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // A week is only "past" if its last day (Saturday) is before today
    // This allows selecting weeks that contain today or future days
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    return weekEnd < today;
  };

  // Check if a month is in the past
  const isMonthInPast = (monthIndex: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentYear = displayDate.getFullYear();
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();

    // If the year is before today's year, it's in the past
    if (currentYear < todayYear) return true;
    // If same year, check if month is before today's month
    if (currentYear === todayYear && monthIndex < todayMonth) return true;
    return false;
  };

  // Check if a year is in the past
  const isYearInPast = (year: number) => {
    const today = new Date();
    const currentYear = today.getFullYear();
    return year < currentYear;
  };

  return (
    <Popover.Root open={isOpen} onOpenChange={(e) => setIsOpen(e.open)}>
      <Popover.Trigger asChild>
        <IconButton
          size="sm"
          variant="outline"
          borderColor="border.subtle"
          _hover={{ bg: "bg.subtle" }}
          aria-label="Open date picker"
        >
          <Calendar size={16} />
        </IconButton>
      </Popover.Trigger>

      <Portal>
        <Popover.Positioner>
          <Popover.Content
            bg="gray.950"
            border="1px solid"
            borderColor="gray.800"
            borderRadius="8px"
            p={4}
            w="320px"
            boxShadow="xl"
          >
            <VStack align="stretch" gap={3}>
              {/* Header - Only show in months/years view for week mode */}
              {(viewMode === "months" || viewMode === "years") && (
                <HStack justify="space-between">
                  <IconButton
                    size="sm"
                    variant="ghost"
                    onClick={handlePrevious}
                    disabled={isPreviousDisabled()}
                    _hover={{ bg: "gray.800" }}
                    color="gray.300"
                    opacity={isPreviousDisabled() ? 0.3 : 1}
                    cursor={isPreviousDisabled() ? "not-allowed" : "pointer"}
                  >
                    <ChevronLeft size={16} />
                  </IconButton>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (viewMode === "months" && calendarViewMode === "week") {
                        setViewMode("weeks");
                      } else if (viewMode === "months") {
                        setViewMode("years");
                      } else if (viewMode === "years") {
                        setViewMode("months");
                      }
                    }}
                    _hover={{ bg: "gray.800" }}
                    color="gray.300"
                    className="coconat-demi"
                    cursor="pointer"
                  >
                    {getHeaderText()}
                  </Button>

                  <IconButton
                    size="sm"
                    variant="ghost"
                    onClick={handleNext}
                    _hover={{ bg: "gray.800" }}
                    color="gray.300"
                  >
                    <ChevronRight size={16} />
                  </IconButton>
                </HStack>
              )}

              {/* Weeks View */}
              {viewMode === "weeks" && (
                <VStack align="stretch" gap={4}>
                  {/* Year and Month selectors - Improved design */}
                  <Box>
                    <Text fontSize="xs" color="gray.500" mb={2} className="coconat-regular-text">
                      Select Period
                    </Text>
                    <HStack gap={2}>
                      {/* Year selector */}
                      <Button
                        size="sm"
                        variant="outline"
                        borderColor="gray.700"
                        onClick={() => setViewMode("years")}
                        _hover={{
                          bg: "gray.800",
                          borderColor: "gray.600"
                        }}
                        color="gray.200"
                        flex={1}
                        className="coconat-demi"
                        fontSize="sm"
                        h="36px"
                        borderRadius="full"
                      >
                        {displayDate.getFullYear()}
                      </Button>

                      {/* Month selector */}
                      <Button
                        size="sm"
                        variant="outline"
                        borderColor="gray.700"
                        onClick={() => setViewMode("months")}
                        _hover={{
                          bg: "gray.800",
                          borderColor: "gray.600"
                        }}
                        color="gray.200"
                        flex={1}
                        className="coconat-demi"
                        fontSize="sm"
                        h="36px"
                        borderRadius="full"
                      >
                        {months[displayDate.getMonth()]}
                      </Button>
                    </HStack>
                  </Box>

                  {/* Divider */}
                  <Box h="1px" bg="gray.800" />

                  {/* Weeks list with label */}
                  <Box>
                    <Text fontSize="xs" color="gray.500" mb={2} className="coconat-regular-text">
                      Select Week
                    </Text>
                    <VStack align="stretch" gap={1.5} maxH="240px" overflowY="auto" pr={1}
                      css={{
                        '&::-webkit-scrollbar': {
                          width: '4px',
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
                      {weeks.map((week, index) => {
                        const isCurrentWeek =
                          tempSelectedDate >= week.start && tempSelectedDate <= week.end;
                        const isPast = isWeekInPast(week.start);

                        return (
                          <Button
                            key={index}
                            size="sm"
                            variant="ghost"
                            onClick={() => handleWeekClick(week.start)}
                            disabled={isPast}
                            bg={isCurrentWeek ? "teal.500" : "transparent"}
                            color={isCurrentWeek ? "gray.950" : "gray.300"}
                            _hover={{
                              bg: isCurrentWeek ? "teal.600" : "gray.800",
                            }}
                            className="coconat-regular-text"
                            justifyContent="space-between"
                            px={3}
                            h="32px"
                            borderRadius="6px"
                            opacity={isPast ? 0.3 : 1}
                            cursor={isPast ? "not-allowed" : "pointer"}
                          >
                            <Text>{week.label}</Text>
                            {isCurrentWeek && (
                              <Box
                                w="6px"
                                h="6px"
                                borderRadius="full"
                                bg="gray.950"
                              />
                            )}
                          </Button>
                        );
                      })}
                    </VStack>
                  </Box>
                </VStack>
              )}

              {/* Months View */}
              {viewMode === "months" && (
                <Grid templateColumns="repeat(3, 1fr)" gap={2}>
                  {months.map((month, index) => {
                    const isCurrentMonth =
                      index === tempSelectedDate.getMonth() &&
                      displayDate.getFullYear() === tempSelectedDate.getFullYear();
                    const isPast = isMonthInPast(index);

                    return (
                      <Button
                        key={month}
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMonthClick(index)}
                        disabled={isPast}
                        bg={isCurrentMonth ? "teal.500" : "transparent"}
                        color={isCurrentMonth ? "gray.950" : "gray.300"}
                        _hover={{
                          bg: isCurrentMonth ? "teal.600" : "gray.800",
                        }}
                        className="coconat-regular-text"
                        opacity={isPast ? 0.3 : 1}
                        cursor={isPast ? "not-allowed" : "pointer"}
                      >
                        {month}
                      </Button>
                    );
                  })}
                </Grid>
              )}

              {/* Years View */}
              {viewMode === "years" && (
                <Box maxH="300px" overflowY="auto">
                  <Grid templateColumns="repeat(3, 1fr)" gap={2}>
                    {years.map((year, index) => {
                      if (year === null) {
                        return <Box key={`empty-${index}`} />;
                      }

                      const isCurrentYear = year === tempSelectedDate.getFullYear();
                      const isPast = isYearInPast(year);

                      return (
                        <Button
                          key={year}
                          size="sm"
                          variant="ghost"
                          onClick={() => handleYearClick(year)}
                          disabled={isPast}
                          bg={isCurrentYear ? "teal.500" : "transparent"}
                          color={isCurrentYear ? "gray.950" : "gray.300"}
                          _hover={{
                            bg: isCurrentYear ? "teal.600" : "gray.800"
                          }}
                          className="coconat-regular-text"
                          opacity={isPast ? 0.3 : 1}
                          cursor={isPast ? "not-allowed" : "pointer"}
                        >
                          {year}
                        </Button>
                      );
                    })}
                  </Grid>
                </Box>
              )}

              {/* Action Buttons */}
              <Box h="1px" bg="gray.800" />
              <HStack gap={2}>
                {/* Back button - Show only in months/years view */}
                {(viewMode === "months" || viewMode === "years") && (
                  <IconButton
                    size="sm"
                    variant="ghost"
                    onClick={handleBack}
                    _hover={{ bg: "gray.800" }}
                    color="gray.400"
                    aria-label="Back"
                  >
                    <ArrowLeft size={16} />
                  </IconButton>
                )}

                {/* Spacer */}
                <Box flex={1} />

                {/* Cancel and Confirm buttons */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancel}
                  _hover={{ bg: "#D34A5C", color: "white" }}
                  color="gray.400"
                  className="coconat-demi"
                  borderRadius="full"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="solid"
                  onClick={handleConfirm}
                  bg="teal.700"
                  color="white"
                  _hover={{ bg: "teal.800" }}
                  className="coconat-demi"
                  borderRadius="full"
                >
                  Confirm
                  <Check size={14} style={{ marginLeft: '8px' }} />
                </Button>
              </HStack>
            </VStack>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};
