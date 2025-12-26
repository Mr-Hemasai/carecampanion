import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { useToast } from '../components/ui/use-toast.js';

/**
 * Custom hook to manage authentication state and provide auth methods
 * @param {object} options - Configuration options
 * @param {string} options.redirectTo - Path to redirect to after successful authentication
 * @param {boolean} options.requireAuth - Whether to require authentication for the current route
 * @returns {object} Auth state and methods
 */
export const useAuthState = (options = {}) => {
  const { redirectTo = '/dashboard', requireAuth = false } = options;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Check if user is authenticated
  const isAuthenticated = !!user;

  // Handle auth state changes
  const handleAuthStateChange = useCallback(
    (event, session) => {
      console.log('Auth state changed:', { event, session });
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setLoading(false);

      // Handle redirects based on auth state
      if (currentUser) {
        // If we have a redirect path in location state, use it
        const redirectPath = location.state?.from?.pathname || redirectTo;
        
        // Don't redirect if we're already on the target page
        if (location.pathname !== redirectPath) {
          navigate(redirectPath, { replace: true });
        }
      } else if (requireAuth && location.pathname !== '/login') {
        // Redirect to login if auth is required but user is not authenticated
        navigate('/login', { 
          state: { from: location },
          replace: true 
        });
      }
    },
    [navigate, location, redirectTo, requireAuth]
  );

  // Initialize auth state
  useEffect(() => {
    const checkSession = async () => {
      try {
        setLoading(true);
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        await handleAuthStateChange('INITIAL_SESSION', session);
      } catch (error) {
        console.error('Error checking session:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    checkSession();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(handleAuthStateChange);

    // Clean up subscription on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, [handleAuthStateChange]);

  // Sign in with email and password
  const signInWithEmail = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: 'Welcome back!',
        description: 'You have successfully signed in.',
      });
    } catch (error) {
      console.error('Error signing in:', error);
      const message = error.message.includes('Invalid login credentials')
        ? 'Invalid email or password. Please try again.'
        : error.message;
      
      setError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign up with email and password
  const signUpWithEmail = async (email, password, userData = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.fullName || email.split('@')[0],
            ...userData,
          },
          emailRedirectTo: `${globalThis.location.origin}/dashboard`,
        },
      });

      if (error) throw error;

      toast({
        title: 'Check your email!',
        description: 'We\'ve sent you a confirmation link to verify your email.',
      });
    } catch (error) {
      console.error('Error signing up:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setLoading(true);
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
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${globalThis.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast({
        title: 'Check your email',
        description: 'We\'ve sent you a link to reset your password.',
      });
      
      return true;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase.auth.updateUser({
        data: updates,
      });

      if (error) throw error;
      
      setUser(data.user);
      
      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.',
      });
      
      return data.user;
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    loading,
    error,
    isAuthenticated,
    signInWithEmail,
    
    signUpWithEmail,
    signOut,
    resetPassword,
    updateProfile,
  };
};

// Create a version of the hook with default options for protected routes
export const useProtectedRoute = (options = {}) => {
  return useAuthState({ ...options, requireAuth: true });
};
