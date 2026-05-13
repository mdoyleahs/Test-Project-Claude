import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Label } from '@/shared/components/ui/label';
import { Separator } from '@/shared/components/ui/separator';
import type { Feature } from './types';

export default function FeatureManagementPage() {
  const [features, setFeatures] = useState<Feature[]>([
    {
      id: 'auth',
      name: 'Authentication',
      description: 'User authentication and access management',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'donations',
      name: 'Donations',
      description: 'Donation processing and campaign management',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'events',
      name: 'Events',
      description: 'Event management and registration',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'locations',
      name: 'Locations',
      description: 'Ministry location management',
      enabled: false,
      cost: 20.00,
    },
    {
      id: 'missions',
      name: 'Missions',
      description: 'Mission trip planning and management',
      enabled: false,
      cost: 20.00,
    },
    {
      id: 'newsletter',
      name: 'Newsletter',
      description: 'Newsletter creation and distribution',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'pantry',
      name: 'Pantry',
      description: 'Food and clothing pantry scheduling',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'partners',
      name: 'Partners',
      description: 'Partner organization management',
      enabled: false,
      cost: 20.00,
    },
    {
      id: 'users',
      name: 'Users',
      description: 'User administration and management',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'volunteers',
      name: 'Volunteers',
      description: 'Volunteer management and scheduling',
      enabled: true,
      cost: 20.00,
    },
    {
      id: 'waivers',
      name: 'Waivers',
      description: 'Digital waiver templates and submissions',
      enabled: false,
      cost: 20.00,
    },
  ]);

  const handleToggle = (featureId: string) => {
    setFeatures((prev) =>
      prev.map((feature) =>
        feature.id === featureId
          ? { ...feature, enabled: !feature.enabled }
          : feature
      )
    );
  };

  const totalCost = features
    .filter((feature) => feature.enabled)
    .reduce((sum, feature) => sum + feature.cost, 0);

  const enabledCount = features.filter((feature) => feature.enabled).length;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Feature Management</h1>
        <p className="text-muted-foreground">
          Manage your organization's enabled modules and features. Each module costs $20.00/month.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Available Features</CardTitle>
              <CardDescription>
                Select the features your organization needs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {features.map((feature) => (
                  <div
                    key={feature.id}
                    className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
                  >
                    <Checkbox
                      id={feature.id}
                      checked={feature.enabled}
                      onCheckedChange={() => handleToggle(feature.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor={feature.id}
                        className="text-base font-medium cursor-pointer"
                      >
                        {feature.name}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        ${feature.cost.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">per month</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Billing Summary</CardTitle>
              <CardDescription>
                Your monthly subscription breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">
                    Enabled Features
                  </span>
                  <span className="font-medium">{enabledCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Cost per Feature
                  </span>
                  <span className="font-medium">$20.00</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="font-medium">
                    ${totalCost.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Tax</span>
                  <span className="font-medium">$0.00</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-semibold">Monthly Total</span>
                <span className="text-2xl font-bold text-primary">
                  ${totalCost.toFixed(2)}
                </span>
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground text-center">
                  Changes will be reflected in your next billing cycle
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
