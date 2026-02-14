# Super Easy Database Setup

Your Supabase connection is working! The issue is with running SQL through scripts.

## Do This Instead (5 minutes):

### Step 1: Open Supabase SQL Editor
Click this link: https://app.supabase.com/project/wycjulvhjjuafpvffuur/sql/new

### Step 2: Copy-Paste This SQL (ALL OF IT)

```sql
-- Create tables
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  photo_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_private_mode BOOLEAN DEFAULT FALSE,
  is_discoverable BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_daily BOOLEAN DEFAULT FALSE,
  daily_date DATE,
  gemini_generated BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.prompt_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id UUID NOT NULL REFERENCES public.prompts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  response_type TEXT NOT NULL DEFAULT 'text',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_public BOOLEAN DEFAULT FALSE,
  UNIQUE(prompt_id, user_id)
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_responses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can view prompts" ON public.prompts FOR SELECT USING (true);

CREATE POLICY "Users can view responses" ON public.prompt_responses FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can create own responses" ON public.prompt_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own responses" ON public.prompt_responses FOR UPDATE USING (auth.uid() = user_id);

-- Add sample prompt
INSERT INTO public.prompts (text, category, is_daily, daily_date, gemini_generated)
VALUES ('What is a small moment from today that made you smile?', 'reflections_growth', true, CURRENT_DATE, false);
```

### Step 3: Click "Run" (bottom right)

### Step 4: Done!

If you see "Success. No rows returned" - that's GOOD! It means it worked.

---

## Now Use The App

Open: **http://localhost:5173**

1. Click "Sign up"
2. Create an account
3. You'll see today's prompt!

---

## If You Get Errors:

**"relation already exists"** - That's fine! It means the table was already created.

**"permission denied"** - Make sure you're logged into Supabase dashboard.

**Other errors** - Share the error message and I'll help!
