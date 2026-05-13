import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Plus, Heart, Users, Calendar, TrendingUp, Clock, Award } from 'lucide-react';
import { useUserVolunteerData } from '../../hooks/useVolunteer';
import { useVolunteerOpportunities } from '../../hooks/useVolunteerOpportunities';
import VolunteerMetrics from './VolunteerMetrics';
import VolunteerHistory from './VolunteerHistory';
import UpcomingOpportunities from './UpcomingOpportunities';
import SimpleVolunteerGroups from './SimpleVolunteerGroups';
import CreateSimpleGroupModal from './CreateSimpleGroupModal';

const VolunteerOverview: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // Mock current user ID
  const currentUserId = 'user-1';

  // Fetch volunteer data using hooks
  const {
    registrations,
    history,
    metrics,
    loading: userDataLoading
  } = useUserVolunteerData(currentUserId);

  const {
    data: opportunitiesResponse,
    isLoading: opportunitiesLoading
  } = useVolunteerOpportunities();

  const opportunities = opportunitiesResponse?.data || [];

  // Calculate volunteer anniversary
  const today = new Date();
  const anniversaryDate = metrics ? new Date(metrics.anniversaryDate) : today;
  const yearsVolunteering = today.getFullYear() - anniversaryDate.getFullYear();

  // Get user's upcoming opportunities
  const upcomingRegistrations = registrations || [];

  const upcomingOpportunities = opportunities.filter(opp =>
    upcomingRegistrations.some(reg => reg.opportunityId === opp.id) &&
    new Date(opp.date) >= today
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Volunteer Dashboard</h1>
          <p className="text-muted-foreground">
            Track your volunteer journey and manage your commitments
          </p>
        </div>
      </div>



      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="groups">Volunteer Group</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <VolunteerMetrics
            metrics={metrics}
            upcomingOpportunities={upcomingOpportunities}
            yearsVolunteering={yearsVolunteering}
          />
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <UpcomingOpportunities
            opportunities={opportunities}
            registrations={registrations}
            currentUserId={currentUserId}
          />
        </TabsContent>


        <TabsContent value="groups" className="space-y-4">
          <SimpleVolunteerGroups 
            currentUserId={currentUserId}
            onCreateGroup={() => setShowCreateGroup(true)}
          />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <VolunteerHistory
            history={history}
            currentUserId={currentUserId}
          />
        </TabsContent>
      </Tabs>

      <CreateSimpleGroupModal
        open={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        onSuccess={() => {
          setShowCreateGroup(false);
        }}
      />
    </div>
  );
};

export default VolunteerOverview;