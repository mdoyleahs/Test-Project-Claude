import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Search, Filter, UserCheck, AlertCircle, Clock, Mail, Phone, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Volunteer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  waiverStatus: 'active' | 'expired' | 'pending' | 'none';
  waiverExpiration?: string;
  totalHours: number;
  lastActive?: string;
  status: 'active' | 'inactive' | 'pending';
  householdSize: number;
  registrationDate: string;
}

interface VolunteerListProps {
  onSelectVolunteer: (id: string) => void;
}

export const VolunteerList: React.FC<VolunteerListProps> = ({ onSelectVolunteer }) => {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [filteredVolunteers, setFilteredVolunteers] = useState<Volunteer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [waiverFilter, setWaiverFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVolunteers();
  }, []);

  useEffect(() => {
    filterVolunteers();
  }, [searchTerm, statusFilter, waiverFilter, volunteers]);

  const fetchVolunteers = async () => {
    setLoading(true);
    try {
      // Mock data for now - will be replaced with actual API call
      const mockVolunteers: Volunteer[] = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '(555) 123-4567',
          waiverStatus: 'active',
          waiverExpiration: '2025-12-31',
          totalHours: 120,
          lastActive: '2025-01-20',
          status: 'active',
          householdSize: 4,
          registrationDate: '2023-06-15',
        },
        {
          id: '2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@example.com',
          phone: '(555) 987-6543',
          waiverStatus: 'expired',
          waiverExpiration: '2024-12-31',
          totalHours: 85,
          lastActive: '2025-01-15',
          status: 'active',
          householdSize: 2,
          registrationDate: '2023-09-20',
        },
        {
          id: '3',
          firstName: 'Mike',
          lastName: 'Johnson',
          email: 'mike.j@example.com',
          phone: '(555) 456-7890',
          waiverStatus: 'pending',
          totalHours: 0,
          status: 'pending',
          householdSize: 1,
          registrationDate: '2025-01-18',
        },
        {
          id: '4',
          firstName: 'Sarah',
          lastName: 'Williams',
          email: 'sarah.w@example.com',
          phone: '(555) 321-9876',
          waiverStatus: 'active',
          waiverExpiration: '2025-06-30',
          totalHours: 200,
          lastActive: '2025-01-21',
          status: 'active',
          householdSize: 3,
          registrationDate: '2022-03-10',
        },
      ];
      setVolunteers(mockVolunteers);
    } catch (error) {
      console.error('Error fetching volunteers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterVolunteers = () => {
    let filtered = [...volunteers];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(v =>
        `${v.firstName} ${v.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.phone.includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(v => v.status === statusFilter);
    }

    // Waiver filter
    if (waiverFilter !== 'all') {
      filtered = filtered.filter(v => v.waiverStatus === waiverFilter);
    }

    setFilteredVolunteers(filtered);
  };

  const getWaiverBadge = (status: string, expiration?: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">None</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-blue-100 text-blue-800">Active</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
      case 'pending':
        return <Badge className="bg-orange-100 text-orange-800">Pending</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Volunteer Directory</CardTitle>
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Select value={waiverFilter} onValueChange={setWaiverFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by waiver" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Waivers</SelectItem>
              <SelectItem value="active">Active Waiver</SelectItem>
              <SelectItem value="expired">Expired Waiver</SelectItem>
              <SelectItem value="pending">Pending Waiver</SelectItem>
              <SelectItem value="none">No Waiver</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Waiver</TableHead>
                <TableHead>Expiration</TableHead>
                <TableHead>Total Hours</TableHead>
                <TableHead>Household</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    Loading volunteers...
                  </TableCell>
                </TableRow>
              ) : filteredVolunteers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    No volunteers found
                  </TableCell>
                </TableRow>
              ) : (
                filteredVolunteers.map((volunteer) => (
                  <TableRow key={volunteer.id}>
                    <TableCell className="font-medium">
                      {volunteer.firstName} {volunteer.lastName}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3" />
                          {volunteer.email}
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3" />
                          {volunteer.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(volunteer.status)}</TableCell>
                    <TableCell>{getWaiverBadge(volunteer.waiverStatus, volunteer.waiverExpiration)}</TableCell>
                    <TableCell>
                      {volunteer.waiverExpiration ? (
                        <div className="flex items-center gap-1">
                          {new Date(volunteer.waiverExpiration) < new Date() && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          {format(new Date(volunteer.waiverExpiration), 'MMM dd, yyyy')}
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-gray-400" />
                        {volunteer.totalHours}h
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <UserCheck className="h-4 w-4 text-gray-400" />
                        {volunteer.householdSize}
                      </div>
                    </TableCell>
                    <TableCell>
                      {volunteer.lastActive
                        ? format(new Date(volunteer.lastActive), 'MMM dd, yyyy')
                        : 'Never'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSelectVolunteer(volunteer.id)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};