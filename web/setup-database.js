import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5Y2p1bHZoamp1YWZwdmZmdXVyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDc1MTY5MiwiZXhwIjoyMDg2MzI3NjkyfQ.v7153iWEItgvr--LhyGg1brHVFqcE6UItaNouzKtnM0';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  console.log('Setting up database...');

  try {
    const schema = readFileSync(join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

    const { error } = await supabase.rpc('exec_sql', { sql: schema });

    if (error) {
      console.error('Error executing schema:', error);
      process.exit(1);
    }

    console.log('Database schema created successfully!');
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

setupDatabase();
