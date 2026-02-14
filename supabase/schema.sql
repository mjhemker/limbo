-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  photo_url TEXT,
  bio TEXT,
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_private_mode BOOLEAN DEFAULT FALSE,
  is_discoverable BOOLEAN DEFAULT TRUE,
  notification_preferences JSONB DEFAULT '{
    "dailyPrompt": true,
    "messages": true,
    "postcards": true,
    "groupActivity": true,
    "sharedSpaceExpiry": true,
    "newMatches": true
  }'::jsonb,
  profile_visibility JSONB DEFAULT '{
    "showPhoto": true,
    "showLocation": true,
    "showBio": true
  }'::jsonb
);

-- Prompts table
CREATE TABLE IF NOT EXISTS public.prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_daily BOOLEAN DEFAULT FALSE,
  daily_date DATE,
  gemini_generated BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Prompt responses table
CREATE TABLE IF NOT EXISTS public.prompt_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt_id UUID NOT NULL REFERENCES public.prompts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  response_type TEXT NOT NULL DEFAULT 'text',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_public BOOLEAN DEFAULT FALSE,
  group_ids UUID[] DEFAULT ARRAY[]::UUID[],
  UNIQUE(prompt_id, user_id)
);

-- Groups table
CREATE TABLE IF NOT EXISTS public.groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_private BOOLEAN DEFAULT FALSE
);

-- Group members table
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  role TEXT DEFAULT 'member',
  UNIQUE(group_id, user_id)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_prompts_daily_date ON public.prompts(daily_date) WHERE is_daily = TRUE;
CREATE INDEX IF NOT EXISTS idx_prompt_responses_user_id ON public.prompt_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_prompt_responses_prompt_id ON public.prompt_responses(prompt_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON public.group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON public.group_members(group_id);

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Prompts policies
CREATE POLICY "Anyone can view prompts" ON public.prompts FOR SELECT USING (true);
CREATE POLICY "Only authenticated users can create prompts" ON public.prompts FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Prompt responses policies
CREATE POLICY "Users can view public responses" ON public.prompt_responses FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can create own responses" ON public.prompt_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own responses" ON public.prompt_responses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own responses" ON public.prompt_responses FOR DELETE USING (auth.uid() = user_id);

-- Groups policies
CREATE POLICY "Anyone can view public groups" ON public.groups FOR SELECT USING (is_private = false OR created_by = auth.uid());
CREATE POLICY "Authenticated users can create groups" ON public.groups FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Group creators can update their groups" ON public.groups FOR UPDATE USING (created_by = auth.uid());
CREATE POLICY "Group creators can delete their groups" ON public.groups FOR DELETE USING (created_by = auth.uid());

-- Group members policies
CREATE POLICY "Group members can view members" ON public.group_members FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.group_members gm
    WHERE gm.group_id = group_id AND gm.user_id = auth.uid()
  )
);
CREATE POLICY "Users can join groups" ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave groups" ON public.group_members FOR DELETE USING (auth.uid() = user_id);

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER handle_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_prompt_responses_updated_at
  BEFORE UPDATE ON public.prompt_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_groups_updated_at
  BEFORE UPDATE ON public.groups
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert sample daily prompt
INSERT INTO public.prompts (text, category, is_daily, daily_date, gemini_generated)
VALUES (
  'What is a small moment from today that made you smile?',
  'reflections_growth',
  true,
  CURRENT_DATE,
  false
) ON CONFLICT DO NOTHING;
