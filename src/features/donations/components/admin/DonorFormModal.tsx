import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { Switch } from '@/shared/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Badge } from '@/shared/components/ui/badge';
import { X } from 'lucide-react';
import { Donor, createDonor, updateDonor } from '@/data/mockDonorData';
import { toast } from '@/shared/hooks/use-toast';

interface DonorFormModalProps {
  donor: Donor | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const DonorFormModal: React.FC<DonorFormModalProps> = ({
  donor,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Partial<Donor>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    address: {
      street: '',
      street2: '',
      city: '',
      state: '',
      zipCode: ''
    },
    dateOfBirth: '',
    gender: undefined,
    maritalStatus: undefined,
    occupation: '',
    employer: '',
    donorType: 'individual',
    donorSegment: 'prospective',
    communicationPreferences: {
      email: true,
      phone: false,
      mail: false,
      sms: false,
      newsletter: true,
      annualReport: false
    },
    tags: [],
    notes: '',
    totalDonated: 0,
    donationCount: 0,
    averageDonation: 0,
    isRecurringDonor: false
  });

  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (donor) {
      setFormData(donor);
    } else {
      // Reset form for new donor
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        alternatePhone: '',
        address: {
          street: '',
          street2: '',
          city: '',
          state: '',
          zipCode: ''
        },
        dateOfBirth: '',
        gender: undefined,
        maritalStatus: undefined,
        occupation: '',
        employer: '',
        donorType: 'individual',
        donorSegment: 'prospective',
        communicationPreferences: {
          email: true,
          phone: false,
          mail: false,
          sms: false,
          newsletter: true,
          annualReport: false
        },
        tags: [],
        notes: '',
        totalDonated: 0,
        donationCount: 0,
        averageDonation: 0,
        isRecurringDonor: false
      });
    }
  }, [donor, isOpen]);

  const handleSubmit = () => {
    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    if (donor) {
      // Update existing donor
      updateDonor(donor.id, formData);
      toast({
        title: 'Donor Updated',
        description: `${formData.firstName} ${formData.lastName}'s profile has been updated.`
      });
    } else {
      // Create new donor
      createDonor(formData as Omit<Donor, 'id' | 'createdAt' | 'updatedAt'>);
      toast({
        title: 'Donor Created',
        description: `${formData.firstName} ${formData.lastName} has been added to the database.`
      });
    }

    onSave();
  };

  const handleAddTag = () => {
    if (newTag && formData.tags && !formData.tags.includes(newTag)) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag]
      });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(tag => tag !== tagToRemove)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {donor ? 'Edit Donor' : 'Add New Donor'}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="donorType">Donor Type</Label>
                <Select
                  value={formData.donorType}
                  onValueChange={(value) => setFormData({ ...formData, donorType: value as Donor['donorType'] })}
                >
                  <SelectTrigger id="donorType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">Individual</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                    <SelectItem value="foundation">Foundation</SelectItem>
                    <SelectItem value="church">Church</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="donorSegment">Segment</Label>
                <Select
                  value={formData.donorSegment}
                  onValueChange={(value) => setFormData({ ...formData, donorSegment: value as Donor['donorSegment'] })}
                >
                  <SelectTrigger id="donorSegment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="major">Major Donor</SelectItem>
                    <SelectItem value="mid-level">Mid-Level</SelectItem>
                    <SelectItem value="regular">Regular</SelectItem>
                    <SelectItem value="first-time">First-Time</SelectItem>
                    <SelectItem value="lapsed">Lapsed</SelectItem>
                    <SelectItem value="prospective">Prospective</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value as Donor['gender'] })}
                >
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="maritalStatus">Marital Status</Label>
                <Select
                  value={formData.maritalStatus}
                  onValueChange={(value) => setFormData({ ...formData, maritalStatus: value as Donor['maritalStatus'] })}
                >
                  <SelectTrigger id="maritalStatus">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="occupation">Occupation</Label>
                <Input
                  id="occupation"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="employer">Employer</Label>
              <Input
                id="employer"
                value={formData.employer}
                onChange={(e) => setFormData({ ...formData, employer: e.target.value })}
              />
            </div>
          </TabsContent>

          <TabsContent value="contact" className="space-y-4 mt-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Primary Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="alternatePhone">Alternate Phone</Label>
                <Input
                  id="alternatePhone"
                  type="tel"
                  value={formData.alternatePhone}
                  onChange={(e) => setFormData({ ...formData, alternatePhone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Address</h4>
              <div>
                <Label htmlFor="street">Street Address</Label>
                <Input
                  id="street"
                  value={formData.address?.street}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address!, street: e.target.value }
                  })}
                />
              </div>
              <div>
                <Label htmlFor="street2">Address Line 2</Label>
                <Input
                  id="street2"
                  value={formData.address?.street2}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address!, street2: e.target.value }
                  })}
                />
              </div>
              <div className="grid grid-cols-6 gap-4">
                <div className="col-span-3">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.address?.city}
                    onChange={(e) => setFormData({
                      ...formData,
                      address: { ...formData.address!, city: e.target.value }
                    })}
                  />
                </div>
                <div className="col-span-1">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.address?.state}
                    maxLength={2}
                    onChange={(e) => setFormData({
                      ...formData,
                      address: { ...formData.address!, state: e.target.value }
                    })}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    value={formData.address?.zipCode}
                    maxLength={5}
                    onChange={(e) => setFormData({
                      ...formData,
                      address: { ...formData.address!, zipCode: e.target.value }
                    })}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-4 mt-4">
            <div>
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="tags"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                />
                <Button type="button" onClick={handleAddTag}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags?.map((tag, index) => (
                  <Badge key={index} variant="secondary">
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                placeholder="Add any notes about this donor..."
              />
            </div>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-4 mt-4">
            <h4 className="text-sm font-semibold">Communication Preferences</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-email">Email Communications</Label>
                <Switch
                  id="pref-email"
                  checked={formData.communicationPreferences?.email}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      email: checked
                    }
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-phone">Phone Calls</Label>
                <Switch
                  id="pref-phone"
                  checked={formData.communicationPreferences?.phone}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      phone: checked
                    }
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-mail">Postal Mail</Label>
                <Switch
                  id="pref-mail"
                  checked={formData.communicationPreferences?.mail}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      mail: checked
                    }
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-sms">SMS/Text Messages</Label>
                <Switch
                  id="pref-sms"
                  checked={formData.communicationPreferences?.sms}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      sms: checked
                    }
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-newsletter">Newsletter</Label>
                <Switch
                  id="pref-newsletter"
                  checked={formData.communicationPreferences?.newsletter}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      newsletter: checked
                    }
                  })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pref-annual">Annual Report</Label>
                <Switch
                  id="pref-annual"
                  checked={formData.communicationPreferences?.annualReport}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    communicationPreferences: {
                      ...formData.communicationPreferences!,
                      annualReport: checked
                    }
                  })}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {donor ? 'Update Donor' : 'Create Donor'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DonorFormModal;