"use client";

import { useState, useEffect, Suspense, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Box,
  VStack,
  Text,
  HStack,
  Button,
  IconButton,
  ButtonGroup,
  Skeleton,
  Spinner,
  Grid,
  createToaster,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { Home, ChevronLeft, ChevronRight } from "lucide-react";

// Components
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { DatePicker } from "../components/DatePicker";
import { DayEventsDrawer } from "../components/DayEventsDrawer";
import { FreshnessIndicator } from "@/components/common/FreshnessIndicator";

// Lazy load calendar views
const MonthView = dynamic(() => import("../components/MonthView").then(mod => ({ default: mod.MonthView })));
const WeekView = dynamic(() => import("../components/WeekView").then(mod => ({ default: mod.WeekView })));

// Hooks
import { useNavigation } from "@/hooks/useNavigation";
import { useCalendarEvents } from "../hooks/useCalendarEvents";

type ViewMode = "month" | "week";

// Create toaster instance
const toaster = createToaster({
  placement: "top-end",
  duration: 5000,
});

// Platform configuration
const AVAILABLE_PLATFORMS = ['Polymarket', 'Kalshi', 'Myriad', 'Opinion'];
const PLATFORM_CONFIG: Record<string, { src: string; height: string; color: string }> = {
  'Polymarket': { src: '/icons/platforms/polymarket_txt_logo.svg', height: '15px', color: '#1A56F7' },
  'Kalshi': { src: '/icons/platforms/kalshi_txt_logo.svg', height: '13px', color: '#00D991' },
  'Myriad': { src: '/icons/platforms/myriad_txt_logo.svg', height: '15px', color: '#9333EA' },
  'Opinion': { src: '/icons/platforms/opinion_txt_logo.svg', height: '15px', color: '#ED6432' },
};

const CalendarPageContent = () => {
  const { setActive } = useNavigation();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [mounted, setMounted] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

  // Debounce timer for navigation
  const navigationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch events with dynamic loading
  const { loading, error, getEventsForDate, loadMonthEvents, prefetchAdjacentMonths, dataAgeMinutes, nextRefreshMinutes } = useCalendarEvents({
    selectedPlatforms,
  });

  // Handle platform filter toggle
  const handlePlatformToggle = useCallback((platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  }, []);

  const breadcrumbItems = [
    { label: "Home", icon: Home },
    { label: "Calendar" }
  ];

  // Set active navigation item - Run only once on mount
  useEffect(() => {
    setActive("calendar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty array - run only once, don't include setActive to avoid loop

  // Show error toast if loading fails
  useEffect(() => {
    if (error) {
      toaster.error({
        title: "Failed to load events",
        description: error,
      });
    }
  }, [error]);

  // Pre-fetch adjacent months on initial load - DISABLED to prevent loop
  // The prefetch is already handled by the navigation functions (goToPrevious, goToNext, handleDatePickerChange)
  // via debouncedPrefetch, so this useEffect is redundant and causes infinite loops
  // useEffect(() => {
  //   if (mounted && !loading) {
  //     prefetchAdjacentMonths(currentDate);
  //   }
  // }, [mounted, loading]);

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (navigationTimerRef.current) {
        clearTimeout(navigationTimerRef.current);
      }
    };
  }, []);

  // Debounced prefetch function to avoid excessive API calls
  const debouncedPrefetch = useCallback((date: Date) => {
    if (navigationTimerRef.current) {
      clearTimeout(navigationTimerRef.current);
    }
    navigationTimerRef.current = setTimeout(() => {
      prefetchAdjacentMonths(date);
    }, 300); // Wait 300ms after last navigation before prefetching
  }, [prefetchAdjacentMonths]);

  // Memoized navigation functions to prevent unnecessary re-renders
  const goToToday = useCallback(async () => {
    const today = new Date();
    setIsTransitioning(true);
    try {
      await loadMonthEvents(today);
      setCurrentDate(today);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      setTimeout(() => setIsTransitioning(false), 100);
    }
  }, [loadMonthEvents]);

  // Handle date change from DatePicker
  const handleDatePickerChange = useCallback(async (newDate: Date) => {
    setIsTransitioning(true);
    try {
      await loadMonthEvents(newDate);
      setCurrentDate(newDate);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      setTimeout(() => setIsTransitioning(false), 100);
    }
    debouncedPrefetch(newDate);
  }, [loadMonthEvents, debouncedPrefetch]);

  const handleDayClick = useCallback((date: Date) => {
    setSelectedDate(date);
    setIsDrawerOpen(true);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  // Check if we're viewing the current period (month or week)
  const isViewingCurrentPeriod = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (viewMode) {
      case "month":
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
        return currentYear === todayYear && currentMonth === todayMonth;
      case "week":
        const currentWeekStart = new Date(currentDate);
        currentWeekStart.setDate(currentDate.getDate() - currentDate.getDay());
        currentWeekStart.setHours(0, 0, 0, 0);

        const todayWeekStart = new Date(today);
        todayWeekStart.setDate(today.getDate() - today.getDay());
        todayWeekStart.setHours(0, 0, 0, 0);

        return currentWeekStart.getTime() === todayWeekStart.getTime();
      default:
        return false;
    }
  }, [currentDate, viewMode]);

  // Check if previous navigation should be disabled
  const isPreviousDisabled = useCallback(() => {
    return isViewingCurrentPeriod();
  }, [isViewingCurrentPeriod]);

  const goToPrevious = useCallback(async () => {
    // Check if we can go back
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newDate = new Date(currentDate);
    switch (viewMode) {
      case "month":
        // Can't go back if current month is the same as today's month
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
        if (currentYear === todayYear && currentMonth === todayMonth) {
          return; // Don't go back if we're already in current month
        }
        newDate.setMonth(newDate.getMonth() - 1);
        break;
      case "week":
        // Calculate start of current displayed week
        const currentWeekStart = new Date(currentDate);
        currentWeekStart.setDate(currentDate.getDate() - currentDate.getDay());
        currentWeekStart.setHours(0, 0, 0, 0);

        // Calculate start of the week that contains today
        const todayWeekStart = new Date(today);
        todayWeekStart.setDate(today.getDate() - today.getDay());
        todayWeekStart.setHours(0, 0, 0, 0);

        // Can't go back if we're already viewing the week that contains today
        if (currentWeekStart.getTime() === todayWeekStart.getTime()) {
          return;
        }
        newDate.setDate(newDate.getDate() - 7);
        break;
    }

    // Set transition state immediately for instant loader feedback
    setIsTransitioning(true);

    try {
      // Load events for the new period
      if (viewMode === "month") {
        await loadMonthEvents(newDate);
      } else {
        // For week view, load the month containing the week
        await loadMonthEvents(newDate);
      }
      setCurrentDate(newDate);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      // Small delay for smooth transition
      setTimeout(() => setIsTransitioning(false), 100);
    }

    // Pre-fetch adjacent months with debouncing
    debouncedPrefetch(newDate);
  }, [currentDate, viewMode, loadMonthEvents, debouncedPrefetch]);

  const goToNext = useCallback(async () => {
    // Set transition state immediately for instant loader feedback
    setIsTransitioning(true);

    const newDate = new Date(currentDate);
    switch (viewMode) {
      case "month":
        newDate.setMonth(newDate.getMonth() + 1);
        break;
      case "week":
        newDate.setDate(newDate.getDate() + 7);
        break;
    }

    try {
      // Load events for the new period
      if (viewMode === "month") {
        await loadMonthEvents(newDate);
      } else {
        // For week view, load the month containing the week
        await loadMonthEvents(newDate);
      }
      setCurrentDate(newDate);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      // Small delay for smooth transition
      setTimeout(() => setIsTransitioning(false), 100);
    }

    // Pre-fetch adjacent months with debouncing
    debouncedPrefetch(newDate);
  }, [currentDate, viewMode, loadMonthEvents, debouncedPrefetch]);

  // Format current date display
  const getDateDisplay = () => {
    if (viewMode === "month") {
      return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    } else {
      // Week view: show date range
      const startOfWeek = new Date(currentDate);
      const dayOfWeek = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      const startMonth = startOfWeek.toLocaleDateString("en-US", { month: "short" });
      const startDay = startOfWeek.getDate();
      const endMonth = endOfWeek.toLocaleDateString("en-US", { month: "short" });
      const endDay = endOfWeek.getDate();
      const year = endOfWeek.getFullYear();

      // If same month, show "Jan 12 - 18, 2025"
      if (startMonth === endMonth) {
        return `${startMonth} ${startDay} - ${endDay}, ${year}`;
      } else {
        // If different months, show "Jan 26 - Feb 1, 2025"
        return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
      }
    }
  };

  if (!mounted) {
    return (
      <Box px={{ base: 4, lg: 6 }} pt={{ base: 4, lg: 8 }} pb={{ base: 0, lg: 8 }}>
        <VStack align="stretch" gap={{ base: 6, md: 8 }}>
          <Box>
            <Breadcrumb items={breadcrumbItems} />
            <Skeleton height="8" width="200px" mt={2} />
            <Skeleton height="4" width="300px" mt={2} />
          </Box>
          {/* Calendar skeleton with grid structure */}
          <Box
            bg="gray.950/30"
            border="1px solid"
            borderColor="gray.950/60"
            borderRadius="20px"
            p={{ base: 4, md: 6 }}
            position="relative"
            _before={{
              content: '""',
              position: "absolute",
              inset: 0,
              borderRadius: "20px",
              padding: "1px",
              background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
            backgroundAttachment: "fixed",
              WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              pointerEvents: "none",
            }}
          >
            <VStack gap={4}>
              <HStack justify="space-between" w="full">
                <Skeleton height="32px" width="120px" />
                <Skeleton height="32px" width="80px" />
              </HStack>
              <Grid templateColumns="repeat(7, 1fr)" gap={2} w="full">
                {Array.from({ length: 35 }).map((_, i) => (
                  <Skeleton key={i} height="80px" borderRadius="8px" />
                ))}
              </Grid>
            </VStack>
          </Box>
        </VStack>
      </Box>
    );
  }

  return (
    <Box
      px={{ base: 0, lg: 6 }}
      pt={{ base: 0, lg: 8 }}
      pb={{ base: 0, lg: 8 }}
      minH={{ base: "calc(100vh - 140px - 70px)", md: "auto" }}
      h={{ base: "calc(100vh - 140px - 70px)", md: "auto" }}
      w={{ base: "100vw", md: "auto" }}
      maxW={{ base: "100vw", md: "none" }}
      display={{ base: "flex", md: "block" }}
      flexDirection="column"
      overflow={{ base: "hidden", md: "visible" }}
    >
      <VStack align="stretch" gap={{ base: 0, md: 8 }} flex={{ base: 1, md: "initial" }} h={{ base: "full", md: "auto" }} w="full" maxW="full" overflow={{ base: "hidden", md: "visible" }}>
        {/* Header - Only on desktop */}
        <HStack
          px={{ base: 4, lg: 0 }}
          display={{ base: "none", md: "flex" }}
          justify="space-between"
          align="flex-end"
        >
          <Box>
            <Breadcrumb items={breadcrumbItems} />
            <Text
              fontSize="28px"
              letterSpacing="-0.02em"
              color="gray.300"
              className="coconat-demi"
            >
              Event Calendar
            </Text>
            <Text
              color="gray.600"
              fontSize="16px"
              mt={2}
              className="coconat-regular-text"
            >
              Track prediction market events by their closing dates
            </Text>
          </Box>
          <FreshnessIndicator
            dataAgeMinutes={dataAgeMinutes}
            nextRefreshMinutes={nextRefreshMinutes}
          />
        </HStack>

        {/* Toolbar - Mobile (Always visible, no scroll) */}
        <VStack
          align="stretch"
          gap={2}
          display={{ base: "flex", md: "none" }}
          px={4}
          pt={4}
          pb={3}
          flexShrink={0}
          bg="transparent"
          w="full"
          overflow="hidden"
        >
          {/* Prima riga mobile: Mese | Frecce */}
          <HStack justify="space-between" gap={2} w="full">
            <Text
              fontSize="md"
              fontWeight="600"
              color="gray.300"
              className="coconat-demi"
              whiteSpace="nowrap"
              flex={1}
              minW={0}
            >
              {getDateDisplay()}
            </Text>

            <HStack gap={0.5} flexShrink={0}>
              <IconButton
                size="xs"
                variant="outline"
                borderColor="border.subtle"
                onClick={goToPrevious}
                disabled={isPreviousDisabled()}
                _hover={{ bg: "bg.subtle" }}
                opacity={isPreviousDisabled() ? 0.4 : 1}
                cursor={isPreviousDisabled() ? "not-allowed" : "pointer"}
              >
                <ChevronLeft size={18} />
              </IconButton>
              <IconButton
                size="xs"
                variant="outline"
                borderColor="border.subtle"
                onClick={goToNext}
                _hover={{ bg: "bg.subtle" }}
              >
                <ChevronRight size={18} />
              </IconButton>
            </HStack>
          </HStack>

          {/* Seconda riga mobile: Calendar | Today | Month-Week */}
          <HStack justify="space-between" gap={2} w="full">
            <HStack gap={2} flexShrink={0}>
              <DatePicker
                selectedDate={currentDate}
                onDateChange={handleDatePickerChange}
                calendarViewMode={viewMode}
              />
              <Button
                size="xs"
                variant={isViewingCurrentPeriod() ? "solid" : "outline"}
                bg={isViewingCurrentPeriod() ? "teal" : "transparent"}
                color="white"
                borderColor="border.subtle"
                borderRadius="full"
                onClick={goToToday}
                _hover={{ bg: isViewingCurrentPeriod() ? "teal.600" : "bg.subtle" }}
                flexShrink={0}
                className="coconat-regular-text"
              >
                Today
              </Button>
            </HStack>

            <HStack
              bg="gray.950/30"
              border="1px solid"
              borderColor="gray.950/60"
              borderRadius="full"
              p={1}
              flexShrink={0}
            >
              <Button
                size="xs"
                variant="ghost"
                bg={viewMode === "month" ? "teal" : "transparent"}
                color="white"
                borderRadius="full"
                onClick={() => setViewMode("month")}
                _hover={{
                  bg: viewMode === "month" ? "teal.600" : "whiteAlpha.100"
                }}
                className="coconat-regular-text"
                px={3}
              >
                Month
              </Button>
              <Button
                size="xs"
                variant="ghost"
                bg={viewMode === "week" ? "teal" : "transparent"}
                color="white"
                borderRadius="full"
                onClick={() => setViewMode("week")}
                _hover={{
                  bg: viewMode === "week" ? "teal.600" : "whiteAlpha.100"
                }}
                className="coconat-regular-text"
                px={3}
              >
                Week
              </Button>
            </HStack>
          </HStack>

          {/* Third row mobile: Platform Filters */}
          <HStack gap={2} w="full" overflowX="auto" pb={1} css={{ '&::-webkit-scrollbar': { display: 'none' }, scrollbarWidth: 'none' }}>
            {AVAILABLE_PLATFORMS.map((platform) => {
              const config = PLATFORM_CONFIG[platform];
              const isSelected = selectedPlatforms.includes(platform);
              return (
                <Box
                  key={platform}
                  as="button"
                  cursor="pointer"
                  onClick={() => handlePlatformToggle(platform)}
                  bg={isSelected ? config.color : "transparent"}
                  borderWidth="1px"
                  borderColor={config.color}
                  _hover={{ opacity: 0.8 }}
                  fontSize="xs"
                  fontWeight="500"
                  px={2.5}
                  py={1}
                  borderRadius="full"
                  transition="all 0.2s"
                  display="flex"
                  alignItems="center"
                  gap={1.5}
                  height="26px"
                  flexShrink={0}
                >
                  <img
                    src={config.src}
                    alt={platform}
                    style={{
                      height: config.height,
                      width: 'auto',
                      objectFit: 'contain',
                      filter: isSelected ? 'brightness(0) invert(1)' : 'none',
                      transition: 'filter 0.2s'
                    }}
                  />
                </Box>
              );
            })}
          </HStack>
        </VStack>

        {/* Calendar Controls */}
        <Box
          bg={{ base: "transparent", md: "gray.950/30" }}
          border={{ base: "none", md: "1px solid" }}
          borderColor={{ base: "transparent", md: "gray.950/60" }}
          borderRadius={{ base: "0", md: "20px" }}
          p={{ base: 0, md: 6 }}
          flex={{ base: 1, md: "initial" }}
          display="flex"
          flexDirection="column"
          h={{ base: "full", md: "auto" }}
          overflow={{ base: "hidden", md: "visible" }}
          minH={0}
          position="relative"
          _before={{
            content: '""',
            position: "absolute",
            inset: 0,
            borderRadius: "20px",
            padding: "1px",
            background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
            backgroundAttachment: "fixed",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            pointerEvents: "none",
            display: { base: "none", md: "block" },
          }}
        >
          <VStack align="stretch" gap={{ base: 0, md: 6 }} flex={1} h="full" overflow={{ base: "hidden", md: "visible" }} minH={0}>
            {/* Toolbar - Desktop */}
            <HStack justify="space-between" flexWrap="wrap" gap={4} display={{ base: "none", md: "flex" }} flexShrink={0}>
              {/* Left side - Data + Frecce */}
              <HStack gap={8}>
                <Text
                  fontSize="xl"
                  fontWeight="600"
                  color="gray.300"
                  className="coconat-demi"
                >
                  {getDateDisplay()}
                </Text>
                <HStack gap={1}>
                  <IconButton
                    size="sm"
                    variant="outline"
                    borderColor="border.subtle"
                    onClick={goToPrevious}
                    disabled={isPreviousDisabled()}
                    _hover={{ bg: "bg.subtle" }}
                    opacity={isPreviousDisabled() ? 0.4 : 1}
                    cursor={isPreviousDisabled() ? "not-allowed" : "pointer"}
                  >
                    <ChevronLeft size={20} />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="outline"
                    borderColor="border.subtle"
                    onClick={goToNext}
                    _hover={{ bg: "bg.subtle" }}
                  >
                    <ChevronRight size={20} />
                  </IconButton>
                </HStack>
              </HStack>

              {/* Right side - Today | Calendar | Month/Week */}
              <HStack gap={3}>
                <Button
                  size="sm"
                  variant={isViewingCurrentPeriod() ? "solid" : "outline"}
                  bg={isViewingCurrentPeriod() ? "teal" : "transparent"}
                  color="white"
                  borderColor="border.subtle"
                  borderRadius="full"
                  onClick={goToToday}
                  _hover={{ bg: isViewingCurrentPeriod() ? "teal.600" : "bg.subtle" }}
                  className="coconat-regular-text"
                >
                  Today
                </Button>

                <DatePicker
                  selectedDate={currentDate}
                  onDateChange={handleDatePickerChange}
                  calendarViewMode={viewMode}
                />

                {/* Divider */}
                <Box w="1px" h="24px" bg="gray.900" />

                <HStack
                  bg="gray.950/30"
                  border="1px solid"
                  borderColor="gray.950/60"
                  borderRadius="full"
                  p={1}
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    bg={viewMode === "month" ? "teal" : "transparent"}
                    color="white"
                    borderRadius="full"
                    onClick={() => setViewMode("month")}
                    _hover={{
                      bg: viewMode === "month" ? "teal.600" : "whiteAlpha.100"
                    }}
                    className="coconat-regular-text"
                    px={4}
                  >
                    Month
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    bg={viewMode === "week" ? "teal" : "transparent"}
                    color="white"
                    borderRadius="full"
                    onClick={() => setViewMode("week")}
                    _hover={{
                      bg: viewMode === "week" ? "teal.600" : "whiteAlpha.100"
                    }}
                    className="coconat-regular-text"
                    px={4}
                  >
                    Week
                  </Button>
                </HStack>

                {/* Divider */}
                <Box w="1px" h="24px" bg="gray.900" />

                {/* Platform Filters */}
                <Wrap gap={2}>
                  {AVAILABLE_PLATFORMS.map((platform) => {
                    const config = PLATFORM_CONFIG[platform];
                    const isSelected = selectedPlatforms.includes(platform);
                    return (
                      <WrapItem key={platform}>
                        <Box
                          as="button"
                          cursor="pointer"
                          onClick={() => handlePlatformToggle(platform)}
                          bg={isSelected ? config.color : "transparent"}
                          borderWidth="1px"
                          borderColor={config.color}
                          _hover={{ opacity: 0.8 }}
                          fontSize="xs"
                          fontWeight="500"
                          px={3}
                          py={1.5}
                          borderRadius="full"
                          transition="all 0.2s"
                          display="flex"
                          alignItems="center"
                          gap={2}
                          height="28px"
                        >
                          <img
                            src={config.src}
                            alt={platform}
                            style={{
                              height: config.height,
                              width: 'auto',
                              objectFit: 'contain',
                              filter: isSelected ? 'brightness(0) invert(1)' : 'none',
                              transition: 'filter 0.2s'
                            }}
                          />
                        </Box>
                      </WrapItem>
                    );
                  })}
                </Wrap>
              </HStack>
            </HStack>

            {/* Calendar View */}
            <Box
              position="relative"
              minH={{ base: 0, md: "600px" }}
              flex={{ base: 1, md: "initial" }}
              display="flex"
              flexDirection="column"
            >
              {loading || isTransitioning ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  minH={{ base: "200px", md: "600px" }}
                  flex={1}
                  opacity={0.9}
                  transition="opacity 0.15s ease-out"
                >
                  <VStack gap={3}>
                    <Spinner size="xl" color="teal.500" borderWidth="4px" />
                    <Text color="gray.500" fontSize="sm" fontWeight="500">
                      {loading ? "Loading events..." : "Loading month..."}
                    </Text>
                  </VStack>
                </Box>
              ) : (
                <Box
                  key={`${currentDate.getMonth()}-${currentDate.getFullYear()}`}
                  opacity={1}
                  transition="opacity 0.2s ease-in"
                  flex={1}
                  display="flex"
                  flexDirection="column"
                  minH={0}
                >
                  {viewMode === "month" && <MonthView currentDate={currentDate} getEventsForDate={getEventsForDate} onDayClick={handleDayClick} />}
                  {viewMode === "week" && <WeekView currentDate={currentDate} getEventsForDate={getEventsForDate} onDayClick={handleDayClick} />}
                </Box>
              )}
            </Box>
          </VStack>
        </Box>

        {/* Day Events Drawer */}
        <DayEventsDrawer
          isOpen={isDrawerOpen}
          onClose={handleDrawerClose}
          selectedDate={selectedDate}
          events={selectedDate ? getEventsForDate(selectedDate) : []}
        />

        {/* Mobile Footer */}
        <Box display={{ base: "block", lg: "none" }}>
          <Text fontSize="xs" color="gray.700" textAlign="center" my={4}>
            © 2025 Wandly - Your Prediction Wand
          </Text>
        </Box>
      </VStack>
    </Box>
  );
};

// Main component with Suspense boundary
export const CalendarPage = () => {
  return (
    <Suspense fallback={<Box />}>
      <CalendarPageContent />
    </Suspense>
  );
};
