import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const ConfirmationHandler = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check if the current URL has email confirmation parameters
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const searchParams = new URLSearchParams(window.location.search);
    
    const hasConfirmationParams = 
      hashParams.get('access_token') || 
      searchParams.get('access_token') ||
      hashParams.get('type') === 'signup' || 
      hashParams.get('type') === 'email_confirmation' ||
      hashParams.get('type') === 'recovery' ||
      searchParams.get('type') === 'signup' ||
      searchParams.get('type') === 'email_confirmation';

    // Only redirect if we're not already on the confirmation page
    if (hasConfirmationParams && location.pathname !== '/auth/confirm') {
      console.log('Email confirmation detected, redirecting to handler...');
      // Preserve both hash and search parameters when navigating
      navigate('/auth/confirm' + window.location.hash + window.location.search);
    }
  }, [navigate, location]);

  return <>{children}</>;
};