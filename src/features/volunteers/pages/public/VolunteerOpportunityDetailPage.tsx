
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Calendar, MapPin, Users, Clock, AlertCircle, Car, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { toast } from '@/shared/hooks/use-toast';
import { useVolunteerOpportunity } from '../../hooks/useVolunteerOpportunities';
import { useRegisterForOpportunity } from '../../hooks/useVolunteerOpportunities';

const VolunteerOpportunityDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  // Use hooks to fetch opportunity data
  const { data: opportunityResponse, isLoading, error } = useVolunteerOpportunity(id || '');
  const registerMutation = useRegisterForOpportunity();

  const opportunity = opportunityResponse?.data;


  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading volunteer opportunity...</p>
        </div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Opportunity Not Found</h1>
          <p className="text-gray-600 mb-4">{error?.message || 'The requested opportunity could not be found.'}</p>
          <Link to="/volunteer-opportunities">
            <Button>Back to Opportunities</Button>
          </Link>
        </div>
      </div>
    );
  }

  const availableSpots = opportunity.maxVolunteers - opportunity.currentVolunteers;
  const time = `${opportunity.startTime} - ${opportunity.endTime}`;
  const ageLimit = opportunity.minimumAge > 0 ? `${opportunity.minimumAge}+` : 'None';

  const handleRegister = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please log in to register for volunteer opportunities.",
        variant: "destructive",
      });
      return;
    }

    if (!opportunity) return;

    registerMutation.mutate(
      {
        opportunityId: opportunity.id,
        userId: 'current-user-id', // In a real app, this would come from auth context
      },
      {
        onSuccess: () => {
          toast({
            title: "Registration successful!",
            description: `You have been registered for ${opportunity.title}.`,
          });
        },
        onError: (error) => {
          toast({
            title: "Registration failed",
            description: error.message || "Failed to register for this opportunity.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link to="/volunteer-opportunities" className="inline-flex items-center text-primary hover:text-primary/80 mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Opportunities
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image */}
            <div className="aspect-video overflow-hidden rounded-lg mb-6">
              <img
                src="/images/c2c58c3d-27f6-412f-bfa9-7724390dc382.png"
                alt={opportunity.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Title and Description */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-2xl text-primary">{opportunity.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">{opportunity.description}</p>
              </CardContent>
            </Card>

            {/* Additional Rules */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Requirements & Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {opportunity.skills.map((skill, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span className="text-gray-700">{skill}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Registration Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Register for this Opportunity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Available Spots:</span>
                  <Badge variant={availableSpots > 5 ? "default" : "secondary"}>
                    {availableSpots}/{opportunity.maxVolunteers}
                  </Badge>
                </div>
                
                <Button
                  className="w-full bg-primary hover:bg-primary/90"
                  onClick={handleRegister}
                  disabled={availableSpots === 0 || registerMutation.isPending}
                >
                  {availableSpots === 0 ? 'Opportunity Full' : registerMutation.isPending ? 'Registering...' : 'Register to Volunteer'}
                </Button>
                
                {!isAuthenticated && (
                  <p className="text-sm text-gray-600 text-center">
                    <Link to="/login" className="text-primary hover:underline">Login</Link> or{' '}
                    <Link to="/register" className="text-primary hover:underline">register</Link> to sign up
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Details Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Event Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-gray-600">{new Date(opportunity.date).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Time</p>
                    <p className="text-gray-600">{time}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-gray-600">{opportunity.location}</p>
                    <p className="text-sm text-gray-500">{opportunity.address}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Age Limit</p>
                    <p className="text-gray-600">{ageLimit}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Car className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Contact</p>
                    <p className="text-gray-600">{opportunity.contactPerson}</p>
                    <p className="text-sm text-gray-500">{opportunity.contactEmail}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerOpportunityDetailPage;
