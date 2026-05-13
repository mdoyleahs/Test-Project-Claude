import React from 'react';
import { useAuth } from '@/app/providers/AuthContext';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: Array<'user' | 'volunteer' | 'staff' | 'admin' | 'super_admin'>;
  minimumRole?: 'user' | 'volunteer' | 'staff' | 'admin' | 'super_admin';
  fallback?: React.ReactNode;
}

/**
 * RoleGuard component to conditionally render children based on user role
 * 
 * @example
 * // Only show for admins and super_admins
 * <RoleGuard minimumRole="admin">
 *   <AdminPanel />
 * </RoleGuard>
 * 
 * @example
 * // Only show for specific roles
 * <RoleGuard allowedRoles={['staff', 'admin']}>
 *   <StaffDashboard />
 * </RoleGuard>
 */
export function RoleGuard({ 
  children, 
  allowedRoles, 
  minimumRole,
  fallback = null 
}: RoleGuardProps) {
  const { user } = useAuth();

  // If no user, don't show the content
  if (!user) {
    return <>{fallback}</>;
  }

  const userRole = user.role as 'user' | 'volunteer' | 'staff' | 'admin' | 'super_admin';

  // Check if user has one of the allowed roles
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(userRole)) {
      return <>{fallback}</>;
    }
  }

  // Check if user meets minimum role requirement
  if (minimumRole) {
    const roleHierarchy = {
      'user': 1,
      'volunteer': 2,
      'staff': 3,
      'admin': 4,
      'super_admin': 5
    };

    const userRoleLevel = roleHierarchy[userRole] || 0;
    const minimumRoleLevel = roleHierarchy[minimumRole] || 0;

    if (userRoleLevel < minimumRoleLevel) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}