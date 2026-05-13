import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { VolunteerList } from './VolunteerList';
import { VolunteerDetails } from './VolunteerDetails';
import { WaiverManagement } from './WaiverManagement';
import { VolunteerStatistics } from './VolunteerStatistics';
import { VolunteerRecords } from './VolunteerRecords';
import { MessageCenter } from './MessageCenter';
import { Users, FileText, BarChart3, History, MessageSquare, Shield } from 'lucide-react';

export const VolunteerManagement: React.FC = () => {
  const [selectedVolunteerId, setSelectedVolunteerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('volunteers');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Volunteer Management</h2>
        <p className="text-gray-600">Manage volunteers, waivers, household members, and volunteer records</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="volunteers" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Volunteers
          </TabsTrigger>
          <TabsTrigger value="waivers" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Waivers
          </TabsTrigger>
          <TabsTrigger value="statistics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Statistics
          </TabsTrigger>
          <TabsTrigger value="records" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Records
          </TabsTrigger>
          <TabsTrigger value="messages" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Messages
          </TabsTrigger>
          <TabsTrigger value="details" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="volunteers" className="space-y-4">
          <VolunteerList 
            onSelectVolunteer={(id) => {
              setSelectedVolunteerId(id);
              setActiveTab('details');
            }}
          />
        </TabsContent>

        <TabsContent value="waivers" className="space-y-4">
          <WaiverManagement />
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          <VolunteerStatistics volunteerId={selectedVolunteerId} />
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <VolunteerRecords volunteerId={selectedVolunteerId} />
        </TabsContent>

        <TabsContent value="messages" className="space-y-4">
          <MessageCenter volunteerId={selectedVolunteerId} />
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {selectedVolunteerId ? (
            <VolunteerDetails 
              volunteerId={selectedVolunteerId} 
              onClose={() => setSelectedVolunteerId(null)}
            />
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <p className="text-gray-500">Select a volunteer from the list to view details</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};