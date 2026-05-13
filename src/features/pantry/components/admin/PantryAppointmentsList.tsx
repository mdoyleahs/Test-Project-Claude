import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog';
import { Textarea } from '@/shared/components/ui/textarea';
import { Calendar, Clock, User, Users, Phone, Mail, MapPin, Package, Shirt, Search, Filter, Edit, Trash2, Plus, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { getPantryAppointments, updatePantryAppointment, deletePantryAppointment, PantryAppointment } from '@/data/mockPantryData';
import { toast } from '@/shared/hooks/use-toast';
import { format, parseISO, startOfDay, endOfDay, isAfter, isBefore, isToday, isTomorrow, addDays, subDays } from 'date-fns';
import PantryAppointmentModal from './PantryAppointmentModal';

const ITEMS_PER_PAGE = 10;

const PantryAppointmentsList = () => {
  const [appointments, setAppointments] = useState<PantryAppointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<PantryAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'food' | 'clothing'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'completed' | 'cancelled' | 'no-show'>('all');
  const [filterTime, setFilterTime] = useState<'all' | 'upcoming' | 'past' | 'today' | 'tomorrow' | 'week'>('upcoming');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAppointment, setSelectedAppointment] = useState<PantryAppointment | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');

  useEffect(() => {
    loadAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, filterType, filterStatus, filterTime]);

  const loadAppointments = () => {
    setLoading(true);
    const data = getPantryAppointments();
    setAppointments(data.sort((a, b) => {
      const dateCompare = b.appointmentDate.localeCompare(a.appointmentDate);
      if (dateCompare !== 0) return dateCompare;
      return b.appointmentTime.localeCompare(a.appointmentTime);
    }));
    setLoading(false);
  };

  const filterAppointments = () => {
    let filtered = [...appointments];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.userPhone.includes(searchTerm)
      );
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(apt => apt.pantryType === filterType);
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(apt => apt.status === filterStatus);
    }

    // Time filter
    const today = startOfDay(new Date());
    const tomorrow = startOfDay(addDays(new Date(), 1));
    const weekFromNow = startOfDay(addDays(new Date(), 7));

    switch (filterTime) {
      case 'upcoming':
        filtered = filtered.filter(apt => {
          const aptDate = parseISO(apt.appointmentDate);
          return isAfter(aptDate, subDays(today, 1)) && apt.status === 'scheduled';
        });
        break;
      case 'past':
        filtered = filtered.filter(apt => {
          const aptDate = parseISO(apt.appointmentDate);
          return isBefore(aptDate, today) || apt.status !== 'scheduled';
        });
        break;
      case 'today':
        filtered = filtered.filter(apt => {
          const aptDate = parseISO(apt.appointmentDate);
          return isToday(aptDate);
        });
        break;
      case 'tomorrow':
        filtered = filtered.filter(apt => {
          const aptDate = parseISO(apt.appointmentDate);
          return isTomorrow(aptDate);
        });
        break;
      case 'week':
        filtered = filtered.filter(apt => {
          const aptDate = parseISO(apt.appointmentDate);
          return isAfter(aptDate, subDays(today, 1)) && isBefore(aptDate, weekFromNow);
        });
        break;
    }

    setFilteredAppointments(filtered);
    setCurrentPage(1);
  };

  const handleEditAppointment = (appointment: PantryAppointment) => {
    setSelectedAppointment(appointment);
    setIsEditDialogOpen(true);
  };

  const handleDeleteAppointment = (appointment: PantryAppointment) => {
    setSelectedAppointment(appointment);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedAppointment) {
      deletePantryAppointment(selectedAppointment.id);
      loadAppointments();
      toast({
        title: 'Appointment Deleted',
        description: 'The appointment has been removed successfully.',
      });
      setIsDeleteDialogOpen(false);
      setSelectedAppointment(null);
    }
  };

  const handleCompleteAppointment = (appointment: PantryAppointment) => {
    setSelectedAppointment(appointment);
    setCompletionNotes('');
    setIsCompleteDialogOpen(true);
  };

  const confirmComplete = () => {
    if (selectedAppointment) {
      const updatedAppointment = {
        ...selectedAppointment,
        status: 'completed' as const,
        notes: completionNotes || selectedAppointment.notes
      };
      updatePantryAppointment(selectedAppointment.id, updatedAppointment);
      loadAppointments();
      toast({
        title: 'Appointment Completed',
        description: `Appointment for ${selectedAppointment.userName} has been marked as completed.`,
      });
      setIsCompleteDialogOpen(false);
      setSelectedAppointment(null);
      setCompletionNotes('');
    }
  };

  const saveAppointmentChanges = () => {
    if (selectedAppointment) {
      updatePantryAppointment(selectedAppointment.id, selectedAppointment);
      loadAppointments();
      toast({
        title: 'Appointment Updated',
        description: 'The appointment has been updated successfully.',
      });
      setIsEditDialogOpen(false);
      setSelectedAppointment(null);
    }
  };

  const getStatusBadgeVariant = (status: PantryAppointment['status']) => {
    switch (status) {
      case 'scheduled':
        return 'default';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'secondary';
      case 'no-show':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getPantryIcon = (type: 'food' | 'clothing') => {
    return type === 'food' ? <Package className="h-4 w-4" /> : <Shirt className="h-4 w-4" />;
  };

  // Pagination
  const totalPages = Math.ceil(filteredAppointments.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentAppointments = filteredAppointments.slice(startIndex, endIndex);

  if (loading) {
    return <div className="text-center py-8">Loading appointments...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Appointment Filters</CardTitle>
          <CardDescription>Filter and search pantry appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Name, email, or phone"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="filter-time">Time Period</Label>
              <Select value={filterTime} onValueChange={(value) => setFilterTime(value as typeof filterTime)}>
                <SelectTrigger id="filter-time" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="week">Next 7 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="filter-type">Pantry Type</Label>
              <Select value={filterType} onValueChange={(value) => setFilterType(value as typeof filterType)}>
                <SelectTrigger id="filter-type" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="food">Food Pantry</SelectItem>
                  <SelectItem value="clothing">Clothing Pantry</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="filter-status">Status</Label>
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as typeof filterStatus)}>
                <SelectTrigger id="filter-status" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="no-show">No Show</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={loadAppointments} variant="outline" className="w-full">
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Appointments</CardTitle>
              <CardDescription>
                Showing {startIndex + 1} to {Math.min(endIndex, filteredAppointments.length)} of {filteredAppointments.length} appointments
              </CardDescription>
            </div>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Appointment
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Household</TableHead>
                  <TableHead>Contact & Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentAppointments.map(appointment => (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {format(parseISO(appointment.appointmentDate), 'MMM dd, yyyy')}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {appointment.appointmentTime} ({appointment.duration} min)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getPantryIcon(appointment.pantryType)}
                        <span className="capitalize">{appointment.pantryType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{appointment.userName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{appointment.householdSize}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{appointment.userEmail}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{appointment.userPhone}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{appointment.userAddress}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(appointment.status)}>
                        {appointment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {appointment.notes ? (
                        <span className="text-sm text-muted-foreground line-clamp-2">
                          {appointment.notes}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditAppointment(appointment)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteAppointment(appointment)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        {appointment.status === 'scheduled' && (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleCompleteAppointment(appointment)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Complete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {currentAppointments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No appointments found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Appointment</DialogTitle>
            <DialogDescription>
              Update appointment details for {selectedAppointment?.userName}
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={selectedAppointment.status}
                  onValueChange={(value) => setSelectedAppointment({
                    ...selectedAppointment,
                    status: value as PantryAppointment['status'],
                  })}
                >
                  <SelectTrigger id="edit-status" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no-show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  value={selectedAppointment.notes || ''}
                  onChange={(e) => setSelectedAppointment({
                    ...selectedAppointment,
                    notes: e.target.value,
                  })}
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveAppointmentChanges}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete Appointment Dialog */}
      <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Appointment</DialogTitle>
            <DialogDescription>
              Mark this appointment for {selectedAppointment?.userName} as completed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedAppointment && (
              <div className="bg-muted p-3 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{selectedAppointment.userName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {format(parseISO(selectedAppointment.appointmentDate), 'MMM dd, yyyy')} at {selectedAppointment.appointmentTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {getPantryIcon(selectedAppointment.pantryType)}
                  <span className="text-sm capitalize">{selectedAppointment.pantryType} Pantry</span>
                </div>
              </div>
            )}
            <div>
              <Label htmlFor="completion-notes">Completion Notes (Optional)</Label>
              <Textarea
                id="completion-notes"
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Add any notes about this appointment..."
                className="mt-1"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCompleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmComplete}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Complete Appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this appointment for {selectedAppointment?.userName}?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Appointment Modal */}
      <PantryAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={() => {
          loadAppointments();
          setIsCreateModalOpen(false);
        }}
      />
    </div>
  );
};

export default PantryAppointmentsList;