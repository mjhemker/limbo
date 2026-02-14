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
