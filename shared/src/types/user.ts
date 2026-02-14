export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  photoUrl?: string;
  bio?: string;
  location?: string;
  createdAt: Date;
  updatedAt: Date;

  // Privacy settings
  isPrivateMode: boolean;
  isDiscoverable: boolean;

  // Profile settings
  notificationPreferences: NotificationPreferences;
  profileVisibility: ProfileVisibility;
}

export interface NotificationPreferences {
  dailyPrompt: boolean;
  messages: boolean;
  postcards: boolean;
  groupActivity: boolean;
  sharedSpaceExpiry: boolean;
  newMatches: boolean;
}

export interface ProfileVisibility {
  showPhoto: boolean;
  showLocation: boolean;
  showBio: boolean;
}

export interface UserProfile extends User {
  friendCount: number; // Private, only visible to self
  promptResponseCount: number;
  featuredResponses: string[]; // Array of response IDs
}

export interface PublicUserProfile {
  id: string;
  username: string;
  displayName: string;
  photoUrl?: string;
  bio?: string;
  location?: string;
  // Note: friendCount is NOT included in public profile
}
