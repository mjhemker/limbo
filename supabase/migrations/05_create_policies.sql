-- Users policies
DROP POLICY IF EXISTS "Users can view all users" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;

CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Prompts policies
DROP POLICY IF EXISTS "Anyone can view prompts" ON public.prompts;
DROP POLICY IF EXISTS "Only authenticated users can create prompts" ON public.prompts;

CREATE POLICY "Anyone can view prompts" ON public.prompts FOR SELECT USING (true);
CREATE POLICY "Only authenticated users can create prompts" ON public.prompts FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Prompt responses policies
DROP POLICY IF EXISTS "Users can view public responses" ON public.prompt_responses;
DROP POLICY IF EXISTS "Users can create own responses" ON public.prompt_responses;
DROP POLICY IF EXISTS "Users can update own responses" ON public.prompt_responses;
DROP POLICY IF EXISTS "Users can delete own responses" ON public.prompt_responses;

CREATE POLICY "Users can view public responses" ON public.prompt_responses FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can create own responses" ON public.prompt_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own responses" ON public.prompt_responses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own responses" ON public.prompt_responses FOR DELETE USING (auth.uid() = user_id);
