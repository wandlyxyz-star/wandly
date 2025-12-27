// Re-export hooks from Myriad implementation (BNB Chain)
export {
  useMyriadCompetition as useCompetition,
  useMyriadUserCompetitionStats as useUserCompetitionStats,
  useMyriadLeaderboard as useLeaderboard,
  useJoinMyriadCompetition as useJoinCompetition,
  useMyriadCompetitionCountdown as useCompetitionCountdown,
  useMyriadUserPortfolio as useUserPortfolio,
  useMyriadUserPositions as useUserPositions,
  useMyriadUserEvents as useUserEvents,
} from './useCompetitionMyriadFull';

// Export Myriad market hooks
export * from './useCompetitionMyriad';

// Additional hook exports for backwards compatibility
export { useMyriadUserPositions } from './useCompetitionMyriadFull';
