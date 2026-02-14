import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase.ts';

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Extract auth token from Authorization header
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    // Create Supabase client (with or without auth token)
    const supabase = createSupabaseClient(token);

    // Optional auth verification - allows guest mode for testing
    if (token) {
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      if (authError || !user) {
        console.log('Invalid auth token, but allowing guest access for testing');
      }
    } else {
      console.log('No auth token provided, allowing guest access for testing');
    }

    // Get today's daily prompt
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('prompts')
      .select('*')
      .eq('is_daily', true)
      .gte('daily_date', `${today}T00:00:00`)
      .lte('daily_date', `${today}T23:59:59`)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 is "not found" error
      throw error;
    }

    if (!data) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Today\'s prompt has not been generated yet',
        }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        data,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error fetching today\'s prompt:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to fetch today\'s prompt',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
