-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_prompts_daily_date ON public.prompts(daily_date) WHERE is_daily = TRUE;
CREATE INDEX IF NOT EXISTS idx_prompt_responses_user_id ON public.prompt_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_prompt_responses_prompt_id ON public.prompt_responses(prompt_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON public.group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON public.group_members(group_id);
