import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Badge } from '@/shared/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { useToast } from '@/shared/hooks/use-toast';
import { eventsRepository } from '@/features/events/data/repo.current';
import { locationRepository } from '@/features/locations/data/repo.current';
import type { Location } from '@/features/locations/types';
import {
  Plus,
  Calendar,
  MapPin,
  Users,
  Clock,
  Edit,
  Trash2,
  Eye,
  Download,
  Search
} from 'lucide-react';

export function AdminEventsManagement() {
  const [currentEvents, setCurrentEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedEventForAttendance, setSelectedEventForAttendance] = useState<any>(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [isEditAttendeeModalOpen, setIsEditAttendeeModalOpen] = useState(false);
  const [editingAttendee, setEditingAttendee] = useState<any>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events
        console.log('[AdminEventsManagement] Fetching events...');
        const eventsResponse = await eventsRepository.listEvents();

        console.log('[AdminEventsManagement] Repository response:', eventsResponse);

        if (eventsResponse.success && eventsResponse.data) {
          console.log('[AdminEventsManagement] Events data:', eventsResponse.data);

          // Separate events into current (upcoming) and past based on isPast field
          const upcoming = eventsResponse.data.filter(event => !event.isPast);
          const past = eventsResponse.data.filter(event => event.isPast);

          console.log('[AdminEventsManagement] Upcoming events:', upcoming.length);
          console.log('[AdminEventsManagement] Past events:', past.length);

          setCurrentEvents(upcoming);
          setPastEvents(past);
        } else {
          console.warn('[AdminEventsManagement] No data in response or unsuccessful:', eventsResponse);
        }

        // Fetch locations
        console.log('[AdminEventsManagement] Fetching locations...');
        const locationsResponse = await locationRepository.getAll();
        console.log('[AdminEventsManagement] Locations:', locationsResponse);
        setLocations(locationsResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load data.",
          variant: "destructive"
        });
      }
    };

    fetchData();
  }, [toast]);

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    locationId: '',
    maxAttendees: '',
    category: '',
    featuredImageId: null,
    contactPersonId: null,
    isActive: true
  });

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.eventDate || !newEvent.startTime || !newEvent.endTime || !newEvent.maxAttendees || !newEvent.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    try {
      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        eventDate: newEvent.eventDate,
        startTime: newEvent.startTime,
        endTime: newEvent.endTime,
        maxAttendees: parseInt(newEvent.maxAttendees) || 0,
        featuredImageId: newEvent.featuredImageId,
        locationId: newEvent.locationId || null,
        category: newEvent.category as 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer',
        contactPersonId: newEvent.contactPersonId,
        isActive: newEvent.isActive
      };

      const response = await eventsRepository.createEvent(eventData);

      if (response.success) {
        setIsCreateModalOpen(false);
        setNewEvent({
          title: '',
          description: '',
          eventDate: '',
          startTime: '',
          endTime: '',
          locationId: '',
          maxAttendees: '',
          category: '',
          featuredImageId: null,
          contactPersonId: null,
          isActive: true
        });

        toast({
          title: "Event Created",
          description: "New event has been created successfully.",
        });

        // Refetch events to update the list
        const eventsResponse = await eventsRepository.listEvents();
        if (eventsResponse.success && eventsResponse.data) {
          const upcoming = eventsResponse.data.filter(event => !event.isPast);
          const past = eventsResponse.data.filter(event => event.isPast);
          setCurrentEvents(upcoming);
          setPastEvents(past);
        }
      }
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      const response = await eventsRepository.deleteEvent(eventId);

      if (response.success) {
        toast({
          title: "Event Deleted",
          description: "Event has been removed successfully.",
        });

        // Refetch events to update the list
        const eventsResponse = await eventsRepository.listEvents();
        if (eventsResponse.success && eventsResponse.data) {
          const upcoming = eventsResponse.data.filter(event => !event.isPast);
          const past = eventsResponse.data.filter(event => event.isPast);
          setCurrentEvents(upcoming);
          setPastEvents(past);
        }
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      toast({
        title: "Error",
        description: "Failed to delete event. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEditEvent = (event: any) => {
    setEditingEvent({
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.eventDate,
      startTime: event.startTime,
      endTime: event.endTime,
      maxAttendees: event.maxAttendees,
      locationId: event.locationId,
      category: event.category,
      featuredImageId: event.featuredImageId,
      contactPersonId: event.contactPersonId,
      isActive: event.isActive
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateEvent = async () => {
    if (!editingEvent.title || !editingEvent.eventDate || !editingEvent.startTime || !editingEvent.endTime || !editingEvent.maxAttendees || !editingEvent.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    try {
      const updateData = {
        id: editingEvent.id,
        title: editingEvent.title,
        description: editingEvent.description,
        eventDate: editingEvent.eventDate,
        startTime: editingEvent.startTime,
        endTime: editingEvent.endTime,
        maxAttendees: typeof editingEvent.maxAttendees === 'string'
          ? parseInt(editingEvent.maxAttendees) || 0
          : editingEvent.maxAttendees,
        featuredImageId: editingEvent.featuredImageId,
        locationId: editingEvent.locationId || null,
        category: editingEvent.category as 'community' | 'holiday' | 'educational' | 'sports' | 'volunteer',
        contactPersonId: editingEvent.contactPersonId,
        isActive: editingEvent.isActive
      };

      const response = await eventsRepository.updateEvent(updateData);

      if (response.success) {
        setIsEditModalOpen(false);
        setEditingEvent(null);

        toast({
          title: "Event Updated",
          description: "Event has been updated successfully.",
        });

        // Refetch events to update the list
        const eventsResponse = await eventsRepository.listEvents();
        if (eventsResponse.success && eventsResponse.data) {
          const upcoming = eventsResponse.data.filter(event => !event.isPast);
          const past = eventsResponse.data.filter(event => event.isPast);
          setCurrentEvents(upcoming);
          setPastEvents(past);
        }
      }
    } catch (error) {
      console.error('Error updating event:', error);
      toast({
        title: "Error",
        description: "Failed to update event. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleEditAttendee = (attendee: any) => {
    setEditingAttendee({ ...attendee });
    setIsEditAttendeeModalOpen(true);
  };

  const handleUpdateAttendee = async () => {
    if (!editingAttendee.numberOfAttendees || editingAttendee.numberOfAttendees < 1) {
      toast({
        title: "Validation Error",
        description: "Number of attendees must be at least 1.",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await eventsRepository.updateRegistration({
        id: editingAttendee.id,
        status: editingAttendee.status,
        numberOfAttendees: editingAttendee.numberOfAttendees
      });

      if (response.success) {
        // Update local state
        setAttendees(attendees.map(attendee =>
          attendee.id === editingAttendee.id ? { ...attendee, ...editingAttendee } : attendee
        ));

        setIsEditAttendeeModalOpen(false);
        setEditingAttendee(null);

        toast({
          title: "Registration Updated",
          description: "Registration has been updated successfully.",
        });
      }
    } catch (error) {
      console.error('Error updating registration:', error);
      toast({
        title: "Error",
        description: "Failed to update registration. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return <Badge className="bg-green-500">Active</Badge>;
    } else {
      return <Badge variant="secondary">Inactive</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      community: 'bg-blue-500',
      holiday: 'bg-purple-500',
      educational: 'bg-green-500',
      sports: 'bg-orange-500',
      volunteer: 'bg-pink-500'
    };
    return <Badge className={colors[category] || 'bg-gray-500'}>{category}</Badge>;
  };

  const handleViewAttendance = async (event: any) => {
    setSelectedEventForAttendance(event);
    setIsAttendanceModalOpen(true);

    try {
      const response = await eventsRepository.listRegistrations({ eventId: event.id });
      if (response.success && response.data) {
        setAttendees(response.data);
      }
    } catch (error) {
      console.error('Error fetching attendees:', error);
      toast({
        title: "Error",
        description: "Failed to load attendees.",
        variant: "destructive"
      });
    }
  };

  const getEventAttendees = (eventId: string) => {
    return attendees.filter(attendee => attendee.eventId === eventId);
  };

  const filteredCurrentEvents = currentEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPastEvents = pastEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Events Management</h1>
          <p className="text-muted-foreground">
            Create and manage community events and track attendance.
          </p>
        </div>
        
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title *</Label>
                  <Input
                    id="title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    placeholder="Enter event title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newEvent.category}
                    onValueChange={(value) => setNewEvent({ ...newEvent, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="community">Community</SelectItem>
                      <SelectItem value="holiday">Holiday</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="volunteer">Volunteer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  placeholder="Enter event description"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Date *</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={newEvent.eventDate}
                    onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time *</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time *</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxAttendees">Max Attendees *</Label>
                  <Input
                    id="maxAttendees"
                    type="number"
                    value={newEvent.maxAttendees}
                    onChange={(e) => setNewEvent({ ...newEvent, maxAttendees: e.target.value })}
                    placeholder="50"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="locationId">Location</Label>
                  <Select
                    value={newEvent.locationId}
                    onValueChange={(value) => setNewEvent({ ...newEvent, locationId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateEvent}>
                Create Event
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="current" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="current">Current Events</TabsTrigger>
          <TabsTrigger value="past">Past Events</TabsTrigger>
        </TabsList>

        {/* Current Events */}
        <TabsContent value="current" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Active Events ({filteredCurrentEvents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Registration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCurrentEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{event.title}</div>
                            <div className="text-sm text-muted-foreground">{event.description}</div>
                            {event.category && (
                              <div className="mt-1">
                                {getCategoryBadge(event.category)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{event.eventDate}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{event.startTime} - {event.endTime}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className={event.location ? "" : "text-muted-foreground"}>
                              {event.location || "Not set"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>{event.currentAttendees}/{event.maxAttendees}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${(event.currentAttendees / event.maxAttendees) * 100}%` }}
                            ></div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(event.isActive)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleEditEvent(event)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleViewAttendance(event)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteEvent(event.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Past Events */}
        <TabsContent value="past" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search past events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Completed Events ({filteredPastEvents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Attendance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPastEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{event.title}</div>
                            <div className="text-sm text-muted-foreground">{event.description}</div>
                            {event.category && (
                              <div className="mt-1">
                                {getCategoryBadge(event.category)}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{event.eventDate}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className={event.location ? "" : "text-muted-foreground"}>
                              {event.location || "Not set"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {event.currentAttendees} registered
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Max: {event.maxAttendees}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(event.isActive)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleViewAttendance(event)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Event Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
          </DialogHeader>
          {editingEvent && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Event Title *</Label>
                  <Input
                    id="edit-title"
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    placeholder="Enter event title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-category">Category</Label>
                  <Select
                    value={editingEvent.category}
                    onValueChange={(value) => setEditingEvent({ ...editingEvent, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="community">Community</SelectItem>
                      <SelectItem value="holiday">Holiday</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="volunteer">Volunteer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  placeholder="Enter event description"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-eventDate">Date *</Label>
                  <Input
                    id="edit-eventDate"
                    type="date"
                    value={editingEvent.eventDate}
                    onChange={(e) => setEditingEvent({ ...editingEvent, eventDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-startTime">Start Time *</Label>
                  <Input
                    id="edit-startTime"
                    type="time"
                    value={editingEvent.startTime}
                    onChange={(e) => setEditingEvent({ ...editingEvent, startTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-endTime">End Time *</Label>
                  <Input
                    id="edit-endTime"
                    type="time"
                    value={editingEvent.endTime}
                    onChange={(e) => setEditingEvent({ ...editingEvent, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-maxAttendees">Max Attendees *</Label>
                  <Input
                    id="edit-maxAttendees"
                    type="number"
                    value={editingEvent.maxAttendees}
                    onChange={(e) => setEditingEvent({ ...editingEvent, maxAttendees: parseInt(e.target.value) || 0 })}
                    placeholder="50"
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-locationId">Location</Label>
                  <Select
                    value={editingEvent.locationId || ''}
                    onValueChange={(value) => setEditingEvent({ ...editingEvent, locationId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => {
              setIsEditModalOpen(false);
              setEditingEvent(null);
            }}>
              Cancel
            </Button>
            <Button onClick={handleUpdateEvent}>
              Update Event
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Registration Modal */}
      <Dialog open={isEditAttendeeModalOpen} onOpenChange={setIsEditAttendeeModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Registration</DialogTitle>
          </DialogHeader>
          {editingAttendee && (
            <div className="grid gap-4 py-4">
              <div className="bg-muted p-3 rounded-lg">
                <div className="text-sm font-medium">
                  {editingAttendee.registeredForUserName || 'Unknown User'}
                </div>
                <div className="text-xs text-muted-foreground">
                  Registered: {editingAttendee.registeredDate}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="attendee-count">Number of Attendees *</Label>
                <Input
                  id="attendee-count"
                  type="number"
                  value={editingAttendee.numberOfAttendees}
                  onChange={(e) => setEditingAttendee({ ...editingAttendee, numberOfAttendees: parseInt(e.target.value) || 1 })}
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="attendee-status">Status *</Label>
                <Select
                  value={editingAttendee.status}
                  onValueChange={(value) => setEditingAttendee({ ...editingAttendee, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="registered">Registered</SelectItem>
                    <SelectItem value="attended">Attended</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no_show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => {
              setIsEditAttendeeModalOpen(false);
              setEditingAttendee(null);
            }}>
              Cancel
            </Button>
            <Button onClick={handleUpdateAttendee}>
              Update Registration
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Attendance Modal */}
      <Dialog open={isAttendanceModalOpen} onOpenChange={setIsAttendanceModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Attendee List - {selectedEventForAttendance?.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedEventForAttendance && (
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <h4 className="font-medium">{selectedEventForAttendance.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedEventForAttendance.eventDate} | {selectedEventForAttendance.startTime} - {selectedEventForAttendance.endTime}
                  </p>
                </div>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export List
                </Button>
              </div>
            )}
            
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Registration Date</TableHead>
                    <TableHead>Number of Attendees</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedEventForAttendance && getEventAttendees(selectedEventForAttendance.id).map((attendee) => (
                    <TableRow key={attendee.id}>
                      <TableCell className="font-medium">
                        <div className="font-medium">
                          {attendee.registeredForUserName || 'Unknown User'}
                        </div>
                        {attendee.registeredByUserName && attendee.registeredByUserId !== attendee.registeredForUserId && (
                          <div className="text-xs text-muted-foreground">
                            Registered by: {attendee.registeredByUserName}
                          </div>
                        )}
                        {attendee.registeredForHouseholdMemberId && (
                          <div className="text-xs text-muted-foreground">
                            Household Member: {attendee.registeredForHouseholdMemberId.substring(0, 8)}...
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{attendee.registeredDate}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{attendee.numberOfAttendees || 1}</div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            attendee.status === 'registered'
                              ? 'bg-blue-100 text-blue-800'
                              : attendee.status === 'attended'
                              ? 'bg-green-100 text-green-800'
                              : attendee.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }
                        >
                          {attendee.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditAttendee(attendee)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {selectedEventForAttendance && getEventAttendees(selectedEventForAttendance.id).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No attendees registered yet.</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}