import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { CreditCard, Pause, Play, X, Plus, Settings } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { PaymentMethod, RecurringDonation } from '@/features/donations/types';

// Mock data - replace with actual data from Supabase
const mockPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    userId: 'user1',
    stripePaymentMethodId: 'pm_1234',
    type: 'card',
    lastFour: '4242',
    brand: 'visa',
    expiryMonth: 12,
    expiryYear: 2025,
    isDefault: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    userId: 'user1',
    stripePaymentMethodId: 'pm_5678',
    type: 'card',
    lastFour: '1234',
    brand: 'mastercard',
    expiryMonth: 8,
    expiryYear: 2026,
    isDefault: false,
    createdAt: new Date('2024-02-01'),
  },
];

const mockRecurringDonations: RecurringDonation[] = [
  {
    id: '1',
    userId: 'user1',
    amount: 50,
    frequency: 'monthly',
    status: 'active',
    stripeSubscriptionId: 'sub_1234',
    paymentMethodId: '1',
    nextPaymentDate: new Date('2024-02-01'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    userId: 'user1',
    amount: 25,
    frequency: 'weekly',
    status: 'paused',
    stripeSubscriptionId: 'sub_5678',
    paymentMethodId: '2',
    nextPaymentDate: new Date('2024-02-08'),
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20'),
  },
];

export function PaymentManagement() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [recurringDonations, setRecurringDonations] = useState<RecurringDonation[]>(mockRecurringDonations);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  const getCardBrandIcon = (brand: string) => {
    // You can replace these with actual card brand icons
    const brandMap = {
      visa: '💳',
      mastercard: '💳',
      amex: '💳',
      discover: '💳',
    };
    return brandMap[brand as keyof typeof brandMap] || '💳';
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800',
      paused: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.active}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleSetDefault = (paymentMethodId: string) => {
    setPaymentMethods(methods => 
      methods.map(method => ({
        ...method,
        isDefault: method.id === paymentMethodId,
      }))
    );
    toast({
      title: "Default Payment Method Updated",
      description: "Your default payment method has been changed.",
    });
  };

  const handleRemovePaymentMethod = (paymentMethodId: string) => {
    setPaymentMethods(methods => methods.filter(method => method.id !== paymentMethodId));
    toast({
      title: "Payment Method Removed",
      description: "The payment method has been removed from your account.",
    });
  };

  const handleToggleRecurring = (donationId: string) => {
    setRecurringDonations(donations =>
      donations.map(donation => {
        if (donation.id === donationId) {
          const newStatus = donation.status === 'active' ? 'paused' : 'active';
          return { ...donation, status: newStatus };
        }
        return donation;
      })
    );
    toast({
      title: "Recurring Donation Updated",
      description: "Your recurring donation status has been changed.",
    });
  };

  const handleCancelRecurring = (donationId: string) => {
    setRecurringDonations(donations =>
      donations.map(donation => 
        donation.id === donationId 
          ? { ...donation, status: 'cancelled' as const }
          : donation
      )
    );
    toast({
      title: "Recurring Donation Cancelled",
      description: "Your recurring donation has been cancelled.",
    });
  };

  const handleAddPaymentMethod = () => {
    // TODO: Implement Stripe Elements integration for adding payment methods
    toast({
      title: "Add Payment Method",
      description: "Payment method management will be available once Stripe is integrated.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Methods
            </CardTitle>
            <Button onClick={handleAddPaymentMethod} size="sm" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Card
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{getCardBrandIcon(method.brand)}</div>
                  <div>
                    <div className="font-medium">
                      {method.brand?.charAt(0).toUpperCase() + method.brand?.slice(1)} •••• {method.lastFour}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Expires {method.expiryMonth.toString().padStart(2, '0')}/{method.expiryYear}
                    </div>
                  </div>
                  {method.isDefault && (
                    <Badge variant="secondary">Default</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!method.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(method.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemovePaymentMethod(method.id)}
                    disabled={method.isDefault && paymentMethods.length === 1}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {paymentMethods.length === 0 && (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Payment Methods</h3>
                <p className="text-muted-foreground mb-4">
                  Add a payment method to make donations.
                </p>
                <Button onClick={handleAddPaymentMethod}>Add Your First Card</Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recurring Donations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Manage Recurring Donations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Amount</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>Next Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[200px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recurringDonations.length > 0 ? (
                  recurringDonations.map((donation) => (
                    <TableRow key={donation.id}>
                      <TableCell className="font-medium">
                        {formatCurrency(donation.amount)}
                      </TableCell>
                      <TableCell className="capitalize">{donation.frequency}</TableCell>
                      <TableCell>{formatDate(donation.nextPaymentDate)}</TableCell>
                      <TableCell>{getStatusBadge(donation.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {donation.status !== 'cancelled' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleRecurring(donation.id)}
                              >
                                {donation.status === 'active' ? (
                                  <Pause className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCancelRecurring(donation.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <div className="flex flex-col items-center">
                        <Settings className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium mb-2">No Recurring Donations</h3>
                        <p className="text-muted-foreground">
                          Set up a recurring donation to support Kansas City Dream Center regularly.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}