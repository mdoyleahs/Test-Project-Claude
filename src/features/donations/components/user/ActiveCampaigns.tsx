import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Progress } from '@/shared/components/ui/progress';
import { Badge } from '@/shared/components/ui/badge';
import { Heart, Calendar, Target } from 'lucide-react';
import { Campaign } from '@/features/donations/types';

// Mock campaign data - replace with actual data from Supabase
const mockCampaigns: Campaign[] = [
  {
    id: '1',
    title: 'Holiday Food Drive 2024',
    description: 'Help us provide holiday meals to 500 families in need throughout Kansas City.',
    goal: 25000,
    raised: 18750,
    image: '/public/images/food-drive.jpg',
    startDate: new Date('2024-11-01'),
    endDate: new Date('2024-12-25'),
    isActive: true,
    category: 'Food Security',
  },
  {
    id: '2',
    title: 'Back to School Supply Drive',
    description: 'Providing school supplies and backpacks for students in our community.',
    goal: 15000,
    raised: 12500,
    image: '/public/images/school-supplies.jpg',
    startDate: new Date('2024-07-01'),
    endDate: new Date('2024-08-31'),
    isActive: true,
    category: 'Education',
  },
  {
    id: '3',
    title: 'Winter Clothing Initiative',
    description: 'Collecting warm clothing and blankets for the upcoming winter season.',
    goal: 10000,
    raised: 7200,
    image: '/public/images/winter-clothing.jpg',
    startDate: new Date('2024-10-01'),
    endDate: new Date('2024-12-31'),
    isActive: true,
    category: 'Clothing',
  },
];

export function ActiveCampaigns() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  const getProgressPercentage = (raised: number, goal: number) => {
    return Math.min((raised / goal) * 100, 100);
  };

  const getDaysRemaining = (endDate: Date) => {
    const today = new Date();
    const timeDiff = endDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff > 0 ? daysDiff : 0;
  };

  const handleDonateToAnchor = (campaignId: string) => {
    // Scroll to donation forms and pre-select the campaign
    const donationSection = document.getElementById('donation-forms');
    if (donationSection) {
      donationSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Active Campaigns
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {mockCampaigns.map((campaign) => (
            <Card key={campaign.id} className="overflow-hidden">
              <div className="aspect-video bg-muted relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <Badge className="absolute top-3 left-3 bg-white/90 text-gray-900">
                  {campaign.category}
                </Badge>
                <div className="absolute bottom-3 left-3 text-white">
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="h-3 w-3" />
                    {getDaysRemaining(campaign.endDate)} days left
                  </div>
                </div>
              </div>
              <CardContent className="p-4 space-y-4">
                <div>
                  <h3 className="font-semibold line-clamp-2">{campaign.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {campaign.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">
                      {getProgressPercentage(campaign.raised, campaign.goal).toFixed(0)}%
                    </span>
                  </div>
                  <Progress value={getProgressPercentage(campaign.raised, campaign.goal)} />
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-primary">
                      {formatCurrency(campaign.raised)} raised
                    </span>
                    <span className="text-muted-foreground">
                      of {formatCurrency(campaign.goal)}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Button 
                    onClick={() => handleDonateToAnchor(campaign.id)}
                    className="w-full"
                    size="sm"
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Donate Now
                  </Button>
                </div>

                <div className="text-xs text-muted-foreground text-center">
                  Campaign ends {formatDate(campaign.endDate)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {mockCampaigns.length === 0 && (
          <div className="text-center py-12">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Active Campaigns</h3>
            <p className="text-muted-foreground">
              Check back later for new fundraising campaigns from Kansas City Dream Center.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}