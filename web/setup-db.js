import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wycjulvhjjuafpvffuur.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5Y2p1bHZoamp1YWZwdmZmdXVyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDc1MTY5MiwiZXhwIjoyMDg2MzI3NjkyfQ.v7153iWEItgvr--LhyGg1brHVFqcE6UItaNouzKtnM0';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const migrations = [
  {
    name: 'Enable UUID extension',
    sql: 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";'
  },
  {
    name: 'Create users table',
    sql: `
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
        notification_preferences JSONB DEFAULT '{"dailyPrompt": true, "messages": true, "postcards": true, "groupActivity": true, "sharedSpaceExpiry": true, "newMatches": true}'::jsonb,
        profile_visibility JSONB DEFAULT '{"showPhoto": true, "showLocation": true, "showBio": true}'::jsonb
      );
    `
  },
  {
    name: 'Create prompts table',
    sql: `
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
    `
  },
  {
    name: 'Create prompt_responses table',
    sql: `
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
    `
  },
  {
    name: 'Create groups table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.groups (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name TEXT NOT NULL,
        description TEXT,
        created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        is_private BOOLEAN DEFAULT FALSE
      );
    `
  },
  {
    name: 'Create group_members table',
    sql: `
      CREATE TABLE IF NOT EXISTS public.group_members (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
        joined_at TIMESTAMPTZ DEFAULT NOW(),
        role TEXT DEFAULT 'member',
        UNIQUE(group_id, user_id)
      );
    `
  },
  {
    name: 'Create indexes',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_prompts_daily_date ON public.prompts(daily_date) WHERE is_daily = TRUE;
      CREATE INDEX IF NOT EXISTS idx_prompt_responses_user_id ON public.prompt_responses(user_id);
      CREATE INDEX IF NOT EXISTS idx_prompt_responses_prompt_id ON public.prompt_responses(prompt_id);
      CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON public.group_members(user_id);
      CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON public.group_members(group_id);
    `
  },
  {
    name: 'Enable RLS on users',
    sql: 'ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;'
  },
  {
    name: 'Enable RLS on prompts',
    sql: 'ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;'
  },
  {
    name: 'Enable RLS on prompt_responses',
    sql: 'ALTER TABLE public.prompt_responses ENABLE ROW LEVEL SECURITY;'
  },
  {
    name: 'Enable RLS on groups',
    sql: 'ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;'
  },
  {
    name: 'Enable RLS on group_members',
    sql: 'ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;'
  },
  {
    name: 'Drop existing users policies',
    sql: `
      DROP POLICY IF EXISTS "Users can view all users" ON public.users;
      DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
      DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
    `
  },
  {
    name: 'Create users policies',
    sql: `
      CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
      CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
      CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
    `
  },
  {
    name: 'Drop existing prompts policies',
    sql: `
      DROP POLICY IF EXISTS "Anyone can view prompts" ON public.prompts;
      DROP POLICY IF EXISTS "Only authenticated users can create prompts" ON public.prompts;
    `
  },
  {
    name: 'Create prompts policies',
    sql: `
      CREATE POLICY "Anyone can view prompts" ON public.prompts FOR SELECT USING (true);
      CREATE POLICY "Only authenticated users can create prompts" ON public.prompts FOR INSERT WITH CHECK (auth.role() = 'authenticated');
    `
  },
  {
    name: 'Drop existing prompt_responses policies',
    sql: `
      DROP POLICY IF EXISTS "Users can view public responses" ON public.prompt_responses;
      DROP POLICY IF EXISTS "Users can create own responses" ON public.prompt_responses;
      DROP POLICY IF EXISTS "Users can update own responses" ON public.prompt_responses;
      DROP POLICY IF EXISTS "Users can delete own responses" ON public.prompt_responses;
    `
  },
  {
    name: 'Create prompt_responses policies',
    sql: `
      CREATE POLICY "Users can view public responses" ON public.prompt_responses FOR SELECT USING (is_public = true OR user_id = auth.uid());
      CREATE POLICY "Users can create own responses" ON public.prompt_responses FOR INSERT WITH CHECK (auth.uid() = user_id);
      CREATE POLICY "Users can update own responses" ON public.prompt_responses FOR UPDATE USING (auth.uid() = user_id);
      CREATE POLICY "Users can delete own responses" ON public.prompt_responses FOR DELETE USING (auth.uid() = user_id);
    `
  },
  {
    name: 'Drop existing groups policies',
    sql: `
      DROP POLICY IF EXISTS "Anyone can view public groups" ON public.groups;
      DROP POLICY IF EXISTS "Authenticated users can create groups" ON public.groups;
      DROP POLICY IF EXISTS "Group creators can update their groups" ON public.groups;
      DROP POLICY IF EXISTS "Group creators can delete their groups" ON public.groups;
    `
  },
  {
    name: 'Create groups policies',
    sql: `
      CREATE POLICY "Anyone can view public groups" ON public.groups FOR SELECT USING (is_private = false OR created_by = auth.uid());
      CREATE POLICY "Authenticated users can create groups" ON public.groups FOR INSERT WITH CHECK (auth.role() = 'authenticated');
      CREATE POLICY "Group creators can update their groups" ON public.groups FOR UPDATE USING (created_by = auth.uid());
      CREATE POLICY "Group creators can delete their groups" ON public.groups FOR DELETE USING (created_by = auth.uid());
    `
  },
  {
    name: 'Drop existing group_members policies',
    sql: `
      DROP POLICY IF EXISTS "Group members can view members" ON public.group_members;
      DROP POLICY IF EXISTS "Users can join groups" ON public.group_members;
      DROP POLICY IF EXISTS "Users can leave groups" ON public.group_members;
    `
  },
  {
    name: 'Create group_members policies',
    sql: `
      CREATE POLICY "Group members can view members" ON public.group_members FOR SELECT USING (
        EXISTS (
          SELECT 1 FROM public.group_members gm
          WHERE gm.group_id = group_id AND gm.user_id = auth.uid()
        )
      );
      CREATE POLICY "Users can join groups" ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);
      CREATE POLICY "Users can leave groups" ON public.group_members FOR DELETE USING (auth.uid() = user_id);
    `
  },
  {
    name: 'Create updated_at function',
    sql: `
      CREATE OR REPLACE FUNCTION public.handle_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `
  },
  {
    name: 'Drop existing triggers',
    sql: `
      DROP TRIGGER IF EXISTS handle_users_updated_at ON public.users;
      DROP TRIGGER IF EXISTS handle_prompt_responses_updated_at ON public.prompt_responses;
      DROP TRIGGER IF EXISTS handle_groups_updated_at ON public.groups;
    `
  },
  {
    name: 'Create users trigger',
    sql: `
      CREATE TRIGGER handle_users_updated_at
        BEFORE UPDATE ON public.users
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_updated_at();
    `
  },
  {
    name: 'Create prompt_responses trigger',
    sql: `
      CREATE TRIGGER handle_prompt_responses_updated_at
        BEFORE UPDATE ON public.prompt_responses
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_updated_at();
    `
  },
  {
    name: 'Create groups trigger',
    sql: `
      CREATE TRIGGER handle_groups_updated_at
        BEFORE UPDATE ON public.groups
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_updated_at();
    `
  }
];

async function runMigration(migration, index, total) {
  console.log(`[${index + 1}/${total}] ${migration.name}...`);

  try {
    const { data, error } = await supabase.rpc('exec', { sql: migration.sql });

    if (error) {
      // Try alternative: direct query
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`
        },
        body: JSON.stringify({ sql: migration.sql })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${await response.text()}`);
      }
    }

    console.log(`✅ ${migration.name} - SUCCESS`);
    return true;
  } catch (error) {
    console.error(`❌ ${migration.name} - FAILED:`, error.message);
    return false;
  }
}

async function setupDatabase() {
  console.log('🚀 Starting Limbo Database Setup...\n');

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < migrations.length; i++) {
    const success = await runMigration(migrations[i], i, migrations.length);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  console.log('\n' + '='.repeat(50));
  console.log(`✅ Successful: ${successCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log('='.repeat(50));

  if (failCount === 0) {
    console.log('\n🎉 Database setup complete!');

    // Insert sample prompt
    console.log('\nInserting sample daily prompt...');
    const { error } = await supabase.from('prompts').insert({
      text: 'What is a small moment from today that made you smile?',
      category: 'reflections_growth',
      is_daily: true,
      daily_date: new Date().toISOString().split('T')[0],
      gemini_generated: false
    });

    if (error && error.code !== '23505') { // Ignore duplicate key error
      console.log('⚠️  Could not insert sample prompt:', error.message);
    } else {
      console.log('✅ Sample prompt added');
    }

    console.log('\n✨ Your Limbo database is ready to use!');
    console.log('🌐 Open http://localhost:5173 to start using the app');
  } else {
    console.log('\n⚠️  Some migrations failed. Please check the errors above.');
    console.log('You may need to run them manually in the Supabase dashboard.');
  }
}

setupDatabase().catch(console.error);
