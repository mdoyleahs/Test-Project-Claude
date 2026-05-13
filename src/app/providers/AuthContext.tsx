/**
 * Django Authentication Context
 * Manages authentication state using JWT tokens
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '@/shared/lib/api-client';
import { User } from '@/types';
import { tokenManager } from '@/shared/utils/tokenManager';

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  profileComplete: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (userData: Partial<User> & { password?: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  checkProfileCompletion: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);

  /**
   * Convert Django user to app User type
   */
  const convertDjangoUser = (djangoUser: any): User => {
    return {
      id: djangoUser.id.toString(),
      firstName: djangoUser.first_name || '',
      lastName: djangoUser.last_name || '',
      email: djangoUser.email || '',
      phone: djangoUser.profile?.person?.phone || '',
      dateOfBirth: djangoUser.profile?.person?.date_of_birth || '',
      gender: djangoUser.profile?.person?.gender || '',
      address: {
        street: djangoUser.profile?.address?.street || '',
        city: djangoUser.profile?.address?.city || '',
        state: djangoUser.profile?.address?.state || '',
        zip: djangoUser.profile?.address?.zip || ''
      },
      preferredLanguage: djangoUser.profile?.preferred_language || 'english',
      // Include nested profile structure as-is from Django
      profile: djangoUser.profile,
      emergencyContact: {
        name: djangoUser.profile?.emergency_contact_name || '',
        phone: djangoUser.profile?.emergency_contact_phone || '',
        relationship: djangoUser.profile?.emergency_contact_relationship || ''
      },
      volunteerAvailability: djangoUser.profile?.volunteer_availability || [],
      role: djangoUser.is_staff ? 'admin' : 'user',
      waiverSigned: djangoUser.profile?.waiver_signed || false,
      waiverSignedDate: djangoUser.profile?.waiver_signed_date || '',
      waiverExpiration: djangoUser.profile?.waiver_expiration || ''
    };
  };

  /**
   * Check authentication status on mount
   */
  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);

      // Check if we have tokens
      if (!tokenManager.hasTokens()) {
        setUser(null);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setProfileComplete(false);
        return;
      }

      // Check if token is expired and try to refresh
      const token = tokenManager.getAccessToken();
      if (token && tokenManager.isTokenExpired(token)) {
        const newToken = await tokenManager.refreshAccessToken();
        if (!newToken) {
          tokenManager.clearTokens();
          setUser(null);
          setIsAuthenticated(false);
          setIsAdmin(false);
          setProfileComplete(false);
          return;
        }
      }

      // Get user data from stored token data or make API call
      const userData = tokenManager.getUserData();
      if (userData) {
        // Check roles from token
        const roles = tokenManager.getRoles();
        const isStaff = userData.is_staff || roles.includes('admin') || roles.includes('staff');

        // Create user from stored data
        const appUser: User = {
          id: userData.id,
          firstName: userData.first_name || '',
          lastName: userData.last_name || '',
          email: userData.email || '',
          phone: '',
          dateOfBirth: '',
          gender: '',
          address: {
            street: '',
            city: '',
            state: '',
            zip: '',
            country: 'United States'
          },
          emergencyContact: {
            name: '',
            phone: '',
            relationship: ''
          },
          volunteerAvailability: [],
          role: isStaff ? 'admin' : 'user'
        };
        setUser(appUser);
        setIsAuthenticated(true);
        setIsAdmin(isStaff);

        // Check profile completion
        const response = await authAPI.checkProfileCompletion();
        setProfileComplete(response.profileComplete || false);
      } else {
        // No user data stored, clear everything
        tokenManager.clearTokens();
        setUser(null);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setProfileComplete(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      tokenManager.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
      setProfileComplete(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Check profile completion status
   */
  const checkProfileCompletion = useCallback(async (): Promise<boolean> => {
    try {
      const response = await authAPI.checkProfileCompletion();
      setProfileComplete(response.profileComplete);
      return response.profileComplete;
    } catch (error) {
      console.error('Profile completion check failed:', error);
      return false;
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /**
   * Global redirect for incomplete profiles
   * If user is authenticated but profile is incomplete, redirect to complete-profile
   */
  useEffect(() => {
    if (isAuthenticated && !profileComplete && !isLoading) {
      // Only redirect if not already on the complete-profile page
      if (location.pathname !== '/complete-profile') {
        console.log('[AuthContext] Profile incomplete, redirecting to /complete-profile');
        navigate('/complete-profile');
      }
    }
  }, [isAuthenticated, profileComplete, isLoading, location.pathname, navigate]);

  /**
   * Login with email and password
   */
  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      // Call JWT token endpoint
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/auth/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Login failed with status:', response.status, errorData);

        // Handle specific error cases
        if (response.status === 401) {
          return {
            success: false,
            error: errorData.detail || 'Invalid email or password. Please check your credentials and try again.'
          };
        } else if (response.status === 400) {
          return {
            success: false,
            error: 'Please provide both email and password.'
          };
        } else if (response.status >= 500) {
          return {
            success: false,
            error: 'Server error. Please try again later.'
          };
        }

        return {
          success: false,
          error: 'Login failed. Please try again.'
        };
      }

      const data = await response.json();

      // Store tokens
      tokenManager.setTokens({
        access: data.access,
        refresh: data.refresh,
        user: data.user
      });

      // Set user state
      if (data.user) {
        const appUser: User = {
          id: data.user.id,
          firstName: data.user.first_name || '',
          lastName: data.user.last_name || '',
          email: data.user.email || '',
          phone: '',
          dateOfBirth: '',
          gender: '',
          address: {
            street: '',
            city: '',
            state: '',
            zip: '',
            country: 'United States'
          },
          emergencyContact: {
            name: '',
            phone: '',
            relationship: ''
          },
          volunteerAvailability: [],
          role: data.user.is_staff ? 'admin' : 'user'
        };
        setUser(appUser);
        setIsAuthenticated(true);

        // Check admin status from both token roles and is_staff field
        const roles = tokenManager.getRoles();
        setIsAdmin(data.user.is_staff || roles.includes('admin') || roles.includes('staff'));

        // Check profile completion after login
        await checkProfileCompletion();

        return { success: true };
      }
      return {
        success: false,
        error: 'Invalid server response. Please try again.'
      };
    } catch (error: any) {
      console.error('Login failed:', error);
      return {
        success: false,
        error: error.message || 'Network error. Please check your connection and try again.'
      };
    }
  };

  /**
   * Register a new user
   */
  const register = async (userData: Partial<User> & { password?: string }): Promise<boolean> => {
    try {
      const registrationPayload = {
        email: userData.email || '',
        password: userData.password || '',
        first_name: userData.firstName || '',
        last_name: userData.lastName || ''
      };

      // Log what we're sending for debugging
      console.log('Registration payload:', registrationPayload);

      const response = await authAPI.register(registrationPayload);

      if (response.user) {
        const appUser = convertDjangoUser(response.user);
        setUser(appUser);
        setIsAuthenticated(true);
        setIsAdmin(response.user.is_staff || false);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Registration failed:', error);
      return false;
    }
  };

  /**
   * Logout the current user
   */
  const logout = async () => {
    try {
      // Call JWT logout endpoint if we have a token
      const token = tokenManager.getAccessToken();
      if (token) {
        await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/auth/jwt-logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
        });
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with local cleanup even if API call fails
    } finally {
      // Clear tokens and state
      tokenManager.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
      setProfileComplete(false);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    profileComplete,
    login,
    register,
    logout,
    checkAuth,
    checkProfileCompletion
  };

  // Show a loading screen while checking auth state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}