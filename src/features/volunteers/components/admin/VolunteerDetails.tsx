import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { HouseholdMembers } from './HouseholdMembers';
import { 
  User, Mail, Phone, MapPin, Calendar, Clock, Shield, 
  UserCheck, X, Edit, Send, FileText, AlertCircle 
} from 'lucide-react';
import { format } from 'date-fns';

interface VolunteerDetailsProps {
  volunteerId: string;
  onClose: () => void;
}

interface VolunteerFullDetails {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: {
    street: string;
    addressLine2?: string;
    city: string;
    state: string;
    zip: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
    email?: string;
  };
  waiverStatus: 'active' | 'expired' | 'pending' | 'none';
  waiverSignedDate?: string;
  waiverExpiration?: string;
  waiverDocument?: string;
  totalHours: number;
  lastActive?: string;
  status: 'active' | 'inactive' | 'pending';
  registrationDate: string;
  preferredLanguage: string;
  volunteerAvailability: string[];
  interests: string[];
  skills: string[];
  backgroundCheckStatus?: 'cleared' | 'pending' | 'expired' | 'none';
  backgroundCheckDate?: string;
  notes?: string;
}

export const VolunteerDetails: React.FC<VolunteerDetailsProps> = ({ volunteerId, onClose }) => {
  const [volunteer, setVolunteer] = useState<VolunteerFullDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVolunteerDetails();
  }, [volunteerId]);

  const fetchVolunteerDetails = async () => {
    setLoading(true);
    try {
      // Mock data - will be replaced with actual API call
      const mockVolunteer: VolunteerFullDetails = {
        id: volunteerId,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '(555) 123-4567',
        dateOfBirth: '1985-06-15',
        gender: 'Male',
        address: {
          street: '123 Main St',
          addressLine2: 'Apt 4B',
          city: 'Springfield',
          state: 'IL',
          zip: '62701',
        },
        emergencyContact: {
          name: 'Jane Doe',
          phone: '(555) 987-6543',
          relationship: 'Spouse',
          email: 'jane.doe@example.com',
        },
        waiverStatus: 'active',
        waiverSignedDate: '2024-01-15',
        waiverExpiration: '2025-01-15',
        waiverDocument: 'waiver_2024_john_doe.pdf',
        totalHours: 120,
        lastActive: '2025-01-20',
        status: 'active',
        registrationDate: '2023-06-15',
        preferredLanguage: 'English',
        volunteerAvailability: ['Weekends', 'Evenings'],
        interests: ['Food Distribution', 'Community Events', 'Youth Programs'],
        skills: ['First Aid Certified', 'Bilingual (Spanish)', 'CDL License'],
        backgroundCheckStatus: 'cleared',
        backgroundCheckDate: '2024-01-10',
        notes: 'Excellent volunteer, very reliable. Has experience in food service industry.',
      };
      setVolunteer(mockVolunteer);
    } catch (error) {
      console.error('Error fetching volunteer details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <p>Loading volunteer details...</p>
        </CardContent>
      </Card>
    );
  }

  if (!volunteer) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <p>Volunteer not found</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      active: { className: 'bg-green-100 text-green-800', label: 'Active' },
      expired: { className: 'bg-red-100 text-red-800', label: 'Expired' },
      pending: { className: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      cleared: { className: 'bg-green-100 text-green-800', label: 'Cleared' },
      none: { className: 'bg-gray-100 text-gray-800', label: 'None' },
    };
    const variant = variants[status] || variants.none;
    return <Badge className={variant.className}>{variant.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl">
              {volunteer.firstName} {volunteer.lastName}
            </CardTitle>
            <CardDescription>
              Member since {format(new Date(volunteer.registrationDate), 'MMMM yyyy')}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button variant="outline" size="sm">
              <Send className="h-4 w-4 mr-1" />
              Message
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="personal" className="space-y-4">
            <TabsList>
              <TabsTrigger value="personal">Personal Info</TabsTrigger>
              <TabsTrigger value="waiver">Waiver & Documents</TabsTrigger>
              <TabsTrigger value="household">Household</TabsTrigger>
              <TabsTrigger value="availability">Availability & Skills</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Contact Information</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{volunteer.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{volunteer.phone}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                        <div>
                          <p>{volunteer.address.street}</p>
                          {volunteer.address.addressLine2 && <p>{volunteer.address.addressLine2}</p>}
                          <p>{volunteer.address.city}, {volunteer.address.state} {volunteer.address.zip}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Personal Details</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>Born {format(new Date(volunteer.dateOfBirth), 'MMMM d, yyyy')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{volunteer.gender}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Preferred Language:</span>
                        <span>{volunteer.preferredLanguage}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Emergency Contact</h3>
                    <div className="space-y-2">
                      <p className="font-medium">{volunteer.emergencyContact.name}</p>
                      <p className="text-sm text-gray-600">{volunteer.emergencyContact.relationship}</p>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{volunteer.emergencyContact.phone}</span>
                      </div>
                      {volunteer.emergencyContact.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span>{volunteer.emergencyContact.email}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">Volunteer Status</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Status:</span>
                        {getStatusBadge(volunteer.status)}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>Total Hours: {volunteer.totalHours}h</span>
                      </div>
                      {volunteer.lastActive && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Last Active:</span>
                          <span>{format(new Date(volunteer.lastActive), 'MMM d, yyyy')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="waiver" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Liability Waiver
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Status:</span>
                        {getStatusBadge(volunteer.waiverStatus)}
                      </div>
                      {volunteer.waiverSignedDate && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Signed Date:</span>
                          <span>{format(new Date(volunteer.waiverSignedDate), 'MMM d, yyyy')}</span>
                        </div>
                      )}
                      {volunteer.waiverExpiration && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Expiration:</span>
                          <div className="flex items-center gap-1">
                            {new Date(volunteer.waiverExpiration) < new Date() && (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span>{format(new Date(volunteer.waiverExpiration), 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                      )}
                      {volunteer.waiverDocument && (
                        <Button variant="outline" size="sm" className="w-full">
                          <FileText className="h-4 w-4 mr-2" />
                          View Waiver Document
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <UserCheck className="h-5 w-5" />
                      Background Check
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Status:</span>
                        {getStatusBadge(volunteer.backgroundCheckStatus || 'none')}
                      </div>
                      {volunteer.backgroundCheckDate && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Check Date:</span>
                          <span>{format(new Date(volunteer.backgroundCheckDate), 'MMM d, yyyy')}</span>
                        </div>
                      )}
                      <Button variant="outline" size="sm" className="w-full">
                        Request New Check
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="household">
              <HouseholdMembers volunteerId={volunteer.id} />
            </TabsContent>

            <TabsContent value="availability" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Availability</h3>
                  <div className="flex flex-wrap gap-2">
                    {volunteer.volunteerAvailability.map((time) => (
                      <Badge key={time} variant="outline">
                        {time}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-3">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {volunteer.interests.map((interest) => (
                      <Badge key={interest} className="bg-blue-100 text-blue-800">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Skills & Certifications</h3>
                  <div className="flex flex-wrap gap-2">
                    {volunteer.skills.map((skill) => (
                      <Badge key={skill} className="bg-green-100 text-green-800">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Staff Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  {volunteer.notes ? (
                    <p className="text-gray-700">{volunteer.notes}</p>
                  ) : (
                    <p className="text-gray-500 italic">No notes added yet</p>
                  )}
                  <Button variant="outline" className="mt-4">
                    Add Note
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};