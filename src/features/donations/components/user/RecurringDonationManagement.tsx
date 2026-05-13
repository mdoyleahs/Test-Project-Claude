import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Pause, Play, X, Settings } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { RecurringDonation } from '@/features/donations/types';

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

export function RecurringDonationManagement() {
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

  return (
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
  );
}