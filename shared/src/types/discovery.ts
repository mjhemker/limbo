export enum AlignmentVibe {
  SAME_WAVELENGTH = 'same_wavelength',
  PARALLEL_LIVES = 'parallel_lives',
  DIFFERENT_PATHS_SHARED_MOMENT = 'different_paths_shared_moment',
  CONTRASTING_PERSPECTIVES = 'contrasting_perspectives',
  KINDRED_SPIRITS = 'kindred_spirits',
}

export interface MatchRecommendation {
  id: string;
  userId: string; // The user this recommendation is for
  matchedUserId: string; // The recommended user
  alignmentScore: number; // Internal use, not shown to user
  vibe: AlignmentVibe;
  alignmentPromptIds: string[]; // Prompts they aligned on
  isRandomMatch: boolean; // Part of anti-streak randomness
  createdAt: Date;
  viewedAt?: Date;
  interactedAt?: Date;
}

export interface DiscoveryCard {
  matchRecommendationId: string;
  matchedUserId: string;
  vibe: AlignmentVibe;
  alignmentResponseSnippet: {
    promptId: string;
    promptText: string;
    responsePreview: string; // Truncated or summarized
    responseType: string;
  };
  revealLevel: 1 | 2 | 3;
  userProfile?: {
    username?: string;
    displayName?: string;
    photoUrl?: string;
    location?: string;
  };
}

export interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  status: 'pending' | 'accepted' | 'blocked';
  initiatedBy: string;
  createdAt: Date;
  acceptedAt?: Date;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  recipientId: string;
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
  createdAt: Date;
  respondedAt?: Date;
}
