import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, Clock, MapPin, Users, Search, Filter, UserCheck, UserPlus, Edit } from 'lucide-react';
import { VolunteerOpportunity, VolunteerRegistration } from '../../types';
import { useToast } from '@/shared/hooks/use-toast';
import EditRegistrationModal from './EditRegistrationModal';

interface UpcomingOpportunitiesProps {
  opportunities: VolunteerOpportunity[];
  registrations: VolunteerRegistration[];
  currentUserId: string;
}

const UpcomingOpportunities: React.FC<UpcomingOpportunitiesProps> = ({ opportunities, registrations, currentUserId }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<VolunteerOpportunity | null>(null);
  const { toast } = useToast();

  // Filter opportunities to show only upcoming ones
  const upcomingOpportunities = opportunities.filter(opp => 
    new Date(opp.date) >= new Date() && opp.isActive
  );

  // Apply search and category filters
  const filteredOpportunities = upcomingOpportunities.filter(opp => {
    const matchesSearch = opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || opp.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Check if user is registered for an opportunity
  const isRegistered = (opportunityId: string) => {
    return registrations.some(reg => 
      reg.opportunityId === opportunityId && 
      reg.userId === currentUserId &&
      reg.status === 'registered'
    );
  };

  // Get registration status for display
  const getRegistrationStatus = (opportunityId: string) => {
    const registration = registrations.find(reg => 
      reg.opportunityId === opportunityId && reg.userId === currentUserId
    );
    return registration?.status || 'not_registered';
  };

  const handleRegister = async (opportunityId: string) => {
    try {
      // TODO: Implement actual registration
      toast({
        title: "Registration Successful",
        description: "You've been registered for this volunteer opportunity!"
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "Unable to register. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCancelRegistration = async (opportunityId: string) => {
    try {
      // TODO: Implement registration cancellation
      toast({
        title: "Registration Cancelled",
        description: "Your registration has been cancelled."
      });
    } catch (error) {
      toast({
        title: "Cancellation Failed",
        description: "Unable to cancel registration. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getCapacityColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Upcoming Volunteer Opportunities</h3>
          <p className="text-sm text-muted-foreground">
            Find and register for volunteer activities
          </p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="food_distribution">Food Distribution</SelectItem>
              <SelectItem value="community_outreach">Community Outreach</SelectItem>
              <SelectItem value="administrative">Administrative</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="events">Events</SelectItem>
              <SelectItem value="education">Education</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Opportunities List */}
      {filteredOpportunities.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Opportunities Found</h3>
            <p className="text-muted-foreground">
              {searchTerm || categoryFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Check back later for new volunteer opportunities'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredOpportunities.map((opportunity) => {
            const registered = isRegistered(opportunity.id);
            const regStatus = getRegistrationStatus(opportunity.id);
            const spotsRemaining = opportunity.maxVolunteers - opportunity.currentVolunteers;
            const isFull = spotsRemaining <= 0;
            const registrationClosed = new Date(opportunity.registrationDeadline) < new Date();
            
            return (
              <Card key={opportunity.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-xl">{opportunity.title}</CardTitle>
                      </div>
                      <CardDescription className="text-base">
                        {opportunity.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Opportunity Details */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {new Date(opportunity.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{opportunity.startTime} - {opportunity.endTime}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div>{opportunity.location}</div>
                          <div className="text-muted-foreground">{opportunity.address}</div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className={getCapacityColor(opportunity.currentVolunteers, opportunity.maxVolunteers)}>
                          {opportunity.currentVolunteers} / {opportunity.maxVolunteers} volunteers
                        </span>
                      </div>
                      
                      <div className="text-sm">
                        <span className="font-medium">Min Age: </span>
                        <span>{opportunity.minimumAge}</span>
                      </div>
                      
                      <div className="text-sm">
                        <span className="font-medium">Contact: </span>
                        <span>{opportunity.contactPerson}</span>
                      </div>
                    </div>
                  </div>


                  {/* Registration Status and Action */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <span className="font-medium text-muted-foreground">Attendees: </span>
                        <span className="text-muted-foreground">
                          John Johnson (You), Sarah Johnson, Emma Johnson
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {registered ? (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedOpportunity(opportunity);
                                setShowEditModal(true);
                              }}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Registration
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleCancelRegistration(opportunity.id)}
                            >
                              Cancel Registration
                            </Button>
                          </>
                        ) : (
                          <Button 
                            onClick={() => handleRegister(opportunity.id)}
                            disabled={isFull || registrationClosed}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            {isFull ? 'Full' : registrationClosed ? 'Closed' : 'Register'}
                          </Button>
                         )}
                       </div>
                     </div>
                   </div>
                 </CardContent>
               </Card>
            );
          })}
        </div>
      )}

      <EditRegistrationModal
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedOpportunity(null);
        }}
        opportunity={selectedOpportunity}
        onSuccess={() => {
          setShowEditModal(false);
          setSelectedOpportunity(null);
        }}
      />
    </div>
  );
};

export default UpcomingOpportunities;