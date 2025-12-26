import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth as _useAuth } from '../../contexts/AuthContext.jsx';

/**
 * ProtectedRoute component that renders children only if user is authenticated
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 * @param {string} [props.redirectTo] - Path to redirect to if not authenticated (default: '/login')
 * @param {boolean} [props.requireAuth=true] - Whether authentication is required (default: true)
 * @param {React.ReactNode} [props.loadingFallback] - Fallback UI to show while checking auth state
 * @param {React.ReactNode} [props.unauthenticatedFallback] - Fallback UI to show if not authenticated
 * @returns {JSX.Element}
 */
const ProtectedRoute = ({
  children,
  redirectTo = '/login',
  requireAuth = true,
  loadingFallback = (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-lg font-medium">Loading...</p>
      </div>
    </div>
  ),
  unauthenticatedFallback = null,
}) => {
  const { user: _user, loading, isAuthenticated } = useAuthState({ requireAuth });
  const navigate = useNavigate();
  const location = useLocation();

  // Handle redirect if authentication is required but user is not authenticated
  useEffect(() => {
    if (!loading && requireAuth && !isAuthenticated) {
      // Store the current location to redirect back after login
      navigate(redirectTo, {
        state: { from: location },
        replace: true,
      });
    }
  }, [loading, isAuthenticated, requireAuth, navigate, redirectTo, location]);

  // Show loading state
  if (loading) {
    return <>{loadingFallback}</>;
  }

  // If authentication is not required or user is authenticated, render children
  if (!requireAuth || isAuthenticated) {
    return <>{children}</>;
  }

  // If we have a custom fallback for unauthenticated state, render it
  if (unauthenticatedFallback) {
    return <>{unauthenticatedFallback}</>;
  }

  // Default: redirect to login (handled by the effect)
  return null;
};

export default ProtectedRoute;

/**
 * Higher-Order Component (HOC) for protecting routes with authentication
 * @param {React.ComponentType} Component - The component to protect
 * @param {object} [options] - Protection options
 * @param {string} [options.redirectTo] - Path to redirect to if not authenticated
 * @param {boolean} [options.requireAuth] - Whether authentication is required
 * @returns {React.ComponentType}
 */
export const withProtectedRoute = (Component, options = {}) => {
  const WrappedComponent = (props) => (
    <ProtectedRoute {...options}>
      <Component {...props} />
    </ProtectedRoute>
  );

  // Copy static properties from the original component
  WrappedComponent.displayName = `withProtectedRoute(${Component.displayName || Component.name || 'Component'})`;
  
  return WrappedComponent;
};
