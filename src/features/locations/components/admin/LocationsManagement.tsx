import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog';
import {
  Plus,
  Building,
  MapPin,
  Edit,
  Trash2,
  Search,
  Loader2
} from 'lucide-react';
import {
  useLocations,
  useCreateLocation,
  useUpdateLocation,
  useDeleteLocation
} from '../../hooks/useLocations';
import { Location, CreateLocationDTO } from '../../types';

export function LocationsManagement() {
  const { data: locations = [], isLoading } = useLocations();
  const createLocationMutation = useCreateLocation();
  const updateLocationMutation = useUpdateLocation();
  const deleteLocationMutation = useDeleteLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);

  const [newLocation, setNewLocation] = useState<CreateLocationDTO>({
    title: '',
    street_address: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'USA'
  });

  const handleCreateLocation = async () => {
    if (!newLocation.title) {
      return;
    }

    await createLocationMutation.mutateAsync(newLocation);
    resetForm();
  };

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location);
    setNewLocation({
      title: location.title,
      street_address: location.street_address || '',
      address_line_2: location.address_line_2 || '',
      city: location.city || '',
      state: location.state || '',
      postal_code: location.postal_code || '',
      country: location.country
    });
    setIsCreateModalOpen(true);
  };

  const handleUpdateLocation = async () => {
    if (!newLocation.title) {
      return;
    }

    if (!editingLocation) return;

    await updateLocationMutation.mutateAsync({
      id: editingLocation.id,
      data: newLocation
    });
    resetForm();
  };

  const handleDeleteLocation = async (locationId: string) => {
    await deleteLocationMutation.mutateAsync(locationId);
  };

  const resetForm = () => {
    setIsCreateModalOpen(false);
    setEditingLocation(null);
    setNewLocation({
      title: '',
      street_address: '',
      address_line_2: '',
      city: '',
      state: '',
      postal_code: '',
      country: 'USA'
    });
  };

  const filteredLocations = locations.filter(location =>
    location.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (location.street_address && location.street_address.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (location.city && location.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (location.state && location.state.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatAddress = (location: Location) => {
    const parts = [];
    if (location.street_address) parts.push(location.street_address);
    if (location.address_line_2) parts.push(location.address_line_2);
    if (location.city || location.state || location.postal_code) {
      const cityStateParts = [location.city, location.state].filter(Boolean).join(', ');
      const cityStateZip = [cityStateParts, location.postal_code].filter(Boolean).join(' ');
      if (cityStateZip) parts.push(cityStateZip);
    }
    return parts.join(', ') || 'No address';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ministry Locations</h1>
          <p className="text-muted-foreground">
            Manage ministry locations and addresses for volunteer opportunities.
          </p>
        </div>
        
        <Dialog open={isCreateModalOpen} onOpenChange={(open) => {
          setIsCreateModalOpen(open);
          if (!open) {
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Location
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingLocation ? 'Edit Ministry Location' : 'Add New Ministry Location'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Location Title *</Label>
                <Input
                  id="title"
                  value={newLocation.title}
                  onChange={(e) => setNewLocation({ ...newLocation, title: e.target.value })}
                  placeholder="e.g., Kansas City Dream Center"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="street_address">Street Address</Label>
                <Input
                  id="street_address"
                  value={newLocation.street_address}
                  onChange={(e) => setNewLocation({ ...newLocation, street_address: e.target.value })}
                  placeholder="1000 E 11th St"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line_2">Address Line 2</Label>
                <Input
                  id="address_line_2"
                  value={newLocation.address_line_2}
                  onChange={(e) => setNewLocation({ ...newLocation, address_line_2: e.target.value })}
                  placeholder="Suite 200, Apt 4B, etc."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={newLocation.city}
                    onChange={(e) => setNewLocation({ ...newLocation, city: e.target.value })}
                    placeholder="Kansas City"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={newLocation.state}
                    onChange={(e) => setNewLocation({ ...newLocation, state: e.target.value })}
                    placeholder="Missouri"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={newLocation.postal_code}
                    onChange={(e) => setNewLocation({ ...newLocation, postal_code: e.target.value })}
                    placeholder="64106"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={newLocation.country}
                    onChange={(e) => setNewLocation({ ...newLocation, country: e.target.value })}
                    placeholder="USA"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={resetForm} disabled={createLocationMutation.isPending || updateLocationMutation.isPending}>
                Cancel
              </Button>
              <Button
                onClick={editingLocation ? handleUpdateLocation : handleCreateLocation}
                disabled={createLocationMutation.isPending || updateLocationMutation.isPending}
              >
                {(createLocationMutation.isPending || updateLocationMutation.isPending) && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editingLocation ? 'Update' : 'Add'} Location
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Ministry Locations ({filteredLocations.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLocations.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location Title</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Date Added</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLocations.map((location) => (
                    <TableRow key={location.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{location.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{formatAddress(location)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {new Date(location.created_at).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditLocation(location)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteLocation(location.id)}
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
          ) : (
            <div className="text-center py-20">
              <Building className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Ministry Locations</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first ministry location.
              </p>
              <Button 
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Your First Location
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}