import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Get environment variables
// Note: EXPO_PUBLIC_ prefix is required for Expo to include these in the app
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Validate that environment variables are set
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file.'
  );
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // We'll add auth later, for now just set up the client
    persistSession: false,
  },
});

// Helper function to test the connection
export async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('teams')
      .select('*')
      .limit(5);

    if (error) throw error;

    console.log('✅ Supabase connected! Found teams:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Supabase connection failed:', error.message);
    return { success: false, error: error.message };
  }
}
