
import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { Link } from 'react-router-dom';
import { toast } from '@/shared/hooks/use-toast';
import { usePantryServices, useRegisterForPantryService } from '../../hooks/useAppointments';
import { PantryServiceFilter } from '../../types';

const ClothingPantryPage = () => {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState<PantryServiceFilter>({
    type: 'clothing',
    location: '',
    date: ''
  });
  const [clothingType, setClothingType] = useState('');
  const [householdSize, setHouseholdSize] = useState('');

  const { data: services = [], isLoading, error } = usePantryServices(filters);
  const registerMutation = useRegisterForPantryService();

  // Get the next available date for each service
  const getNextServiceDate = (availableDays: string[]) => {
    const today = new Date();
    const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    for (let i = 1; i <= 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      const dayName = daysOfWeek[nextDate.getDay()];

      if (availableDays.includes(dayName)) {
        return nextDate.toISOString().split('T')[0];
      }
    }

    return today.toISOString().split('T')[0];
  };

  // Get specialties for clothing services (simulated from service name/description)
  const getServiceSpecialties = (service: any) => {
    const specialties = [];
    if (service.name.toLowerCase().includes('professional')) {
      specialties.push('Business suits', 'Interview tips', 'Resume review');
    } else if (service.name.toLowerCase().includes('school')) {
      specialties.push('School uniforms', 'Backpacks', 'School supplies');
    } else {
      specialties.push('Professional attire', "Children's clothing", 'Winter items');
    }
    return specialties;
  };

  const handleRegister = async (serviceId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please log in to register for events.",
        variant: "destructive",
      });
      return;
    }

    const service = services.find(s => s.id === serviceId);
    if (!service || !service.timeSlots.length) {
      toast({
        title: "Error",
        description: "Service not available for registration.",
        variant: "destructive",
      });
      return;
    }

    try {
      await registerMutation.mutateAsync({
        serviceId,
        appointmentDate: getNextServiceDate(service.availableDays),
        timeSlotId: service.timeSlots[0].id,
        householdSize: parseInt(householdSize) || 1,
        specialRequests: clothingType ? `Preferred clothing type: ${clothingType}` : ''
      });

      toast({
        title: "Registration successful!",
        description: "You have been registered for this clothing pantry event.",
      });
    } catch (error) {
      toast({
        title: "Registration failed",
        description: "There was an error registering for this event. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-primary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Clothing Pantry Services</h1>
            <p className="text-xl mb-8">
              Find quality clothing for every member of your family. Our clothing pantry offers 
              everything from everyday wear to professional attire, helping you look and feel your best.
            </p>
            {!isAuthenticated && (
              <div className="space-x-4">
                <Link to="/register">
                  <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                    Register to Get Started
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                    Login
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">Find Clothing Distribution Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Select onValueChange={(value) => setFilters(prev => ({ ...prev, location: value === 'all' ? '' : value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All locations</SelectItem>
                  <SelectItem value="Kansas City Dream Center">Kansas City Dream Center</SelectItem>
                  <SelectItem value="Community Center West">Community Center West</SelectItem>
                  <SelectItem value="Mobile">Mobile Locations</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <Input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Clothing Type</label>
              <Select onValueChange={(value) => setClothingType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="professional">Professional attire</SelectItem>
                  <SelectItem value="children">Children's clothing</SelectItem>
                  <SelectItem value="seasonal">Seasonal items</SelectItem>
                  <SelectItem value="casual">Casual wear</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button className="w-full bg-primary hover:bg-primary/90">
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading && (
            <div className="text-center py-8">
              <p>Loading clothing pantry services...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-600">Error loading services. Please try again later.</p>
            </div>
          )}

          {!isLoading && !error && services.length === 0 && (
            <div className="text-center py-8">
              <p>No clothing pantry services available at this time.</p>
            </div>
          )}

          <div className="grid gap-6">
            {services.map((service) => (
              <Card key={service.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl text-primary">{service.name}</CardTitle>
                      <CardDescription className="mt-2">{service.description}</CardDescription>
                    </div>
                    <Badge variant={service.timeSlots[0]?.currentParticipants < service.timeSlots[0]?.maxParticipants ? "default" : "secondary"}>
                      {service.timeSlots[0] ? service.timeSlots[0].maxParticipants - service.timeSlots[0].currentParticipants : 0} spots available
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="font-medium">{service.location}</p>
                          <p className="text-gray-600">{service.address}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>Available {service.availableDays.join(', ')}s</span>
                      </div>

                      <div className="flex items-center space-x-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>{service.timeSlots[0]?.startTime} - {service.timeSlots[0]?.endTime}</span>
                      </div>

                      <div className="flex items-center space-x-2 text-sm">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span>{service.timeSlots[0]?.currentParticipants || 0} / {service.timeSlots[0]?.maxParticipants || 0} registered</span>
                      </div>

                      <div>
                        <h4 className="font-medium text-sm mb-2">Available Items:</h4>
                        <div className="flex flex-wrap gap-1">
                          {getServiceSpecialties(service).map((specialty, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-sm mb-2">Requirements:</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {service.requirements.map((req, index) => (
                            <li key={index}>• {req}</li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="space-y-2">
                        <Button
                          className="w-full bg-primary hover:bg-primary/90"
                          onClick={() => handleRegister(service.id)}
                          disabled={(service.timeSlots[0]?.currentParticipants || 0) >= (service.timeSlots[0]?.maxParticipants || 0) || registerMutation.isPending}
                        >
                          {(service.timeSlots[0]?.currentParticipants || 0) >= (service.timeSlots[0]?.maxParticipants || 0)
                            ? 'Event Full'
                            : registerMutation.isPending
                              ? 'Registering...'
                              : 'Register for Event'}
                        </Button>
                        
                        {isAuthenticated && (
                          <Button variant="outline" className="w-full">
                            Add to Calendar
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">About Our Clothing Pantry</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">What We Offer</h3>
                <ul className="space-y-2 text-gray-600">
                  <li>• Professional and business attire</li>
                  <li>• Children's clothing (all sizes)</li>
                  <li>• Seasonal clothing and outerwear</li>
                  <li>• Shoes and accessories</li>
                  <li>• Plus-size options available</li>
                  <li>• Special occasion clothing</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-4">How It Works</h3>
                <ul className="space-y-2 text-gray-600">
                  <li>• Register for a clothing distribution event</li>
                  <li>• Browse items organized by size and type</li>
                  <li>• Try on items in private changing areas</li>
                  <li>• Select items for your household needs</li>
                  <li>• No limit on number of items</li>
                  <li>• Free alterations available for professional wear</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ClothingPantryPage;
