import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoadingBar } from '../ui/LoadingBar';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    // Short timeout to prevent flash of loading state
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LoadingBar isLoading={true} />;
  }

  // Allow /refills without authentication (no redirect to login)
  const isRefillsPath =
    location.pathname === "/refills" || location.pathname.startsWith("/refills/");
  if (!isAuthenticated && !isRefillsPath) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}