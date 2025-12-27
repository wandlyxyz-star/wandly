"use client";

/**
 * Roadmap Visual Component
 * Complete visual roadmap with phases, progress bars, and statistics
 */

import { Box, VStack, HStack, Text, Grid, Badge, Icon } from "@chakra-ui/react";
import { CheckCircle, Clock, Zap, Circle } from "lucide-react";

export const RoadmapVisual = () => {
  const roadmapItems = [
    {
      phase: "Developed",
      title: "Foundation & Launch",
      status: "completed",
      progress: 100,
      items: [
        { name: "Proprietary Wandly database integrated with prediction markets", completed: true },
        { name: "Private API system", completed: true },
        { name: "Dashboard displaying market events", completed: true },
        { name: "Calendar view for markets by expiration", completed: true },
        { name: "Fair Launch of $WAND token", completed: true },
        { name: "AI Arbitrage Opportunity Finder", completed: true },
      ]
    },
    {
      phase: "In Development",
      title: "Enhanced Ecosystem",
      status: "in-progress",
      progress: 40,
      items: [
        { name: "Enhanced utility for $WAND token", completed: false },
        { name: "Staking module", completed: false },
        { name: "DAO implementation", completed: false },
        { name: "Additional prediction market integrations", completed: false },
      ]
    },
    {
      phase: "To Be Developed",
      title: "Advanced Features",
      status: "planned",
      progress: 0,
      items: [
        { name: "AI Chatbot", completed: false },
        { name: "Trading Bot", completed: false },
        { name: "Whale / Insider Finder", completed: false },
        { name: "Signal / Alert system", completed: false },
        { name: "Public API product", completed: false },
        { name: "Enhancement of developed product features", completed: false },
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "green";
      case "in-progress": return "blue";
      case "planned": return "gray";
      default: return "gray";
    }
  };

  // Calculate stats
  const totalFeatures = roadmapItems.reduce((sum, phase) => sum + phase.items.length, 0);
  const completedFeatures = roadmapItems.reduce(
    (sum, phase) => sum + phase.items.filter(item => item.completed).length,
    0
  );
  const inProgressFeatures = roadmapItems
    .filter(p => p.status === "in-progress")
    .reduce((sum, phase) => sum + phase.items.length, 0);
  const plannedFeatures = roadmapItems
    .filter(p => p.status === "planned")
    .reduce((sum, phase) => sum + phase.items.length, 0);

  return (
    <VStack align="stretch" gap={8} my={8}>
      {/* Roadmap Timeline */}
      <Box
        bg="bg.canvas"
        border="1px solid"
        borderColor="border.subtle"
        borderRadius="12px"
        p={6}
      >
        <Text fontSize="18px" fontWeight="400" className="coconat-regular-text" style={{ color: '#1F2937', marginBottom: 0 }}>
          Development Timeline
        </Text>

        <VStack align="stretch" gap={0}>
          {roadmapItems.map((phase, index) => (
            <Box
              key={phase.phase}
              pt={6}
              pb={index === roadmapItems.length - 1 ? 0 : 6}
              position="relative"
            >
              <HStack gap={3} mb={2} align="center">
                <Icon style={{
                  color: getStatusColor(phase.status) === "green" ? "#10B981" :
                         getStatusColor(phase.status) === "blue" ? "#3B82F6" : "#9CA3AF"
                }}>
                  {phase.status === "completed" ? <CheckCircle size={24} /> :
                   phase.status === "in-progress" ? <Zap size={24} /> :
                   <Clock size={24} />}
                </Icon>
                <Text fontSize="lg" fontWeight="600" color="white" className="coconat-demi" style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                  {phase.phase}
                </Text>
              </HStack>
              <Text fontSize="md" className="coconat-regular-text" style={{
                color: getStatusColor(phase.status) === "green" ? '#059669' :
                       getStatusColor(phase.status) === "blue" ? '#2563EB' : '#6B7280',
                marginTop: '12px',
                marginBottom: '16px'
              }}>
                {phase.title}
              </Text>

              <Box mb={4}>
                <Box
                  w="full"
                  h="8px"
                  bg="bg.subtle"
                  borderRadius="full"
                  overflow="hidden"
                >
                  <Box
                    h="full"
                    w={`${phase.progress}%`}
                    style={{
                      backgroundColor: getStatusColor(phase.status) === "green" ? "#10B981" :
                                      getStatusColor(phase.status) === "blue" ? "#3B82F6" : "#9CA3AF"
                    }}
                    borderRadius="full"
                    transition="width 0.3s ease"
                  />
                </Box>
              </Box>

              <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={3} mb={4}>
                {phase.items.map((item, itemIndex) => (
                  <Box key={itemIndex} display="flex" alignItems="center" gap={3}>
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      style={{
                        color: getStatusColor(phase.status) === "green" ? "#10B981" :
                               getStatusColor(phase.status) === "blue" ? "#3B82F6" : "#9CA3AF",
                        flexShrink: 0,
                        width: "16px",
                        height: "16px"
                      }}
                    >
                      {phase.status === "completed" ? <CheckCircle size={16} /> : <Circle size={16} />}
                    </Box>
                    <Text
                      fontSize="sm"
                      className="coconat-regular-text"
                      style={{
                        color: getStatusColor(phase.status) === "green" ? "#10B981" :
                               getStatusColor(phase.status) === "blue" ? "#3B82F6" : "#9CA3AF",
                        margin: 0,
                        display: "flex",
                        alignItems: "center"
                      }}
                    >
                      {item.name}
                    </Text>
                  </Box>
                ))}
              </Grid>

              {index < roadmapItems.length - 1 && (
                <Box h="1px" bg="border.subtle" position="absolute" bottom="0" left="0" right="0" />
              )}
            </Box>
          ))}
        </VStack>
      </Box>
    </VStack>
  );
};
