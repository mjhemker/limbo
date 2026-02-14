export enum MessageType {
  TEXT = 'text',
  PHOTO = 'photo',
  VIDEO = 'video',
  AUDIO = 'audio',
  PROMPT_SHARE = 'prompt_share',
  SYSTEM = 'system',
}

export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
}

export interface Message {
  id: string;
  senderId: string;
  recipientId?: string; // For 1:1 messages
  groupId?: string; // For group messages
  sharedSpaceId?: string; // For shared space messages
  type: MessageType;
  content: {
    text?: string;
    mediaUrl?: string;
    mediaThumbnailUrl?: string;
    duration?: number; // For audio/video
    promptId?: string; // For prompt shares
  };
  contextPromptId?: string; // If message originated from a prompt response
  status: MessageStatus;
  createdAt: Date;
  updatedAt: Date;
  readAt?: Date;
}

export interface Postcard {
  id: string;
  senderId: string;
  recipientId: string;
  promptResponseId: string; // The response this postcard is about
  text: string; // Max 200-300 characters
  createdAt: Date;
  readAt?: Date;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'shared_space';
  participantIds: string[];
  lastMessage?: Message;
  lastActivity: Date;
  unreadCount: number;
  metadata?: {
    groupName?: string;
    groupPhotoUrl?: string;
    sharedSpaceExpiry?: Date;
  };
}

export interface SharedSpace {
  id: string;
  user1Id: string;
  user2Id: string;
  alignmentPromptIds: string[]; // Prompts they aligned on
  createdAt: Date;
  expiresAt: Date;
  isExtended: boolean;
  extendedBy?: string; // User ID who extended
  extendedAt?: Date;
  conversationId: string;
  status: 'active' | 'expired' | 'declined';
}

export enum DeclineReason {
  NOT_SOCIAL = 'not_in_social_headspace',
  PASSING = 'appreciated_but_passing',
  OTHER = 'other',
}

export interface SharedSpaceDecline {
  sharedSpaceId: string;
  userId: string;
  reason: DeclineReason;
  createdAt: Date;
}
