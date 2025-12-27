"use client";

/**
 * Roadmap Timeline Component
 * Chakra UI Timeline for roadmap milestones
 */

import { Box, Text, Timeline } from "@chakra-ui/react";
import { CheckCircle, Clock } from "lucide-react";

export const RoadmapTimeline = () => {
  return (
    <Box my={8}>
      <Timeline.Root variant="solid" size="xl" colorPalette="teal">
        {/* Current Progress */}
        <Timeline.Item>
          <Timeline.Connector>
            <Timeline.Separator />
            <Timeline.Indicator>
              <CheckCircle size={24} />
            </Timeline.Indicator>
          </Timeline.Connector>
          <Timeline.Content>
            <Timeline.Title color="white" className="coconat-demi" fontSize="xl">
              Current Progress
            </Timeline.Title>
            <Box mt={3}>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Live data integration across multiple platforms
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Custom API enabling real-time synchronization
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Calendar view for tracking market endings and outcomes
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Weekly feature updates and performance improvements
              </Text>
            </Box>
          </Timeline.Content>
        </Timeline.Item>

        {/* Upcoming Milestones */}
        <Timeline.Item>
          <Timeline.Connector>
            <Timeline.Separator />
            <Timeline.Indicator>
              <Clock size={24} />
            </Timeline.Indicator>
          </Timeline.Connector>
          <Timeline.Content>
            <Timeline.Title color="white" className="coconat-demi" fontSize="xl">
              Upcoming Milestones
            </Timeline.Title>
            <Box mt={3}>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Arbitrage Opportunities – Cross-platform hourly arbitrage tracking
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Automated Vaults – Hands-free trading strategies powered by smart contracts
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Staking System – Earn passive rewards by holding and staking $WAND
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Enhanced UI/UX – Optimized interface for data-rich trading
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • Telegram Trading Bot – Trade on the go directly from Telegram
              </Text>
              <Text color="gray.300" className="coconat-regular-text" lineHeight="1.4" m={0} display="block">
                • AI Chatbot Assistant – On-demand insights and trade suggestions
              </Text>
            </Box>
          </Timeline.Content>
        </Timeline.Item>
      </Timeline.Root>
    </Box>
  );
};
