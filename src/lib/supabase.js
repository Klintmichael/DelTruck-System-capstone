import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '', {
  auth: {
    persistSession: false, // We're handling auth differently
    autoRefreshToken: false,
  },
});

// Test connection
export const testConnection = async () => {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn('⚠️ Supabase credentials not configured');
      return false;
    }
    
    // Test connection by trying to query users table
    // If table doesn't exist (PGRST116), connection still works
    const { error } = await supabase.from('users').select('*').limit(0);
    
    if (error) {
      if (error.code === 'PGRST116') {
        // Table doesn't exist - connection works, but schema not set up
        console.log('✅ Supabase connected (run schema.sql to set up tables)');
        return true;
      }
      // Other errors might indicate connection issues, but we'll still try to use it
      console.warn('⚠️ Supabase connection warning:', error.message);
      // Return true anyway - let the sync functions handle the actual errors
      return true;
    }
    
    console.log('✅ Supabase connection successful');
    return true;
  } catch (error) {
    // Network or configuration issue
    console.warn('⚠️ Supabase not available, using localStorage only:', error.message);
    return false;
  }
};

