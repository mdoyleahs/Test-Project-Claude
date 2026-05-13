import React, { useState, useEffect } from 'react';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Card } from '@/shared/components/ui/card';
import { MapPin } from 'lucide-react';
import { getAuthHeaders } from '@/shared/utils/apiConfig';

interface Address {
  id: string;
  street: string;
  line_2?: string;
  city: string;
  state: string;
  zip: string;
  country?: string;
}

interface Location {
  id: string;
  name: string;
  address_id?: string;
  address?: Address;
}

interface LocationSelectorWithAddressProps {
  value?: string;
  onChange: (locationId: string) => void;
  label?: string;
  required?: boolean;
}

export function LocationSelectorWithAddress({
  value,
  onChange,
  label = "Location",
  required = false
}: LocationSelectorWithAddressProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  // Load locations on component mount
  useEffect(() => {
    loadLocations();
  }, []);

  // When value changes, find and set the selected location
  useEffect(() => {
    if (value && locations.length > 0) {
      const location = locations.find(l => l.id === value);
      if (location) {
        setSelectedLocation(location);
        if (location.address_id && !location.address) {
          loadLocationAddress(location);
        }
      }
    } else {
      setSelectedLocation(null);
    }
  }, [value, locations]);

  const loadLocations = async () => {
    setIsLoadingLocations(true);
    try {
      const response = await fetch(`${apiUrl}/api/locations/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to fetch locations');
      }

      const data = await response.json();
      // Map the response to match our expected structure
      const mappedLocations = data.data.map((loc: any) => ({
        id: loc.id,
        name: loc.title || loc.name,
        address_id: loc.address_id,
        // If the address is already included in the response, use it
        address: loc.address ? {
          id: loc.address.id,
          street: loc.street_address || loc.address.street,
          line_2: loc.address_line_2 || loc.address.line_2,
          city: loc.city || loc.address.city,
          state: loc.state || loc.address.state,
          zip: loc.postal_code || loc.address.zip,
          country: loc.country || loc.address.country
        } : undefined
      }));

      setLocations(mappedLocations);
    } catch (error) {
      console.error('Failed to load locations:', error);
      // Fallback to mock locations for development
      const mockLocations: Location[] = [
        {
          id: '1',
          name: 'Main Campus',
          address: {
            id: '1',
            street: '123 Dream Center Way',
            line_2: 'Building A',
            city: 'Kansas City',
            state: 'MO',
            zip: '64111',
            country: 'USA'
          }
        },
        {
          id: '2',
          name: 'East Location',
          address: {
            id: '2',
            street: '456 Community Drive',
            city: 'Independence',
            state: 'MO',
            zip: '64050',
            country: 'USA'
          }
        },
        {
          id: '3',
          name: 'North Location',
          address: {
            id: '3',
            street: '789 Service Road',
            line_2: 'Suite 200',
            city: 'Liberty',
            state: 'MO',
            zip: '64068',
            country: 'USA'
          }
        }
      ];
      setLocations(mockLocations);
    } finally {
      setIsLoadingLocations(false);
    }
  };

  const loadLocationAddress = async (location: Location) => {
    if (!location.address_id) return;

    setIsLoadingAddress(true);
    try {
      const response = await fetch(`${apiUrl}/api/addresses/${location.address_id}/`, {
        method: 'GET',
        headers: await getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to fetch address');
      }

      const data = await response.json();
      const address = data.data;

      // Update the location with the fetched address
      const updatedLocation = {
        ...location,
        address: {
          id: address.id,
          street: address.street,
          line_2: address.line_2,
          city: address.city,
          state: address.state,
          zip: address.zip,
          country: address.country
        }
      };

      setSelectedLocation(updatedLocation);

      // Update the locations array with the address data
      setLocations(prev => prev.map(l =>
        l.id === location.id ? updatedLocation : l
      ));
    } catch (error) {
      console.error('Failed to load address:', error);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleLocationChange = (locationId: string) => {
    onChange(locationId);
    const location = locations.find(l => l.id === locationId);
    if (location) {
      setSelectedLocation(location);
      if (location.address_id && !location.address) {
        loadLocationAddress(location);
      }
    }
  };

  const formatAddress = (address: Address) => {
    const parts = [];
    parts.push(address.street);
    if (address.line_2) parts.push(address.line_2);
    parts.push(`${address.city}, ${address.state} ${address.zip}`);
    if (address.country && address.country !== 'USA' && address.country !== 'United States') {
      parts.push(address.country);
    }
    return parts;
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="location">
          {label} {required && '*'}
        </Label>
        <Select
          value={value}
          onValueChange={handleLocationChange}
          disabled={isLoadingLocations}
        >
          <SelectTrigger id="location">
            <SelectValue placeholder={isLoadingLocations ? "Loading locations..." : "Select a location"} />
          </SelectTrigger>
          <SelectContent>
            {locations.map(location => (
              <SelectItem key={location.id} value={location.id}>
                {location.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedLocation && (
        <Card className="p-3 bg-muted/50">
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
            <div className="text-sm">
              {isLoadingAddress ? (
                <p className="text-muted-foreground">Loading address...</p>
              ) : selectedLocation.address ? (
                <div className="space-y-0.5">
                  {formatAddress(selectedLocation.address).map((line, index) => (
                    <p key={index} className={index === 0 ? "font-medium" : "text-muted-foreground"}>
                      {line}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic">No address available for this location</p>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}