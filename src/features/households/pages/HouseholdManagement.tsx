/**
 * Household Management Page
 */

import { useState } from 'react';
import { Users, UserPlus } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useMyHouseholdMembers } from '../hooks/useHouseholds';
import { AddSpouseModal } from '../components/AddSpouseModal';
import { AddChildModal } from '../components/AddChildModal';
import type { HouseholdMember } from '../types';

export function HouseholdManagement() {
  const [spouseModalOpen, setSpouseModalOpen] = useState(false);
  const [childModalOpen, setChildModalOpen] = useState(false);

  const { data: members, isLoading, error } = useMyHouseholdMembers();

  // Separate members by relationship
  const spouse = members?.find((m) => m.relationship === 'spouse');
  const children = members?.filter((m) => m.relationship === 'child') || [];

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatGender = (gender?: string) => {
    if (!gender) return 'N/A';
    return gender.charAt(0).toUpperCase() + gender.slice(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading household...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-red-800">
          Failed to load household members. Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b pb-4">
        <h1 className="text-3xl font-bold">My Household</h1>
        <p className="text-muted-foreground mt-2">
          Manage your household members. Add your spouse or children to your household.
        </p>
      </div>

      {/* Spouse Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Spouse
          </h2>
          {!spouse && (
            <Button onClick={() => setSpouseModalOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Spouse
            </Button>
          )}
        </div>

        {spouse ? (
          <div className="rounded-lg border bg-card p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Name</p>
                <p className="text-lg">{spouse.person_name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Relationship</p>
                <p className="text-lg capitalize">{spouse.relationship}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed bg-muted/50 p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground mb-4">No spouse added yet</p>
            <Button onClick={() => setSpouseModalOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Spouse
            </Button>
          </div>
        )}
      </div>

      {/* Children Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Users className="h-6 w-6" />
            Children
          </h2>
          <Button onClick={() => setChildModalOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Child
          </Button>
        </div>

        {children.length > 0 ? (
          <div className="space-y-3">
            {children.map((child) => (
              <div key={child.id} className="rounded-lg border bg-card p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                    <p className="text-lg">{child.person_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Relationship</p>
                    <p className="text-lg capitalize">{child.relationship}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                    <p className="text-lg">{child.is_minor ? 'Minor' : 'Adult'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed bg-muted/50 p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground mb-4">No children added yet</p>
            <Button onClick={() => setChildModalOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Child
            </Button>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddSpouseModal
        open={spouseModalOpen}
        onOpenChange={setSpouseModalOpen}
        onSuccess={() => {
          // Success message can be shown here via toast
        }}
      />

      <AddChildModal
        open={childModalOpen}
        onOpenChange={setChildModalOpen}
        onSuccess={() => {
          // Success message can be shown here via toast
        }}
      />
    </div>
  );
}
