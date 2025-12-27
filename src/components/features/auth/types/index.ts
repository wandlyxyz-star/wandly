/**
 * Twitter OAuth 2.0 Authentication Types
 * Based on Backend API: https://api.wandly.xyz/auth/*
 */

// Response from /auth/twitter/login
export interface TwitterLoginResponse {
  auth_url: string;
  state: string;
}

// Response from /auth/twitter/callback and /auth/refresh-follower-status
export interface TwitterAuthResponse {
  access_token: string;
  token_type: string; // "Bearer"
  expires_in: number; // seconds (30 days = 2592000)
  is_follower: boolean; // ⚠️ CRITICAL for access control
  username: string; // e.g., "wandly_xyz"
  name: string; // e.g., "Wandly"
  user_id: number; // Internal DB user ID
  message: string; // Human-readable message
}

// Response from /auth/me
export interface User {
  twitter_user_id: string;
  username: string;
  name: string;
  is_follower: boolean;
  token_issued_at: number; // Unix timestamp
  token_expires_at: number; // Unix timestamp
  profile_image_url?: string; // Optional: Twitter profile image
}

// Auth Context Type
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isFollower: boolean;
  isLoading: boolean;
  error: string | null;
  isOAuthCallback: boolean; // True when just returned from OAuth
  loginWithTwitter: () => Promise<void>;
  logout: () => void;
  refreshFollowerStatus: () => Promise<boolean>;
  clearError: () => void;
  clearOAuthCallback: () => void;
}

// Component Props
export interface TwitterLoginModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export interface FollowerGateProps {
  username?: string; // Default: "wandly_xyz"
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requireFollower?: boolean; // Default: true
}

export interface AuthStatusIndicatorProps {
  isAuthenticated: boolean;
  isFollower: boolean;
  username?: string;
}
