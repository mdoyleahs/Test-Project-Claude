import React, { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Calendar, MapPin, Users, Heart, Clock } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthContext';
import { Link } from 'react-router-dom';
import VolunteerOpportunitiesHero from '@/shared/components/heroes/VolunteerOpportunitiesHero';
import BackgroundImageSection from '@/pages/public/Programs/components/BackgroundImageSection';
import { useVolunteerOpportunities } from '../../hooks/useVolunteerOpportunities';
import type { VolunteerOpportunityFilters } from '../../types';

const VolunteerOpportunitiesPage = () => {
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Use the hook to fetch volunteer opportunities
  const { data: opportunitiesResponse, isLoading, error } = useVolunteerOpportunities({
    is_active: true,
    category: categoryFilter !== 'all' ? categoryFilter as any : undefined,
  });

  const opportunities = opportunitiesResponse?.data || [];

  // Filter by search term on the frontend (simple approach)
  const filteredOpportunities = opportunities.filter(opp => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      opp.title.toLowerCase().includes(search) ||
      opp.description?.toLowerCase().includes(search)
    );
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading volunteer opportunities...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading volunteer opportunities</p>
          <p className="text-sm text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <VolunteerOpportunitiesHero />

      {!isAuthenticated && (
        <section className="py-8 bg-white border-b">
          <div className="container mx-auto px-4 text-center">
            <div className="space-x-4">
              <Link to="/register">
                <Button size="lg" className="bg-primary text-white hover:bg-primary/90">
                  Register to Volunteer
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Coming Soon Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-muted-foreground mb-4">Coming Soon</h2>
            <p className="text-lg text-muted-foreground">
              We're working on bringing you exciting volunteer opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">Volunteer With Us</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Make an Impact</h3>
                <p className="text-gray-600">
                  Every hour you volunteer directly helps families in our community access essential resources.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Build Community</h3>
                <p className="text-gray-600">
                  Connect with like-minded individuals and build lasting friendships through service.
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Flexible Scheduling</h3>
                <p className="text-gray-600">
                  Choose from a variety of opportunities that fit your schedule and interests.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partner To Lead The Change - Background Image Section */}
      <div className="shadow-[0_-8px_16px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
        <BackgroundImageSection
          title="Partner To Lead The Change"
          description="Are you or your organization looking to make a substantial impact in the Kansas City community? We invite corporate partners, large donors and community organizations to collaborate with us. Whether through direct financial contributions, employee giving programs, volunteer days, in-kind donations, or event sponsorships, your support can transform lives. Or you can participate in cause marketing, offer pro bono services, or engage in employee-led initiatives. Together, we can extend our reach, deepen our impact and create lasting change."
          backgroundImageUrl="/images/1e387207-e652-4040-8ca7-68bb466f5239.png"
          buttonText="PARTNER TODAY"
          buttonUrl="/partner"
        />
      </div>
    </div>
  );
};

export default VolunteerOpportunitiesPage;
