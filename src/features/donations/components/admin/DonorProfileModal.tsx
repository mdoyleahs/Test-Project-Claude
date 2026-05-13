import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Textarea } from '@/shared/components/ui/textarea';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { 
  User, Mail, Phone, MapPin, Calendar, DollarSign, Tag, 
  Building, Edit, Heart, TrendingUp, Clock, MessageSquare,
  FileText, Gift, CheckCircle, XCircle, Plus, MessageCircle
} from 'lucide-react';
import { Donor, getDonationsByDonor, Donation } from '@/data/mockDonorData';
import { format } from 'date-fns';
import { toast } from '@/shared/hooks/use-toast';

interface Communication {
  id: string;
  type: 'phone' | 'email' | 'text' | 'meeting' | 'other';
  date: string;
  notes: string;
  staffName: string;
}

interface DonorProfileModalProps {
  donor: Donor;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
}

const DonorProfileModal: React.FC<DonorProfileModalProps> = ({
  donor,
  isOpen,
  onClose,
  onEdit
}) => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [communications, setCommunications] = useState<Communication[]>([
    {
      id: '1',
      type: 'email',
      date: new Date().toISOString(),
      notes: 'Sent thank you email for recent donation',
      staffName: 'John Smith'
    },
    {
      id: '2',
      type: 'phone',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Discussed upcoming fundraising gala, donor expressed interest in sponsoring',
      staffName: 'Sarah Johnson'
    }
  ]);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [newCommunication, setNewCommunication] = useState({
    type: 'phone' as 'phone' | 'email' | 'text' | 'meeting' | 'other',
    notes: ''
  });

  useEffect(() => {
    if (isOpen && donor) {
      loadDonations();
    }
  }, [isOpen, donor]);

  const loadDonations = () => {
    const donorDonations = getDonationsByDonor(donor.id);
    setDonations(donorDonations);
  };

  const handleAddCommunication = () => {
    if (!newCommunication.notes.trim()) {
      toast({
        title: "Error",
        description: "Please add notes for the communication",
        variant: "destructive"
      });
      return;
    }

    const communication: Communication = {
      id: Date.now().toString(),
      type: newCommunication.type,
      date: new Date().toISOString(),
      notes: newCommunication.notes,
      staffName: 'Current User' // In production, this would come from auth context
    };

    setCommunications(prev => [communication, ...prev]);
    setNewCommunication({ type: 'phone', notes: '' });
    setShowCommunicationModal(false);
    
    toast({
      title: "Communication Added",
      description: "The communication record has been saved"
    });
  };

  const getCommunicationIcon = (type: string) => {
    switch (type) {
      case 'phone': return Phone;
      case 'email': return Mail;
      case 'text': return MessageCircle;
      case 'meeting': return Calendar;
      default: return MessageSquare;
    }
  };

  const getCommunicationTypeLabel = (type: string) => {
    switch (type) {
      case 'phone': return 'Phone Call';
      case 'email': return 'Email';
      case 'text': return 'Text Message';
      case 'meeting': return 'In-Person Meeting';
      case 'other': return 'Other';
      default: return type;
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'major': return 'text-purple-600 bg-purple-50';
      case 'mid-level': return 'text-blue-600 bg-blue-50';
      case 'regular': return 'text-green-600 bg-green-50';
      case 'first-time': return 'text-yellow-600 bg-yellow-50';
      case 'lapsed': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl">
              {donor.firstName} {donor.lastName}
            </DialogTitle>
            <Button onClick={onEdit} size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="communications">Communications</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[500px] mt-4">
            <TabsContent value="overview" className="space-y-4">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{donor.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{donor.phone}</span>
                    {donor.alternatePhone && (
                      <span className="text-muted-foreground">• Alt: {donor.alternatePhone}</span>
                    )}
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                    <div>
                      <p>{donor.address.street}</p>
                      {donor.address.street2 && <p>{donor.address.street2}</p>}
                      <p>{donor.address.city}, {donor.address.state} {donor.address.zipCode}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Donor Profile */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Donor Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <Badge variant="outline" className="mt-1">
                        {donor.donorType}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Segment</p>
                      <Badge className={`mt-1 ${getSegmentColor(donor.donorSegment)}`}>
                        {donor.donorSegment}
                      </Badge>
                    </div>
                    {donor.occupation && (
                      <div>
                        <p className="text-sm text-muted-foreground">Occupation</p>
                        <p className="font-medium">{donor.occupation}</p>
                      </div>
                    )}
                    {donor.employer && (
                      <div>
                        <p className="text-sm text-muted-foreground">Employer</p>
                        <p className="font-medium">{donor.employer}</p>
                      </div>
                    )}
                    {donor.dateOfBirth && (
                      <div>
                        <p className="text-sm text-muted-foreground">Date of Birth</p>
                        <p className="font-medium">
                          {format(new Date(donor.dateOfBirth), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    )}
                    {donor.maritalStatus && (
                      <div>
                        <p className="text-sm text-muted-foreground">Marital Status</p>
                        <p className="font-medium capitalize">{donor.maritalStatus}</p>
                      </div>
                    )}
                  </div>

                  {donor.tags && donor.tags.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Tags</p>
                      <div className="flex flex-wrap gap-2">
                        {donor.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary">
                            <Tag className="h-3 w-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Giving Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Giving Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Given</p>
                      <p className="text-2xl font-bold">${donor.totalDonated.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Gifts</p>
                      <p className="text-2xl font-bold">{donor.donationCount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Average Gift</p>
                      <p className="text-2xl font-bold">${Math.round(donor.averageDonation).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant={donor.isRecurringDonor ? 'success' : 'outline'} className="mt-1">
                        {donor.isRecurringDonor ? 'Recurring' : 'One-Time'}
                      </Badge>
                    </div>
                  </div>
                  {donor.firstDonationDate && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">First Gift:</span>
                        <span>{format(new Date(donor.firstDonationDate), 'MMM dd, yyyy')}</span>
                      </div>
                      {donor.lastDonationDate && (
                        <div className="flex justify-between text-sm mt-1">
                          <span className="text-muted-foreground">Last Gift:</span>
                          <span>{format(new Date(donor.lastDonationDate), 'MMM dd, yyyy')}</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Communication Preferences */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Communication Preferences</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(donor.communicationPreferences).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2">
                        {value ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="donations" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Donation History</CardTitle>
                  <CardDescription>
                    {donations.length} donations totaling ${donor.totalDonated.toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {donations.slice(0, 10).map(donation => (
                      <div key={donation.id} className="flex items-center justify-between py-3 border-b last:border-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">${donation.amount.toLocaleString()}</span>
                            <Badge variant="outline" className="text-xs">
                              {donation.designation}
                            </Badge>
                            {donation.isRecurring && (
                              <Badge variant="success" className="text-xs">
                                Recurring
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(donation.date), 'MMM dd, yyyy')} • {donation.paymentMethod}
                            {donation.campaign && ` • ${donation.campaign}`}
                          </p>
                        </div>
                        <div className="text-right">
                          {donation.receiptSent && (
                            <Badge variant="outline" className="text-xs">
                              <FileText className="h-3 w-3 mr-1" />
                              Receipt Sent
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    {donations.length === 0 && (
                      <p className="text-center text-muted-foreground py-4">
                        No donation history available
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communications" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Communication History</CardTitle>
                    <CardDescription>Track all interactions with this donor</CardDescription>
                  </div>
                  <Button onClick={() => setShowCommunicationModal(true)} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Communication
                  </Button>
                </CardHeader>
                <CardContent>
                  {communications.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No communications recorded yet</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-3"
                        onClick={() => setShowCommunicationModal(true)}
                      >
                        Add First Communication
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {communications.map((comm) => {
                        const Icon = getCommunicationIcon(comm.type);
                        return (
                          <div key={comm.id} className="flex items-start gap-3 py-3 border-b last:border-0">
                            <Icon className="h-4 w-4 text-muted-foreground mt-1" />
                            <div className="flex-1">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-medium">{getCommunicationTypeLabel(comm.type)}</p>
                                  <p className="text-sm mt-1">{comm.notes}</p>
                                  <p className="text-xs text-muted-foreground mt-2">
                                    {format(new Date(comm.date), 'MMM dd, yyyy h:mm a')} • {comm.staffName}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Notes & Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {donor.notes && (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm">{donor.notes}</p>
                    </div>
                  )}
                  <div className="mt-4 space-y-3">
                    <div className="text-sm">
                      <p className="text-muted-foreground">Profile Created</p>
                      <p>{format(new Date(donor.createdAt), 'MMM dd, yyyy \'at\' h:mm a')}</p>
                    </div>
                    <div className="text-sm">
                      <p className="text-muted-foreground">Last Updated</p>
                      <p>{format(new Date(donor.updatedAt), 'MMM dd, yyyy \'at\' h:mm a')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
      
      {/* Add Communication Modal */}
      <Dialog open={showCommunicationModal} onOpenChange={setShowCommunicationModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Communication</DialogTitle>
            <DialogDescription>
              Record your interaction with {donor.firstName} {donor.lastName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comm-type">Communication Type</Label>
              <Select 
                value={newCommunication.type} 
                onValueChange={(value: any) => setNewCommunication(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger id="comm-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Call
                    </div>
                  </SelectItem>
                  <SelectItem value="email">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </div>
                  </SelectItem>
                  <SelectItem value="text">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Text Message
                    </div>
                  </SelectItem>
                  <SelectItem value="meeting">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      In-Person Meeting
                    </div>
                  </SelectItem>
                  <SelectItem value="other">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Other
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="comm-notes">Notes</Label>
              <Textarea
                id="comm-notes"
                placeholder="Describe the communication and any important details..."
                value={newCommunication.notes}
                onChange={(e) => setNewCommunication(prev => ({ ...prev, notes: e.target.value }))}
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCommunicationModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCommunication}>
              <Plus className="h-4 w-4 mr-2" />
              Add Communication
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default DonorProfileModal;