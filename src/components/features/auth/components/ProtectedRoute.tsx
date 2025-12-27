"use client";

/**
 * Protected Route Component
 * Wrapper for pages that require Web3 wallet authentication + token gating
 *
 * Flow:
 * 1. Check if wallet is connected
 *    - NO → Show Web3AuthModal
 * 2. Check if user has 500+ $WAND tokens
 *    - NO → Show Web3AuthModal
 * 3. Check if user is authenticated (signed message)
 *    - NO → Show Web3AuthModal
 * 4. All checks passed → Show children (page content)
 *
 * Usage:
 * ```tsx
 * <ProtectedRoute>
 *   <ArbitragePage />
 * </ProtectedRoute>
 * ```
 */

import { useState } from "react";
import { Box } from "@chakra-ui/react";
import { useAccount } from "wagmi";
import { useWandBalance } from "@/hooks/useWandBalance";
import { useWeb3Auth } from "@/contexts/Web3AuthContext";
import { Web3AuthModal } from "./Web3AuthModal";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isConnected } = useAccount();
  const { hasSufficientBalance, isLoading: balanceLoading } = useWandBalance();
  const { isAuthenticated, isLoading: authLoading } = useWeb3Auth();
  const [showModal, setShowModal] = useState(true);

  // Check if all requirements are met
  const hasWallet = isConnected;
  const hasEnoughTokens = hasSufficientBalance;
  const isAuthenticatedUser = isAuthenticated;

  const isLoading = balanceLoading || authLoading;
  const canAccess = hasWallet && hasEnoughTokens && isAuthenticatedUser;

  // Show modal if any requirement is not met or still loading
  const shouldShowModal = isLoading || !canAccess;

  if (shouldShowModal) {
    return (
      <Box position="relative" width="full" height="full">
        {/* Show blurred background content */}
        <Box filter="blur(8px)" pointerEvents="none" opacity={0.5}>
          {children}
        </Box>
        {/* Web3 Auth Modal */}
        <Web3AuthModal
          isOpen={showModal}
          onClose={() => {
            // Only allow close if all requirements are met
            if (canAccess && !isLoading) {
              setShowModal(false);
            }
          }}
        />
      </Box>
    );
  }

  // All requirements met → Show page
  return <>{children}</>;
};
