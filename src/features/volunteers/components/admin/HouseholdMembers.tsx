import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { UserPlus, Users, Calendar, Shield, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface HouseholdMember {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  relationship: 'spouse' | 'child' | 'parent' | 'sibling' | 'other';
  email?: string;
  phone?: string;
  isMinor: boolean;
  waiverStatus?: 'active' | 'expired' | 'pending' | 'none';
  waiverExpiration?: string;
  totalHours?: number;
}

interface HouseholdMembersProps {
  volunteerId: string;
}

export const HouseholdMembers: React.FC<HouseholdMembersProps> = ({ volunteerId }) => {
  const [members, setMembers] = useState<HouseholdMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newMember, setNewMember] = useState<Partial<HouseholdMember>>({
    gender: 'male',
    relationship: 'other',
  });

  useEffect(() => {
    fetchHouseholdMembers();
  }, [volunteerId]);

  const fetchHouseholdMembers = async () => {
    setLoading(true);
    try {
      // Mock data - will be replaced with actual API call
      const mockMembers: HouseholdMember[] = [
        {
          id: '1',
          firstName: 'Jane',
          lastName: 'Doe',
          dateOfBirth: '1987-03-22',
          gender: 'female',
          relationship: 'spouse',
          email: 'jane.doe@example.com',
          phone: '(555) 987-6543',
          isMinor: false,
          waiverStatus: 'active',
          waiverExpiration: '2025-01-15',
          totalHours: 45,
        },
        {
          id: '2',
          firstName: 'Emily',
          lastName: 'Doe',
          dateOfBirth: '2010-08-15',
          gender: 'female',
          relationship: 'child',
          isMinor: true,
          waiverStatus: 'active',
          waiverExpiration: '2025-01-15',
          totalHours: 12,
        },
        {
          id: '3',
          firstName: 'Michael',
          lastName: 'Doe',
          dateOfBirth: '2012-11-30',
          gender: 'male',
          relationship: 'child',
          isMinor: true,
          waiverStatus: 'expired',
          waiverExpiration: '2024-12-31',
          totalHours: 8,
        },
      ];
      setMembers(mockMembers);
    } catch (error) {
      console.error('Error fetching household members:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleAddMember = () => {
    // Handle adding new member - will integrate with API
    console.log('Adding member:', newMember);
    setIsAddDialogOpen(false);
    setNewMember({
      gender: 'male',
      relationship: 'other',
    });
    fetchHouseholdMembers();
  };

  const getWaiverBadge = (status?: string) => {
    if (!status) return <Badge className="bg-gray-100 text-gray-800">None</Badge>;
    
    const variants: Record<string, { className: string; label: string }> = {
      active: { className: 'bg-green-100 text-green-800', label: 'Active' },
      expired: { className: 'bg-red-100 text-red-800', label: 'Expired' },
      pending: { className: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      none: { className: 'bg-gray-100 text-gray-800', label: 'None' },
    };
    const variant = variants[status] || variants.none;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Household Members
          </CardTitle>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Household Member</DialogTitle>
              <DialogDescription>
                Add a new member to this volunteer's household.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={newMember.firstName || ''}
                    onChange={(e) => setNewMember({ ...newMember, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={newMember.lastName || ''}
                    onChange={(e) => setNewMember({ ...newMember, lastName: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={newMember.dateOfBirth || ''}
                    onChange={(e) => setNewMember({ ...newMember, dateOfBirth: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={newMember.gender}
                    onValueChange={(value) => setNewMember({ ...newMember, gender: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="relationship">Relationship</Label>
                <Select
                  value={newMember.relationship}
                  onValueChange={(value) => setNewMember({ ...newMember, relationship: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="spouse">Spouse</SelectItem>
                    <SelectItem value="child">Child</SelectItem>
                    <SelectItem value="parent">Parent</SelectItem>
                    <SelectItem value="sibling">Sibling</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newMember.email || ''}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={newMember.phone || ''}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddMember}>Add Member</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">Loading household members...</div>
        ) : members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No household members added yet
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Relationship</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Waiver Status</TableHead>
                  <TableHead>Total Hours</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {member.firstName} {member.lastName}
                        {member.isMinor && (
                          <Badge variant="secondary" className="text-xs">
                            Minor
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{member.relationship}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {calculateAge(member.dateOfBirth)} years
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {member.email && (
                          <div className="text-sm">{member.email}</div>
                        )}
                        {member.phone && (
                          <div className="text-sm">{member.phone}</div>
                        )}
                        {!member.email && !member.phone && (
                          <span className="text-gray-400">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getWaiverBadge(member.waiverStatus)}
                        {member.waiverExpiration && (
                          <span className="text-xs text-gray-500">
                            {format(new Date(member.waiverExpiration), 'MMM yyyy')}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {member.totalHours ? `${member.totalHours}h` : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};