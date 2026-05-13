import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Users, Search, Calendar, Clock, MapPin } from 'lucide-react';
import { VolunteerHistory } from '../../types';

interface VolunteerHistoryProps {
  history: VolunteerHistory[];
  currentUserId: string;
}

interface OpportunityAttendee {
  id: string;
  name: string;
  hoursServed: number;
  isCurrentUser: boolean;
}

interface OpportunityWithAttendees {
  id: string;
  title: string;
  date: string;
  location: string;
  attendees: OpportunityAttendee[];
}

const VolunteerHistoryComponent: React.FC<VolunteerHistoryProps> = ({ 
  history, 
  currentUserId 
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data: group volunteer history by opportunities with attendees
  const opportunitiesWithAttendees: OpportunityWithAttendees[] = [
    {
      id: 'opp-1',
      title: 'Holiday Food Distribution',
      date: '2024-12-20',
      location: 'Kansas City Dream Center',
      attendees: [
        { id: 'user-1', name: 'John Johnson', hoursServed: 4, isCurrentUser: true },
        { id: 'hm-1', name: 'Sarah Johnson', hoursServed: 3, isCurrentUser: false }
      ]
    },
    {
      id: 'opp-2', 
      title: 'Community Cleanup Day',
      date: '2024-11-15',
      location: 'Various Locations',
      attendees: [
        { id: 'user-1', name: 'John Johnson', hoursServed: 5, isCurrentUser: true },
        { id: 'hm-2', name: 'Emma Johnson', hoursServed: 3, isCurrentUser: false }
      ]
    },
    {
      id: 'opp-3',
      title: 'Thanksgiving Meal Prep',
      date: '2024-11-22',
      location: 'Dream Center Kitchen',
      attendees: [
        { id: 'user-1', name: 'John Johnson', hoursServed: 6, isCurrentUser: true },
        { id: 'hm-1', name: 'Sarah Johnson', hoursServed: 4, isCurrentUser: false },
        { id: 'hm-2', name: 'Emma Johnson', hoursServed: 2, isCurrentUser: false }
      ]
    },
    {
      id: 'opp-4',
      title: 'After School Tutoring',
      date: '2024-10-18',
      location: 'Learning Center',
      attendees: [
        { id: 'user-1', name: 'John Johnson', hoursServed: 3, isCurrentUser: true }
      ]
    }
  ];

  // Filter opportunities based on search
  const filteredOpportunities = opportunitiesWithAttendees.filter(opportunity =>
    opportunity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opportunity.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opportunity.attendees.some(attendee => 
      attendee.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Calculate stats
  const totalOpportunities = opportunitiesWithAttendees.length;
  const totalAttendanceInstances = opportunitiesWithAttendees.reduce(
    (sum, opp) => sum + opp.attendees.length, 0
  );
  const totalHours = opportunitiesWithAttendees.reduce(
    (sum, opp) => sum + opp.attendees.reduce((oppSum, attendee) => oppSum + attendee.hoursServed, 0), 0
  );

  return (
    <div className="space-y-6">
      {/* Volunteer History */}
      <Card>
        <CardHeader>
          <CardTitle>Volunteer History</CardTitle>
          <CardDescription>
            Opportunities you and your household have participated in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search opportunities or attendees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Opportunities List */}
          {filteredOpportunities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No volunteer opportunities found.
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOpportunities.map((opportunity) => (
                <div key={opportunity.id} className="border rounded-lg p-6 space-y-4">
                  {/* Opportunity Header */}
                  <div className="border-b pb-3">
                    <h3 className="text-lg font-semibold">{opportunity.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(opportunity.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {opportunity.location}
                      </div>
                    </div>
                  </div>

                  {/* Attendees */}
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-muted-foreground">
                      Attendees ({opportunity.attendees.length})
                    </h4>
                    <div className="space-y-1">
                      {opportunity.attendees.map((attendee) => (
                        <div
                          key={attendee.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>
                            {attendee.name}
                            {attendee.isCurrentUser && (
                              <span className="text-primary ml-1">(You)</span>
                            )}
                          </span>
                          <span className="text-muted-foreground">
                            {attendee.hoursServed} hours
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VolunteerHistoryComponent;