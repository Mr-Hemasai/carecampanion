import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, testSupabaseConnection } from '../lib/supabaseClient.js';
import { useToast } from '../components/ui/use-toast.js';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAuthStateChange = useCallback(async (event, session) => {
    console.log('[Auth] Auth state changed:', { event, session });
    const currentUser = session?.user ?? null;
    setUser(currentUser);
    setLoading(false);

    // If we have a new session, ensure the user's profile exists
    if (currentUser && event === 'SIGNED_IN') {
      try {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .maybeSingle();

        if (profileError && profileError.code !== 'PGRST116') {
          throw profileError;
        }

        if (!profile) {
          await supabase.from('profiles').insert([
            {
              id: currentUser.id,
              full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0],
              avatar_url: currentUser.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.email)}&background=random`
            }
          ]);
        }
      } catch (error) {
        console.error('[Auth] Error handling user profile:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Check active sessions and set the user
    const checkUser = async () => {
      try {
        setLoading(true);
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        if (session?.user) {
          await handleAuthStateChange('SIGNED_IN', session);
        } else {
          setLoading(false);
        }
        // Test Supabase connection after session check
        testSupabaseConnection();
      } catch (error) {
        console.error('Error checking session:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    checkUser();

    // Listen for changes in auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      handleAuthStateChange(event, session);
      // Test Supabase connection on every auth state change
      testSupabaseConnection();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [handleAuthStateChange]);



  const signInWithEmail = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      console.log('[Auth] Login response data:', data);
      if (error) throw error;
      
      toast({
        title: 'Welcome back!',
        description: 'You have successfully signed in.',
      });
      
      return data;
    } catch (error) {
      console.error('[Auth] Error signing in:', error);
      const errorMessage = error.message.includes('Invalid login credentials')
        ? 'Invalid email or password. Please try again.'
        : error.message;
      
      setError(errorMessage);
      toast({
        title: 'Sign in failed',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      console.log('Attempting to sign up with:', { email });
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: globalThis.location.origin,
          data: {
            full_name: email.split('@')[0],
            avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=random`
          }
        }
      });

      if (error) throw error;

      console.log('Signup successful, response:', data);
      
      toast({
        title: 'Account created!',
        description: 'Please check your email to verify your account.',
      });

      return data;
    } catch (error) {
      console.error('Error in signUpWithEmail:', error);
      let errorMessage = 'Failed to create account. ';
      
      if (error.message.includes('already registered')) {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (error.message.includes('password')) {
        errorMessage = 'Password does not meet requirements. It should be at least 6 characters.';
      } else if (error.message) {
        errorMessage += error.message;
      }
      
      setError(errorMessage);
      toast({
        title: 'Sign up failed',
        description: errorMessage,
        variant: 'destructive',
      });
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: 'Signed out',
        description: 'You have been successfully signed out.',
      });
      
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      setError(error.message);
      toast({
        title: 'Error signing out',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${globalThis.location.origin}/reset-password`,
      });
      
      if (error) throw error;
      
      toast({
        title: 'Password reset email sent',
        description: 'Check your email for a link to reset your password.',
      });
      
      return true;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      setError(error.message);
      toast({
        title: 'Error sending reset email',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        
        signInWithEmail,
        signUpWithEmail,
        signOut,
        resetPassword,
        user,
        loading,
        error,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
