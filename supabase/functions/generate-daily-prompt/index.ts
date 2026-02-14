import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase.ts';
import { geminiModel } from '../_shared/gemini.ts';

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service role (no user auth needed for cron job)
    const supabase = createSupabaseClient();

    // Check if today's prompt already exists
    const today = new Date().toISOString().split('T')[0];
    const { data: existingPrompt, error: fetchError } = await supabase
      .from('prompts')
      .select('*')
      .eq('is_daily', true)
      .gte('daily_date', `${today}T00:00:00`)
      .lte('daily_date', `${today}T23:59:59`)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') {
      // PGRST116 is "not found" error, which is expected
      throw fetchError;
    }

    if (existingPrompt) {
      console.log('Daily prompt already exists for today:', existingPrompt);
      return new Response(
        JSON.stringify({
          success: true,
          data: existingPrompt,
          message: 'Daily prompt already exists',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Generate new prompt using Gemini AI
    const promptText = await generatePrompt();

    // Save to database
    const { data: savedPrompt, error: saveError } = await supabase
      .from('prompts')
      .insert({
        text: promptText,
        category: 'random_fun',
        is_daily: true,
        daily_date: new Date().toISOString(),
        gemini_generated: true,
      })
      .select()
      .single();

    if (saveError) {
      throw saveError;
    }

    console.log('Generated and saved daily prompt:', savedPrompt);

    return new Response(
      JSON.stringify({
        success: true,
        data: savedPrompt,
        message: 'Daily prompt generated successfully',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error generating daily prompt:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to generate daily prompt',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

async function generatePrompt(): Promise<string> {
  const prompt = `Generate a single thoughtful, open-ended prompt for a social connection app called Limbo, designed for post-grads (22-28) to spark genuine conversations.

The prompt should:
- Be conversational and natural (like asking a friend)
- Range from reflective to playful to nostalgic
- Encourage authentic self-expression
- Be answerable through ANY format: text, voice-to-text, voice memo, video, or photo (though some formats work better for certain prompts)
- Avoid overly personal or sensitive topics
- Be culturally inclusive
- Keep it short and simple (1-2 sentences max)

Style examples for inspiration (but create NEW prompts, don't copy these):
- "What is a time you met someone for the first time?"
- "Post an awesome nature pic"
- "What is a word that you heavily dislike?"
- "Talk about a time you were proud of yourself."
- "Post an image of yourself from over 10 years ago."
- "What do you think of when you hear the word 'mountain'?"
- "What is an event coming up that you are looking forward to?"
- "Say a quote that means a lot to you."
- "What would be your 'last meal' on death row?"

Note: Some prompts work better as:
- Photos/videos: Visual prompts like "show", "post a pic", "share something you see"
- Voice/text: Reflective prompts like "what do you think", "talk about", "describe a time"
- Any format: Open-ended prompts like "what comes to mind when...", "tell us about..."

Return ONLY the prompt text, nothing else.`;

  const result = await geminiModel.generateContent(prompt);
  const response = await result.response;
  const generatedPrompt = response.text().trim();

  return generatedPrompt;
}
