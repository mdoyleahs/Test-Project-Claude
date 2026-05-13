import { useAuth } from '@/app/providers/AuthContext';

type Role = 'user' | 'volunteer' | 'staff' | 'admin' | 'super_admin';

/**
 * Custom hook for role-based access control
 * 
 * @example
 * const { hasRole, hasMinimumRole, isAdmin, isSuperAdmin } = useRole();
 * 
 * if (hasMinimumRole('staff')) {
 *   // Show staff features
 * }
 */
export function useRole() {
  const { user, isAdmin } = useAuth();

  const roleHierarchy: Record<Role, number> = {
    'user': 1,
    'volunteer': 2,
    'staff': 3,
    'admin': 4,
    'super_admin': 5
  };

  /**
   * Check if user has a specific role
   */
  const hasRole = (role: Role): boolean => {
    if (!user) return false;
    return user.role === role;
  };

  /**
   * Check if user has at least the specified role level
   */
  const hasMinimumRole = (minimumRole: Role): boolean => {
    if (!user) return false;
    
    const userRole = user.role as Role;
    const userLevel = roleHierarchy[userRole] || 0;
    const requiredLevel = roleHierarchy[minimumRole] || 0;
    
    return userLevel >= requiredLevel;
  };

  /**
   * Check if user has one of the specified roles
   */
  const hasAnyRole = (roles: Role[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role as Role);
  };

  /**
   * Get the user's role level
   */
  const getRoleLevel = (): number => {
    if (!user) return 0;
    return roleHierarchy[user.role as Role] || 0;
  };

  /**
   * Check if user is a super admin
   */
  const isSuperAdmin = (): boolean => {
    return hasRole('super_admin');
  };

  /**
   * Check if user is staff or higher
   */
  const isStaff = (): boolean => {
    return hasMinimumRole('staff');
  };

  /**
   * Check if user is volunteer or higher
   */
  const isVolunteer = (): boolean => {
    return hasMinimumRole('volunteer');
  };

  return {
    hasRole,
    hasMinimumRole,
    hasAnyRole,
    getRoleLevel,
    isAdmin,
    isSuperAdmin,
    isStaff,
    isVolunteer,
    userRole: user?.role as Role | undefined
  };
}