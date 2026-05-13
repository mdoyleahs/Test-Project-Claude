import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';
import { Progress } from '@/shared/components/ui/progress';
import { Users, Plus, Settings, Crown, Shield, User } from 'lucide-react';
import { VolunteerGroup } from '../../types';
import { mockVolunteerGroupMembers } from '@/data/mockVolunteer';

interface VolunteerGroupsProps {
  groups: VolunteerGroup[];
  currentUserId: string;
  onCreateGroup: () => void;
}

const VolunteerGroups: React.FC<VolunteerGroupsProps> = ({ 
  groups, 
  currentUserId, 
  onCreateGroup 
}) => {
  // Get user's groups (where they are a member, leader, or coordinator)
  const userGroups = groups.filter(group => {
    const userMembership = mockVolunteerGroupMembers.find(
      member => member.groupId === group.id && member.userId === currentUserId
    );
    return userMembership;
  });

  const getUserRole = (groupId: string) => {
    const membership = mockVolunteerGroupMembers.find(
      member => member.groupId === groupId && member.userId === currentUserId
    );
    return membership?.role || 'member';
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'leader': return Crown;
      case 'coordinator': return Shield;
      default: return User;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'leader': return 'default';
      case 'coordinator': return 'secondary';
      default: return 'outline';
    }
  };

  if (userGroups.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Volunteer Groups</h3>
          <p className="text-muted-foreground mb-6">
            Create or join a volunteer group to coordinate activities with others
          </p>
          <Button onClick={onCreateGroup}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Group
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Your Volunteer Groups</h3>
          <p className="text-sm text-muted-foreground">
            Groups you lead, coordinate, or participate in
          </p>
        </div>
        <Button onClick={onCreateGroup}>
          <Plus className="h-4 w-4 mr-2" />
          Create Group
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {userGroups.map((group) => {
          const userRole = getUserRole(group.id);
          const RoleIcon = getRoleIcon(userRole);
          const groupMembers = mockVolunteerGroupMembers.filter(
            member => member.groupId === group.id && member.status === 'accepted'
          );

          return (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl">{group.name}</CardTitle>
                    <CardDescription className="mt-2">
                      {group.description}
                    </CardDescription>
                  </div>
                  <Badge variant={getRoleColor(userRole)}>
                    <RoleIcon className="h-3 w-3 mr-1" />
                    {userRole}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Group Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {group.totalMembers}
                    </div>
                    <p className="text-muted-foreground">Members</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {group.totalHours}
                    </div>
                    <p className="text-muted-foreground">Total Hours</p>
                  </div>
                </div>

                {/* Recent Members Preview */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Recent Members</h4>
                  <div className="flex -space-x-2">
                    {groupMembers.slice(0, 4).map((member) => (
                      <Avatar key={member.id} className="border-2 border-background h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {member.firstName[0]}{member.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {group.totalMembers > 4 && (
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted border-2 border-background text-xs font-medium">
                        +{group.totalMembers - 4}
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Status */}
                <div className="flex items-center justify-between pt-2">
                  <div className="text-sm text-muted-foreground">
                    Created: {new Date(group.createdDate).toLocaleDateString()}
                  </div>
                  <Badge variant={group.isActive ? "default" : "secondary"}>
                    {group.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {/* Action Button */}
                <Button variant="outline" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Group
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Group Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Group Activity Summary</CardTitle>
          <CardDescription>Your participation across all volunteer groups</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {userGroups.length}
              </div>
              <p className="text-sm text-muted-foreground">Groups Joined</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {userGroups.reduce((sum, group) => sum + group.totalHours, 0)}
              </div>
              <p className="text-sm text-muted-foreground">Combined Hours</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {userGroups.filter(group => getUserRole(group.id) === 'leader').length}
              </div>
              <p className="text-sm text-muted-foreground">Groups Led</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VolunteerGroups;