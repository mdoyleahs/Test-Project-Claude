import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useActiveCampaigns, useMakeDonation } from '../hooks/useDonations';

const DonationsPage: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'one-time' | 'monthly'>('one-time');
  const { data: campaigns, isLoading } = useActiveCampaigns();
  const makeDonation = useMakeDonation();

  const handleDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    
    await makeDonation.mutateAsync({
      amount: parseFloat(amount),
      frequency: frequency === 'monthly' ? 'monthly' : 'one-time',
      campaignId: campaigns?.[0]?.id,
      message: '',
    });
    
    setAmount('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Support Our Mission</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Your generous donations help us continue our vital work in the community. 
            Choose between a one-time gift or set up recurring donations to make an ongoing impact.
          </p>
        </div>
        
        <div className="space-y-8">
          {/* Active Campaigns */}
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle>Active Campaigns</CardTitle>
              <CardDescription>Support our current fundraising initiatives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold">Holiday Food Drive</h3>
                  <p className="text-sm text-gray-600">Help us provide meals for families in need</p>
                  <div className="mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <p className="text-sm mt-1">$6,500 of $10,000 raised</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Donation Forms */}
          <Tabs defaultValue="one-time" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="one-time">One-Time Donation</TabsTrigger>
              <TabsTrigger value="recurring">Recurring Donation</TabsTrigger>
            </TabsList>

            <TabsContent value="one-time" className="mt-6">
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>Make a One-Time Donation</CardTitle>
                  <CardDescription>Your gift makes an immediate impact</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleDonation} className="space-y-4">
                    <div>
                      <Label htmlFor="amount">Donation Amount</Label>
                      <div className="flex gap-2 mt-2">
                        {[25, 50, 100, 250].map(preset => (
                          <Button
                            key={preset}
                            type="button"
                            variant={amount === String(preset) ? "default" : "outline"}
                            onClick={() => setAmount(String(preset))}
                          >
                            ${preset}
                          </Button>
                        ))}
                      </div>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Other amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={!amount || makeDonation.isPending}>
                      {makeDonation.isPending ? 'Processing...' : 'Donate Now'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="recurring" className="mt-6">
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>Set Up Recurring Donation</CardTitle>
                  <CardDescription>Make a lasting impact with monthly giving</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleDonation} className="space-y-4">
                    <div>
                      <Label htmlFor="recurring-amount">Monthly Donation Amount</Label>
                      <div className="flex gap-2 mt-2">
                        {[10, 25, 50, 100].map(preset => (
                          <Button
                            key={preset}
                            type="button"
                            variant={amount === String(preset) ? "default" : "outline"}
                            onClick={() => {
                              setAmount(String(preset));
                              setFrequency('monthly');
                            }}
                          >
                            ${preset}/mo
                          </Button>
                        ))}
                      </div>
                      <Input
                        id="recurring-amount"
                        type="number"
                        placeholder="Other amount"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          setFrequency('monthly');
                        }}
                        className="mt-2"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={!amount || makeDonation.isPending}>
                      {makeDonation.isPending ? 'Processing...' : 'Start Monthly Donation'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default DonationsPage;