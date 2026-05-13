import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { DonorMetrics } from './DonorMetrics';
import { OneTimeDonation } from './OneTimeDonation';
import { RecurringDonation } from './RecurringDonation';
import { DonationHistory } from './DonationHistory';
import { ActiveCampaigns } from './ActiveCampaigns';
import { PaymentMethodsOnly } from './PaymentMethodsOnly';
import { RecurringDonationManagement } from './RecurringDonationManagement';
import { DonorMetrics as DonorMetricsType } from '@/features/donations/types';

// Mock donor metrics - replace with actual data from Supabase
const mockDonorMetrics: DonorMetricsType = {
  totalLifetime: 1275.00,
  totalThisYear: 625.00,
  averageDonation: 63.75,
  donationCount: 20,
  recurringDonations: 2,
  totalDonated: 1275.00,
  firstDonationDate: new Date('2023-03-15'),
  lastDonationDate: '2024-01-15',
};

export function DonationsOverview() {
  return (
    <div className="space-y-8">
      {/* Donor Metrics */}
      <DonorMetrics metrics={mockDonorMetrics} />

      {/* Main Donations Interface */}
      <Tabs defaultValue="donate" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="donate">Make Donation</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="recurring">Recurring</TabsTrigger>
          <TabsTrigger value="manage">Payment Methods</TabsTrigger>
        </TabsList>

        <TabsContent value="donate" className="space-y-6" id="donation-forms">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OneTimeDonation />
            <RecurringDonation />
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <DonationHistory />
        </TabsContent>

        <TabsContent value="recurring" className="space-y-6">
          <RecurringDonationManagement />
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          <PaymentMethodsOnly />
        </TabsContent>
      </Tabs>

      {/* Active Campaigns */}
      <ActiveCampaigns />
    </div>
  );
}