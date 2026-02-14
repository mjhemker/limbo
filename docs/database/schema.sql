-- Limbo Database Schema for Supabase (PostgreSQL)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  photo_url TEXT,
  bio TEXT,
  location VARCHAR(100),
  is_private_mode BOOLEAN DEFAULT false,
  is_discoverable BOOLEAN DEFAULT true,
  notification_preferences JSONB DEFAULT '{"dailyPrompt": true, "messages": true, "postcards": true, "groupActivity": true, "sharedSpaceExpiry": true, "newMatches": true}'::jsonb,
  profile_visibility JSONB DEFAULT '{"showPhoto": true, "showLocation": true, "showBio": true}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prompts table
CREATE TABLE public.prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text TEXT NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN (
    'memories_nostalgia',
    'current_favorites',
    'reflections_growth',
    'creative_expression',
    'relationships_connection',
    'random_fun'
  )),
  is_daily BOOLEAN DEFAULT false,
  daily_date TIMESTAMP WITH TIME ZONE,
  gemini_generated BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prompt responses table
CREATE TABLE public.prompt_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt_id UUID NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response_type VARCHAR(20) NOT NULL CHECK (response_type IN ('text', 'photo', 'video', 'audio')),
  content JSONB NOT NULL,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(prompt_id, user_id)
);

-- Friendships table
CREATE TABLE public.friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user1_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'accepted', 'blocked')),
  initiated_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user1_id, user2_id),
  CHECK (user1_id < user2_id) -- Ensures consistent ordering
);

-- Friend requests table
CREATE TABLE public.friend_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'accepted', 'declined')),
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(sender_id, recipient_id)
);

-- Groups table
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  photo_url TEXT,
  description TEXT,
  privacy VARCHAR(20) NOT NULL CHECK (privacy IN ('invite_only', 'open_to_requests')),
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Group members table
CREATE TABLE public.group_members (
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  notifications_muted BOOLEAN DEFAULT false,
  PRIMARY KEY (group_id, user_id)
);

-- Group invites table
CREATE TABLE public.group_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE
);

-- Shared spaces table (must come before messages table)
CREATE TABLE public.shared_spaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user1_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  alignment_prompt_ids UUID[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_extended BOOLEAN DEFAULT false,
  extended_by UUID REFERENCES users(id) ON DELETE SET NULL,
  extended_at TIMESTAMP WITH TIME ZONE,
  conversation_id UUID,
  status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'expired', 'declined')),
  CHECK (user1_id < user2_id) -- Ensures consistent ordering
);

-- Messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  shared_space_id UUID REFERENCES shared_spaces(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('text', 'photo', 'video', 'audio', 'prompt_share', 'system')),
  content JSONB NOT NULL,
  context_prompt_id UUID REFERENCES prompts(id) ON DELETE SET NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('sending', 'sent', 'delivered', 'read', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE,
  CHECK (
    (recipient_id IS NOT NULL AND group_id IS NULL AND shared_space_id IS NULL) OR
    (recipient_id IS NULL AND group_id IS NOT NULL AND shared_space_id IS NULL) OR
    (recipient_id IS NULL AND group_id IS NULL AND shared_space_id IS NOT NULL)
  )
);

-- Postcards table
CREATE TABLE public.postcards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt_response_id UUID NOT NULL REFERENCES prompt_responses(id) ON DELETE CASCADE,
  text VARCHAR(300) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Shared space declines table
CREATE TABLE public.shared_space_declines (
  shared_space_id UUID NOT NULL REFERENCES shared_spaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason VARCHAR(50) NOT NULL CHECK (reason IN ('not_in_social_headspace', 'appreciated_but_passing', 'other')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (shared_space_id, user_id)
);

-- Match recommendations table
CREATE TABLE public.match_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  matched_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  alignment_score FLOAT NOT NULL,
  vibe VARCHAR(50) NOT NULL CHECK (vibe IN (
    'same_wavelength',
    'parallel_lives',
    'different_paths_shared_moment',
    'contrasting_perspectives',
    'kindred_spirits'
  )),
  alignment_prompt_ids UUID[] NOT NULL,
  is_random_match BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  viewed_at TIMESTAMP WITH TIME ZONE,
  interacted_at TIMESTAMP WITH TIME ZONE
);

-- Group prompt responses (linking responses to groups)
CREATE TABLE public.group_prompt_responses (
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  prompt_response_id UUID NOT NULL REFERENCES prompt_responses(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (group_id, prompt_response_id)
);

-- Indexes for performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_discoverable ON users(is_discoverable) WHERE is_discoverable = true;

CREATE INDEX idx_prompts_is_daily ON prompts(is_daily, daily_date) WHERE is_daily = true;
CREATE INDEX idx_prompts_category ON prompts(category);

CREATE INDEX idx_prompt_responses_prompt_id ON prompt_responses(prompt_id);
CREATE INDEX idx_prompt_responses_user_id ON prompt_responses(user_id);
CREATE INDEX idx_prompt_responses_created_at ON prompt_responses(created_at DESC);

CREATE INDEX idx_friendships_user1_id ON friendships(user1_id);
CREATE INDEX idx_friendships_user2_id ON friendships(user2_id);
CREATE INDEX idx_friendships_status ON friendships(status);

CREATE INDEX idx_friend_requests_sender_id ON friend_requests(sender_id);
CREATE INDEX idx_friend_requests_recipient_id ON friend_requests(recipient_id);
CREATE INDEX idx_friend_requests_status ON friend_requests(status);

CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);

CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX idx_messages_group_id ON messages(group_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

CREATE INDEX idx_postcards_sender_id ON postcards(sender_id);
CREATE INDEX idx_postcards_recipient_id ON postcards(recipient_id);
CREATE INDEX idx_postcards_created_at ON postcards(created_at DESC);

CREATE INDEX idx_shared_spaces_user1_id ON shared_spaces(user1_id);
CREATE INDEX idx_shared_spaces_user2_id ON shared_spaces(user2_id);
CREATE INDEX idx_shared_spaces_status ON shared_spaces(status);
CREATE INDEX idx_shared_spaces_expires_at ON shared_spaces(expires_at);

CREATE INDEX idx_match_recommendations_user_id ON match_recommendations(user_id);
CREATE INDEX idx_match_recommendations_matched_user_id ON match_recommendations(matched_user_id);

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE postcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_recommendations ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Prompts policies (everyone can read)
CREATE POLICY "Anyone can view prompts" ON prompts
  FOR SELECT USING (true);

-- Prompt responses policies
CREATE POLICY "Users can view their own responses" ON prompt_responses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view friends' responses" ON prompt_responses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM friendships
      WHERE status = 'accepted'
      AND ((user1_id = auth.uid() AND user2_id = prompt_responses.user_id)
        OR (user2_id = auth.uid() AND user1_id = prompt_responses.user_id))
    )
  );

CREATE POLICY "Users can create their own responses" ON prompt_responses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own responses" ON prompt_responses
  FOR UPDATE USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Users can view their own messages" ON messages
  FOR SELECT USING (
    auth.uid() = sender_id OR auth.uid() = recipient_id OR
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_id = messages.group_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Add more RLS policies as needed for other tables

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prompt_responses_updated_at BEFORE UPDATE ON prompt_responses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON groups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
