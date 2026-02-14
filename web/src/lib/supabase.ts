import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wycjulvhjjuafpvffuur.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5Y2p1bHZoamp1YWZwdmZmdXVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3NTE2OTIsImV4cCI6MjA4NjMyNzY5Mn0.tEiDCtEdNlbdzhP2HFSZoDPZo5TkYq4-CBDL-3LKCHg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});
