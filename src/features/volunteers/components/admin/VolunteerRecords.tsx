import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { 
  History, Calendar, Clock, MapPin, User, CheckCircle, 
  XCircle, Search, Filter, Download, FileText 
} from 'lucide-react';
import { format } from 'date-fns';

interface VolunteerRecord {
  id: string;
  volunteerId: string;
  volunteerName: string;
  opportunityId: string;
  opportunityTitle: string;
  date: string;
  startTime: string;
  endTime: string;
  hoursServed: number;
  location: string;
  category: string;
  status: 'attended' | 'no-show' | 'cancelled' | 'pending';
  checkInTime?: string;
  checkOutTime?: string;
  supervisor?: string;
  notes?: string;
  tasks?: string[];
}

interface VolunteerRecordsProps {
  volunteerId?: string | null;
}

export const VolunteerRecords: React.FC<VolunteerRecordsProps> = ({ volunteerId }) => {
  const [records, setRecords] = useState<VolunteerRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<VolunteerRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, [volunteerId]);

  useEffect(() => {
    filterRecords();
  }, [searchTerm, statusFilter, categoryFilter, dateRange, records]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      // Mock data - will be replaced with actual API call
      const mockRecords: VolunteerRecord[] = [
        {
          id: '1',
          volunteerId: volunteerId || '1',
          volunteerName: 'John Doe',
          opportunityId: '1',
          opportunityTitle: 'Food Distribution - Saturday Morning',
          date: '2025-01-18',
          startTime: '08:00',
          endTime: '12:00',
          hoursServed: 4,
          location: 'Main Campus',
          category: 'Food Distribution',
          status: 'attended',
          checkInTime: '07:55',
          checkOutTime: '12:05',
          supervisor: 'Mary Johnson',
          tasks: ['Setup', 'Food sorting', 'Distribution', 'Cleanup'],
        },
        {
          id: '2',
          volunteerId: volunteerId || '1',
          volunteerName: 'John Doe',
          opportunityId: '2',
          opportunityTitle: 'Community Christmas Event',
          date: '2024-12-21',
          startTime: '14:00',
          endTime: '18:00',
          hoursServed: 4,
          location: 'Community Center',
          category: 'Community Events',
          status: 'attended',
          checkInTime: '13:50',
          checkOutTime: '18:10',
          supervisor: 'Robert Smith',
          notes: 'Helped with gift wrapping station',
        },
        {
          id: '3',
          volunteerId: volunteerId || '2',
          volunteerName: 'Jane Smith',
          opportunityId: '3',
          opportunityTitle: 'Youth Tutoring Program',
          date: '2025-01-15',
          startTime: '16:00',
          endTime: '18:00',
          hoursServed: 0,
          location: 'Education Wing',
          category: 'Education',
          status: 'no-show',
          supervisor: 'Lisa Anderson',
          notes: 'Did not attend - no prior notice',
        },
        {
          id: '4',
          volunteerId: volunteerId || '1',
          volunteerName: 'John Doe',
          opportunityId: '4',
          opportunityTitle: 'Building Maintenance Day',
          date: '2025-01-11',
          startTime: '09:00',
          endTime: '13:00',
          hoursServed: 4,
          location: 'Main Campus',
          category: 'Maintenance',
          status: 'attended',
          checkInTime: '08:55',
          checkOutTime: '13:15',
          supervisor: 'Tom Wilson',
          tasks: ['Painting', 'Minor repairs', 'Landscaping'],
        },
        {
          id: '5',
          volunteerId: volunteerId || '3',
          volunteerName: 'Mike Johnson',
          opportunityId: '5',
          opportunityTitle: 'Administrative Support',
          date: '2025-01-25',
          startTime: '10:00',
          endTime: '14:00',
          hoursServed: 0,
          location: 'Office',
          category: 'Administrative',
          status: 'pending',
        },
      ];
      
      // Filter by volunteerId if provided
      const filtered = volunteerId 
        ? mockRecords.filter(r => r.volunteerId === volunteerId)
        : mockRecords;
      
      setRecords(filtered);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRecords = () => {
    let filtered = [...records];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.opportunityTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.volunteerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(r => r.category === categoryFilter);
    }

    // Date range filter
    if (dateRange !== 'all') {
      const today = new Date();
      const recordDate = (record: VolunteerRecord) => new Date(record.date);
      
      switch (dateRange) {
        case 'week':
          const weekAgo = new Date(today.setDate(today.getDate() - 7));
          filtered = filtered.filter(r => recordDate(r) >= weekAgo);
          break;
        case 'month':
          const monthAgo = new Date(today.setMonth(today.getMonth() - 1));
          filtered = filtered.filter(r => recordDate(r) >= monthAgo);
          break;
        case 'quarter':
          const quarterAgo = new Date(today.setMonth(today.getMonth() - 3));
          filtered = filtered.filter(r => recordDate(r) >= quarterAgo);
          break;
        case 'year':
          const yearAgo = new Date(today.setFullYear(today.getFullYear() - 1));
          filtered = filtered.filter(r => recordDate(r) >= yearAgo);
          break;
      }
    }

    setFilteredRecords(filtered);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; icon: any; label: string }> = {
      attended: { 
        className: 'bg-green-100 text-green-800', 
        icon: CheckCircle,
        label: 'Attended' 
      },
      'no-show': { 
        className: 'bg-red-100 text-red-800', 
        icon: XCircle,
        label: 'No Show' 
      },
      cancelled: { 
        className: 'bg-gray-100 text-gray-800', 
        icon: XCircle,
        label: 'Cancelled' 
      },
      pending: { 
        className: 'bg-yellow-100 text-yellow-800', 
        icon: Clock,
        label: 'Pending' 
      },
    };
    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;
    return (
      <Badge className={`${variant.className} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {variant.label}
      </Badge>
    );
  };

  const exportRecords = () => {
    console.log('Exporting records...');
    // Implement export logic
  };

  const totalHours = filteredRecords.reduce((sum, record) => sum + record.hoursServed, 0);
  const attendanceRate = filteredRecords.length > 0
    ? Math.round((filteredRecords.filter(r => r.status === 'attended').length / filteredRecords.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Volunteer Records
              </CardTitle>
              <CardDescription>
                {volunteerId ? 'Individual volunteer history' : 'All volunteer activity records'}
              </CardDescription>
            </div>
            <Button variant="outline" onClick={exportRecords}>
              <Download className="h-4 w-4 mr-2" />
              Export Records
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Records</p>
                    <p className="text-2xl font-bold">{filteredRecords.length}</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Hours</p>
                    <p className="text-2xl font-bold">{totalHours}h</p>
                  </div>
                  <Clock className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Attendance Rate</p>
                    <p className="text-2xl font-bold">{attendanceRate}%</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search opportunities, locations..."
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
                <SelectItem value="attended">Attended</SelectItem>
                <SelectItem value="no-show">No Show</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Food Distribution">Food Distribution</SelectItem>
                <SelectItem value="Community Events">Community Events</SelectItem>
                <SelectItem value="Administrative">Administrative</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="week">Last Week</SelectItem>
                <SelectItem value="month">Last Month</SelectItem>
                <SelectItem value="quarter">Last Quarter</SelectItem>
                <SelectItem value="year">Last Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  {!volunteerId && <TableHead>Volunteer</TableHead>}
                  <TableHead>Opportunity</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Supervisor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={volunteerId ? 7 : 8} className="text-center py-8">
                      Loading records...
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={volunteerId ? 7 : 8} className="text-center py-8">
                      No records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          {format(new Date(record.date), 'MMM dd, yyyy')}
                        </div>
                      </TableCell>
                      {!volunteerId && (
                        <TableCell className="font-medium">
                          {record.volunteerName}
                        </TableCell>
                      )}
                      <TableCell>
                        <div>
                          <p className="font-medium">{record.opportunityTitle}</p>
                          <p className="text-sm text-gray-500">{record.category}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          {record.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{record.startTime} - {record.endTime}</p>
                          {record.checkInTime && (
                            <p className="text-gray-500">
                              In: {record.checkInTime} Out: {record.checkOutTime}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-gray-400" />
                          {record.hoursServed}h
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>
                        {record.supervisor ? (
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4 text-gray-400" />
                            {record.supervisor}
                          </div>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};