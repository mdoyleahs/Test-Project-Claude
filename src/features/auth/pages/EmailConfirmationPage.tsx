import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/shared/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Loader2 } from 'lucide-react';

const EmailConfirmationPage = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        console.log('EmailConfirmation: Starting confirmation process');
        console.log('Full URL:', window.location.href);
        console.log('Search:', window.location.search);

        // Wait a moment for processing
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Get the confirmation token from URL params
        const searchParams = new URLSearchParams(window.location.search);
        const token = searchParams.get('token');

        console.log('Confirmation token:', token);

        if (token) {
          // In a Django setup, you would verify the token with the backend
          // For now, we'll simulate success
          console.log('EmailConfirmation: Token found, confirming email');

          setStatus('success');
          setMessage('Your email has been confirmed successfully!');

          toast({
            title: "Email Confirmed",
            description: "Your email has been confirmed. Redirecting to login...",
          });

          // Redirect to login after 2 seconds
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        } else {
          throw new Error('No confirmation token found');
        }
      } catch (error) {
        console.error('EmailConfirmation: Error during confirmation:', error);
        setStatus('error');
        setMessage('There was an error confirming your email. Please try again or contact support.');

        toast({
          title: "Confirmation Error",
          description: "Failed to confirm email. Please try again.",
          variant: "destructive",
        });
      }
    };

    handleEmailConfirmation();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            Email Confirmation
          </CardTitle>
          <CardDescription className="text-center">
            {status === 'loading' && 'Processing your email confirmation...'}
            {status === 'success' && 'Success!'}
            {status === 'error' && 'Confirmation Failed'}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {status === 'loading' && (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-gray-600">Please wait while we confirm your email address...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <div className="text-green-600">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-600">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to login...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <div className="text-red-600">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-600">{message}</p>
              <button
                onClick={() => navigate('/login')}
                className="text-primary hover:underline text-sm"
              >
                Return to Login
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailConfirmationPage;