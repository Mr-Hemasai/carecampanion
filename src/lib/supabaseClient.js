// [Supabase Migration] This file is the ONLY client connection point for all backend logic (database, auth, storage) via Supabase.
import { createClient } from '@supabase/supabase-js';

// Configuration
const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  options: {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storage: globalThis.localStorage,
      storageKey: 'sb-auth-token',
    },
    global: {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  },
};

// Log configuration for debugging
console.log('Initializing Supabase with config:', {
  url: config.supabaseUrl,
  usingEnvVars: !!import.meta.env.VITE_SUPABASE_URL,
});

if (!config.supabaseUrl || !config.supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
  throw new Error('Missing Supabase configuration');
}

// Create Supabase client
export const supabase = createClient(
  config.supabaseUrl,
  config.supabaseAnonKey,
  config.options
);

// Test connection function with timeout and detailed logging
const testConnection = async (timeoutMs = 8000) => {
  console.log('[testConnection] Starting connection test...');
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Supabase connection test timed out')), timeoutMs)
  );
  try {
    const testPromise = (async () => {
      console.log('[testConnection] Querying profiles...');
      const { _data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);
      if (error) {
        console.error('[testConnection] Supabase connection test failed:', error);
        return false;
      }
      console.log('[testConnection] Supabase connection successful');
      return true;
    })();
    return await Promise.race([testPromise, timeoutPromise]);
  } catch (error) {
    console.error('[testConnection] Error or timeout:', error);
    return false;
  }
};

// Test connection on startup
if (typeof globalThis !== 'undefined') {
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      testConnection().then(success => {
        if (!success) {
          console.warn('Initial connection test failed. The app may not work as expected.');
        }
      });
    } else {
      console.log('No Supabase session available for connection test after reload.');
    }
  });

  // Listen for SIGNED_IN event to test connection after login
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) {
      testConnection().then(success => {
        if (!success) {
          console.warn('Connection test failed after SIGNED_IN event.');
        }
      });
    }
  });
}

// Export connection test function
export const testSupabaseConnection = testConnection;
