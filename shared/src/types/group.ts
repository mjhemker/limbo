export enum GroupRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum GroupPrivacy {
  INVITE_ONLY = 'invite_only',
  OPEN_TO_REQUESTS = 'open_to_requests',
}

export interface Group {
  id: string;
  name: string;
  photoUrl?: string;
  description?: string;
  privacy: GroupPrivacy;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  memberCount: number;
  lastActivity?: Date;
}

export interface GroupMember {
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedAt: Date;
  invitedBy?: string;
  notificationsMuted: boolean;
}

export interface GroupWithMembers extends Group {
  members: GroupMember[];
}

export interface GroupInvite {
  id: string;
  groupId: string;
  inviterId: string;
  inviteeId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  respondedAt?: Date;
}

export interface GroupFeedItem {
  id: string;
  groupId: string;
  type: 'message' | 'prompt_response' | 'member_joined' | 'group_created';
  userId?: string;
  messageId?: string;
  promptResponseId?: string;
  createdAt: Date;
}
