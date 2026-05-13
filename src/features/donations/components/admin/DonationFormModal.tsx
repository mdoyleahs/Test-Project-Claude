import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { Switch } from '@/shared/components/ui/switch';
import { Calendar } from '@/shared/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar as CalendarIcon, Search, X } from 'lucide-react';
import { format } from 'date-fns';
import { Donation, Donor, Campaign, mockDonors as donors, mockCampaigns as campaigns } from '@/data/mockDonorData';

interface DonationFormModalProps {
  donation?: Donation | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (donation: Partial<Donation>) => void;
  preSelectedDonor?: string;
}

const DonationFormModal: React.FC<DonationFormModalProps> = ({
  donation,
  isOpen,
  onClose,
  onSave,
  preSelectedDonor
}) => {
  const [formData, setFormData] = useState<Partial<Donation>>({
    donorId: preSelectedDonor || '',
    amount: 0,
    date: new Date().toISOString(),
    paymentMethod: 'credit-card',
    designation: 'general-fund',
    isRecurring: false,
    status: 'completed',
    receiptSent: false,
    notes: ''
  });

  const [donorSearch, setDonorSearch] = useState('');
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [showDonorSearch, setShowDonorSearch] = useState(false);
  const [date, setDate] = useState<Date>(new Date());

  useEffect(() => {
    if (donation) {
      setFormData(donation);
      setDate(new Date(donation.date));
      const donor = donors.find(d => d.id === donation.donorId);
      if (donor) {
        setSelectedDonor(donor);
        setDonorSearch(`${donor.firstName} ${donor.lastName}`);
      }
    } else if (preSelectedDonor) {
      const donor = donors.find(d => d.id === preSelectedDonor);
      if (donor) {
        setSelectedDonor(donor);
        setDonorSearch(`${donor.firstName} ${donor.lastName}`);
        setFormData(prev => ({ ...prev, donorId: preSelectedDonor }));
      }
    }
  }, [donation, preSelectedDonor]);

  const handleSave = () => {
    if (!formData.donorId || !formData.amount) {
      return;
    }

    onSave({
      ...formData,
      date: date.toISOString()
    });
    onClose();
  };

  const handleDonorSelect = (donor: Donor) => {
    setSelectedDonor(donor);
    setDonorSearch(`${donor.firstName} ${donor.lastName}`);
    setFormData(prev => ({ ...prev, donorId: donor.id }));
    setShowDonorSearch(false);
  };

  const filteredDonors = donors.filter(donor => {
    const searchTerm = donorSearch.toLowerCase();
    return (
      donor.firstName.toLowerCase().includes(searchTerm) ||
      donor.lastName.toLowerCase().includes(searchTerm) ||
      donor.email.toLowerCase().includes(searchTerm)
    );
  });

  const paymentMethods = [
    { value: 'credit-card', label: 'Credit Card' },
    { value: 'debit-card', label: 'Debit Card' },
    { value: 'bank-transfer', label: 'Bank Transfer' },
    { value: 'check', label: 'Check' },
    { value: 'cash', label: 'Cash' },
    { value: 'paypal', label: 'PayPal' },
    { value: 'other', label: 'Other' }
  ];

  const designations = [
    { value: 'general-fund', label: 'General Fund' },
    { value: 'building-fund', label: 'Building Fund' },
    { value: 'missions', label: 'Missions' },
    { value: 'youth-ministry', label: 'Youth Ministry' },
    { value: 'food-pantry', label: 'Food Pantry' },
    { value: 'clothing-pantry', label: 'Clothing Pantry' },
    { value: 'special-project', label: 'Special Project' },
    { value: 'other', label: 'Other' }
  ];

  const statuses = [
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' }
  ];

  const recurringFrequencies = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annually', label: 'Annually' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {donation ? 'Edit Donation' : 'Record New Donation'}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-4">
            {/* Donor Selection */}
            <div className="space-y-2">
              <Label htmlFor="donor">Donor *</Label>
              <div className="relative">
                <div className="flex gap-2">
                  <Input
                    id="donor"
                    value={donorSearch}
                    onChange={(e) => {
                      setDonorSearch(e.target.value);
                      setShowDonorSearch(true);
                    }}
                    onFocus={() => setShowDonorSearch(true)}
                    placeholder="Search for donor..."
                    disabled={!!preSelectedDonor}
                  />
                  {selectedDonor && !preSelectedDonor && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedDonor(null);
                        setDonorSearch('');
                        setFormData(prev => ({ ...prev, donorId: '' }));
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                
                {showDonorSearch && !preSelectedDonor && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg z-50 max-h-48 overflow-y-auto">
                    {filteredDonors.slice(0, 5).map(donor => (
                      <div
                        key={donor.id}
                        className="px-3 py-2 hover:bg-accent cursor-pointer"
                        onClick={() => handleDonorSelect(donor)}
                      >
                        <div className="font-medium">
                          {donor.firstName} {donor.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {donor.email}
                        </div>
                      </div>
                    ))}
                    {filteredDonors.length === 0 && (
                      <div className="px-3 py-2 text-muted-foreground">
                        No donors found
                      </div>
                    )}
                  </div>
                )}
              </div>
              {selectedDonor && (
                <div className="text-sm text-muted-foreground">
                  Selected: {selectedDonor.email} • {selectedDonor.phone}
                </div>
              )}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2">$</span>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    amount: parseFloat(e.target.value) || 0 
                  }))}
                  className="pl-8"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PPP') : 'Select date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => newDate && setDate(newDate)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label htmlFor="payment-method">Payment Method</Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  paymentMethod: value as Donation['paymentMethod']
                }))}
              >
                <SelectTrigger id="payment-method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map(method => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Designation */}
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Select
                value={formData.designation}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  designation: value as Donation['designation']
                }))}
              >
                <SelectTrigger id="designation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {designations.map(designation => (
                    <SelectItem key={designation.value} value={designation.value}>
                      {designation.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Campaign */}
            <div className="space-y-2">
              <Label htmlFor="campaign">Campaign (Optional)</Label>
              <Select
                value={formData.campaign || 'none'}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  campaign: value === 'none' ? undefined : value
                }))}
              >
                <SelectTrigger id="campaign">
                  <SelectValue placeholder="Select campaign..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Campaign</SelectItem>
                  {campaigns.filter(c => c.status === 'active').map(campaign => (
                    <SelectItem key={campaign.id} value={campaign.name}>
                      {campaign.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  status: value as Donation['status']
                }))}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Recurring Donation */}
            <div className="flex items-center justify-between">
              <Label htmlFor="recurring">Recurring Donation</Label>
              <Switch
                id="recurring"
                checked={formData.isRecurring || false}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  isRecurring: checked 
                }))}
              />
            </div>

            {formData.isRecurring && (
              <div className="space-y-2">
                <Label htmlFor="frequency">Recurring Frequency</Label>
                <Select
                  value={formData.recurringFrequency || 'monthly'}
                  onValueChange={(value) => setFormData(prev => ({ 
                    ...prev, 
                    recurringFrequency: value as Donation['recurringFrequency']
                  }))}
                >
                  <SelectTrigger id="frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {recurringFrequencies.map(frequency => (
                      <SelectItem key={frequency.value} value={frequency.value}>
                        {frequency.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Receipt Sent */}
            <div className="flex items-center justify-between">
              <Label htmlFor="receipt">Receipt Sent</Label>
              <Switch
                id="receipt"
                checked={formData.receiptSent || false}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  receiptSent: checked 
                }))}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  notes: e.target.value 
                }))}
                placeholder="Add any additional notes..."
                rows={3}
              />
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!formData.donorId || !formData.amount}
          >
            {donation ? 'Save Changes' : 'Record Donation'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DonationFormModal;