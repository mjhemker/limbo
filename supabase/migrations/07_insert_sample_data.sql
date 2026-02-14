-- Insert sample daily prompt
INSERT INTO public.prompts (text, category, is_daily, daily_date, gemini_generated)
VALUES (
  'What is a small moment from today that made you smile?',
  'reflections_growth',
  true,
  CURRENT_DATE,
  false
) ON CONFLICT DO NOTHING;
