import { mockAuthService } from './mockAuth';

interface ProfileCompletionData {
  userId?: string;
  firstName?: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth: string;
  gender: string;
  address: {
    street: string;
    addressLine2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  preferredLanguage: string;
  emergencyContact: {
    name: string;
    phone: string;
    email?: string;
    relationship: string;
  };
  hasVolunteeredBefore: string;
  volunteerAvailability: string[];
  volunteerFrequency: string;
  languagesSpoken: string[];
  communicationPreferences: string[];
  additionalNotes?: string;
}

class ProfileService {
  async completeProfile(data: ProfileCompletionData): Promise<boolean> {
    try {
      // In mock mode, just simulate successful completion
      if (process.env.NODE_ENV === 'development') {
        console.log('Mock: Completing profile with data:', data);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Store in localStorage for mock persistence
        const existingProfiles = JSON.parse(localStorage.getItem('mockProfiles') || '{}');
        existingProfiles[data.userId || 'mock-user'] = {
          ...data,
          profileComplete: true,
          updatedAt: new Date().toISOString()
        };
        localStorage.setItem('mockProfiles', JSON.stringify(existingProfiles));
        
        // Update mock user role to 'user' instead of 'pending_user'
        const mockRoles = JSON.parse(localStorage.getItem('mockUserRoles') || '{}');
        mockRoles[data.userId || 'mock-user'] = 'user';
        localStorage.setItem('mockUserRoles', JSON.stringify(mockRoles));
        
        // Also update via mockAuthService for consistency
        if (data.userId) {
          await mockAuthService.updateUserRole(data.userId, 'user');
        }
        
        return true;
      }

      // Production mode - update Supabase
      const { data: session } = await mockDb.auth.getSession();
      if (!session?.session?.user) {
        console.error('No authenticated user found');
        return false;
      }

      const userId = session.session.user.id;

      // Update user_app_roles table to change role from 'pending_user' to 'user'
      const { error: roleError } = await mockDb
        .from('user_app_roles')
        .update({ 
          role: 'user',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('role', 'pending_user');

      if (roleError) {
        console.error('Error updating user role:', roleError);
        return false;
      }

      // Here you would also update the profile, person, address, and emergency_contacts tables
      // For now, we're just updating the role as specified in the requirements
      
      console.log('Profile completed successfully for user:', userId);
      return true;

    } catch (error) {
      console.error('Error completing profile:', error);
      return false;
    }
  }

  async checkProfileCompletion(userId: string): Promise<boolean> {
    // This method checks the role - kept for backward compatibility
    try {
      // In mock mode, check localStorage
      if (process.env.NODE_ENV === 'development') {
        const mockProfiles = JSON.parse(localStorage.getItem('mockProfiles') || '{}');
        return mockProfiles[userId]?.profileComplete || false;
      }

      // Production mode - check Supabase
      const { data, error } = await mockDb
        .from('user_app_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error checking profile completion:', error);
        return false;
      }

      // If role is not 'pending_user', profile is complete
      return data?.role !== 'pending_user';

    } catch (error) {
      console.error('Error checking profile completion:', error);
      return false;
    }
  }

  async isProfileComplete(userId: string): Promise<boolean> {
    // This method checks the profiles table's profile_complete field
    try {
      // In mock mode, check localStorage
      if (process.env.NODE_ENV === 'development') {
        const mockProfiles = JSON.parse(localStorage.getItem('mockProfiles') || '{}');
        return mockProfiles[userId]?.profileComplete || false;
      }

      // Production mode - check the profiles table
      const { data, error } = await mockDb
        .from('profiles')
        .select('profile_complete')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No profile found means profile is not complete
          return false;
        }
        console.error('Error checking profile completion status:', error);
        return false;
      }

      return data?.profile_complete === true;

    } catch (error) {
      console.error('Error checking profile completion status:', error);
      return false;
    }
  }

  async getUserRole(userId: string): Promise<string> {
    try {
      // In mock mode, return from localStorage
      if (process.env.NODE_ENV === 'development') {
        const mockRoles = JSON.parse(localStorage.getItem('mockUserRoles') || '{}');
        const role = mockRoles[userId] || 'pending_user';
        console.log(`[profileService.getUserRole] Mock mode - User ${userId} has role: ${role}`);
        return role;
      }

      // Production mode - check Supabase
      const { data, error } = await mockDb
        .from('user_app_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('is_active', true)  // Only get active roles
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No role found - new user
          console.log(`[profileService.getUserRole] No role found for user ${userId}, defaulting to pending_user`);
          return 'pending_user';
        }
        console.error('[profileService.getUserRole] Error fetching user role:', error);
        return 'pending_user';
      }

      const role = data?.role || 'pending_user';
      console.log(`[profileService.getUserRole] Supabase - User ${userId} has role: ${role}`);
      return role;

    } catch (error) {
      console.error('[profileService.getUserRole] Unexpected error:', error);
      return 'pending_user';
    }
  }
}

export const profileService = new ProfileService();