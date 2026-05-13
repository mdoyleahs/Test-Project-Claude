import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { MapPin, Rocket, Clock } from 'lucide-react';

const MissionsOverview: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mission Trips</h1>
        <p className="text-muted-foreground">
          Plan and manage your mission trip experiences
        </p>
      </div>

      {/* Coming Soon Card */}
      <Card className="border-2 border-dashed">
        <CardHeader className="text-center pb-8 pt-12">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <Rocket className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-2xl">Mission Trips Coming Soon!</CardTitle>
          <CardDescription className="text-base mt-2">
            We're working hard to bring you an amazing mission trip experience. 
            Check back soon for exciting opportunities to serve communities around the world.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-12">
          <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold">Global Impact</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Serve communities across different countries
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold">Flexible Scheduling</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Choose from various trip lengths and dates
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold">Team Building</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Create lasting bonds while making a difference
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MissionsOverview;