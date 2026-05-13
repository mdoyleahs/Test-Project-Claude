import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/shared/components/ui/alert-dialog';
import { Plus, Users, Trash2 } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';

interface VolunteerGroup {
  id: string;
  name: string;
  description: string;
  leaderId: string;
  memberIds: string[];
  createdDate: string;
}

interface SimpleVolunteerGroupsProps {
  currentUserId: string;
  onCreateGroup: () => void;
}

const SimpleVolunteerGroups: React.FC<SimpleVolunteerGroupsProps> = ({ 
  currentUserId, 
  onCreateGroup 
}) => {
  const { toast } = useToast();
  
  // Simple mock groups for demo
  const [groups, setGroups] = useState<VolunteerGroup[]>([
    {
      id: 'group-1',
      name: 'Food Distribution Team',
      description: 'Monthly food distribution volunteers',
      leaderId: currentUserId,
      memberIds: [currentUserId, 'user-2', 'user-3'],
      createdDate: '2024-01-15'
    }
  ]);

  const userGroups = groups.filter(group => group.leaderId === currentUserId);

  const handleDeleteGroup = async (groupId: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setGroups(prev => prev.filter(group => group.id !== groupId));
      
      toast({
        title: "Group Deleted",
        description: "The volunteer group has been deleted successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete group. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Volunteer Groups</h3>
          <p className="text-sm text-muted-foreground">
            Create and manage your volunteer groups
          </p>
        </div>
        <Button onClick={onCreateGroup}>
          <Plus className="h-4 w-4 mr-2" />
          Create Group
        </Button>
      </div>

      {userGroups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Groups Yet</h3>
            <p className="text-muted-foreground mb-6">
              You haven't created any volunteer groups yet.
            </p>
            <Button onClick={onCreateGroup}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Group
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {userGroups.map((group) => (
            <Card key={group.id}>
              <CardHeader>
                <div>
                  <CardTitle>{group.name}</CardTitle>
                  <CardDescription>{group.description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Created: {new Date(group.createdDate).toLocaleDateString()}
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Group</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{group.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDeleteGroup(group.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete Group
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimpleVolunteerGroups;