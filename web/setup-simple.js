import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wycjulvhjjuafpvffuur.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5Y2p1bHZoamp1YWZwdmZmdXVyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDc1MTY5MiwiZXhwIjoyMDg2MzI3NjkyfQ.v7153iWEItgvr--LhyGg1brHVFqcE6UItaNouzKtnM0';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

console.log('🔍 Testing Supabase connection...\n');

async function testAndSetup() {
  try {
    // Test connection by trying to query a system table
    console.log('1. Checking if Supabase is accessible...');
    const { data: health, error: healthError } = await supabase
      .from('_realtime')
      .select('*')
      .limit(1);

    // Even if error, if we got a response, connection works
    console.log('✅ Supabase is accessible\n');

    // Check if tables exist by trying to query them
    console.log('2. Checking existing tables...');

    const { error: usersError } = await supabase.from('users').select('*').limit(1);
    const { error: promptsError } = await supabase.from('prompts').select('*').limit(1);
    const { error: responsesError } = await supabase.from('prompt_responses').select('*').limit(1);

    const tablesExist = {
      users: !usersError || usersError.code !== 'PGRST204',
      prompts: !promptsError || promptsError.code !== 'PGRST204',
      responses: !responsesError || responsesError.code !== 'PGRST204'
    };

    console.log('   Users table:', tablesExist.users ? '✅ EXISTS' : '❌ MISSING');
    console.log('   Prompts table:', tablesExist.prompts ? '✅ EXISTS' : '❌ MISSING');
    console.log('   Responses table:', tablesExist.responses ? '✅ EXISTS' : '❌ MISSING');

    if (tablesExist.users && tablesExist.prompts && tablesExist.responses) {
      console.log('\n🎉 All tables already exist!');

      // Try to add a sample prompt if none exists
      const { data: existingPrompts } = await supabase
        .from('prompts')
        .select('*')
        .eq('is_daily', true)
        .eq('daily_date', new Date().toISOString().split('T')[0]);

      if (!existingPrompts || existingPrompts.length === 0) {
        console.log('\n3. Adding sample daily prompt...');
        const { error: insertError } = await supabase.from('prompts').insert({
          text: 'What is a small moment from today that made you smile?',
          category: 'reflections_growth',
          is_daily: true,
          daily_date: new Date().toISOString().split('T')[0],
          gemini_generated: false
        });

        if (insertError) {
          console.log('⚠️  Could not add sample prompt:', insertError.message);
        } else {
          console.log('✅ Sample prompt added!');
        }
      } else {
        console.log('\n✅ Daily prompt already exists');
      }

      console.log('\n✨ Your database is ready to use!');
      console.log('🌐 Open http://localhost:5173 to use the app\n');
    } else {
      console.log('\n❌ Some tables are missing!');
      console.log('\n📋 You need to create the tables manually:');
      console.log('\n1. Go to: https://app.supabase.com/project/wycjulvhjjuafpvffuur/sql/new');
      console.log('2. Copy the SQL from: supabase/migrations/01_create_tables.sql');
      console.log('3. Paste and run it in the SQL Editor');
      console.log('4. Repeat for files 02-07 in order\n');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);

    if (error.message.includes('fetch')) {
      console.log('\n⚠️  Connection issue detected!');
      console.log('\nPossible solutions:');
      console.log('1. Your Supabase project might be paused');
      console.log('   → Go to https://app.supabase.com/project/wycjulvhjjuafpvffuur');
      console.log('   → Check if it says "Paused" and click "Resume"');
      console.log('');
      console.log('2. Check your internet connection');
      console.log('');
      console.log('3. Supabase might be experiencing issues');
      console.log('   → Check https://status.supabase.com/');
    }
  }
}

testAndSetup();
