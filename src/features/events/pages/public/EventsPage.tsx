import React, { useState, useMemo } from 'react';
import EventsHero from '@/shared/components/heroes/EventsHero';
import BackgroundImageSection from '@/pages/public/Programs/components/BackgroundImageSection';
import EventCard from '../../components/public/EventCard';
import EventRegistrationModal from '../../components/public/EventRegistrationModal';
import AuthPromptModal from '../../components/public/AuthPromptModal';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { useEvents } from '../../hooks/useEvents';
import { useAuth } from '@/app/providers/AuthContext';
import type { Event } from '../../types';

const EventsPage: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [isAuthPromptModalOpen, setIsAuthPromptModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'all' | 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer'>('all');

  const { user } = useAuth();

  // Use the new hook from our feature module
  const { events, loading, error } = useEvents({
    category: filterCategory,
    orderBy: 'date',
    orderDirection: 'asc'
  });

  // Categories for filter
  const categories: Array<'all' | 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer'> =
    ['all', 'community', 'holiday', 'educational', 'sports', 'volunteer'];

  const handleRegister = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      setSelectedEvent(event);

      // Check if user is logged in
      if (user) {
        setIsRegistrationModalOpen(true);
      } else {
        setIsAuthPromptModalOpen(true);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <EventsHero />

      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-7xl mx-auto">
          {/* Filter Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Upcoming Events</h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={filterCategory === category ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/80 transition-colors"
                  onClick={() => setFilterCategory(category)}
                >
                  {category === 'all' ? 'All Events' : category.charAt(0).toUpperCase() + category.slice(1)}
                </Badge>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">Loading events...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-12">
              <p className="text-red-600 text-lg">Error loading events: {error}</p>
            </div>
          )}

          {/* Events Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onRegister={handleRegister}
                />
              ))}
            </div>
          )}

          {/* No events message */}
          {!loading && !error && events.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No events found for the selected category.</p>
            </div>
          )}
        </div>
      </div>

      {/* Partner To Lead The Change - Background Image Section */}
      <BackgroundImageSection />

      {/* Registration Modal - For logged-in users */}
      {selectedEvent && user && (
        <EventRegistrationModal
          isOpen={isRegistrationModalOpen}
          onClose={() => {
            setIsRegistrationModalOpen(false);
            setSelectedEvent(null);
          }}
          event={selectedEvent}
        />
      )}

      {/* Auth Prompt Modal - For guest users */}
      {selectedEvent && !user && (
        <AuthPromptModal
          isOpen={isAuthPromptModalOpen}
          onClose={() => {
            setIsAuthPromptModalOpen(false);
            setSelectedEvent(null);
          }}
          event={selectedEvent}
        />
      )}
    </div>
  );
};

export default EventsPage;