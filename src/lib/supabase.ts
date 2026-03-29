import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

// Helper function to create a profile after signup
export const createUserProfile = async (userId: string, email: string) => {
  try {
    // First check if profile already exists
    const { data: existingProfile, error: checkError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking profile:', checkError);
      throw checkError;
    }
    
    // If profile doesn't exist, create it
    if (!existingProfile) {
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({ id: userId, email })
        .select();
      
      if (insertError) {
        console.error('Error creating user profile:', insertError);
        // If the error is a duplicate key error, the profile was created by the trigger
        if (insertError.code === '23505') {
          return { success: true };
        }
        throw insertError;
      }
    }
    
    return { success: true };
  } catch (err) {
    console.error('Exception creating user profile:', err);
    throw err;
  }
};

// Helper function to check if user exists
export const checkUserExists = async (email: string): Promise<boolean> => {
  try {
    // Try to sign in with a dummy password to check if the user exists
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: 'dummy-password-for-check'
    });
    
    // If we get an "Invalid login credentials" error, the user exists
    if (error?.message.includes('Invalid login credentials')) {
      return true;
    }
    
    // For any other error or no error, assume user doesn't exist
    return false;
  } catch (err) {
    console.error('Error checking user existence:', err);
    return false;
  }
};