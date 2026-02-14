export enum PromptCategory {
  MEMORIES_NOSTALGIA = 'memories_nostalgia',
  CURRENT_FAVORITES = 'current_favorites',
  REFLECTIONS_GROWTH = 'reflections_growth',
  CREATIVE_EXPRESSION = 'creative_expression',
  RELATIONSHIPS_CONNECTION = 'relationships_connection',
  RANDOM_FUN = 'random_fun',
}

export enum ResponseType {
  TEXT = 'text',
  PHOTO = 'photo',
  VIDEO = 'video',
  AUDIO = 'audio',
}

export interface Prompt {
  id: string;
  text: string;
  category: PromptCategory;
  createdAt: Date;
  isDaily: boolean;
  dailyDate?: Date; // Only set if this is the daily prompt for a specific date
  geminiGenerated: boolean;
  metadata?: {
    tags?: string[];
    difficulty?: 'light' | 'medium' | 'deep';
  };
}

export interface PromptResponse {
  id: string;
  promptId: string;
  userId: string;
  responseType: ResponseType;
  content: {
    text?: string;
    mediaUrl?: string;
    mediaThumbnailUrl?: string;
    duration?: number; // For audio/video in seconds
  };
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean; // If false, only visible in groups or to friends
  groupIds?: string[]; // Groups this response is shared with
}

export interface PromptWithResponses extends Prompt {
  responses: PromptResponse[];
  userResponse?: PromptResponse; // Current user's response if exists
}
