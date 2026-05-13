import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Download, Search, Filter, Receipt } from 'lucide-react';
import { useToast } from '@/shared/hooks/use-toast';
import { Donation } from '@/features/donations/types';

// Mock data - replace with actual data from Supabase
const mockDonations: Donation[] = [
  {
    id: '1',
    userId: 'user1',
    amount: 100,
    currency: 'USD',
    type: 'one-time',
    status: 'completed',
    campaignId: 'general',
    notes: 'In memory of John Doe',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    userId: 'user1',
    amount: 50,
    currency: 'USD',
    type: 'recurring',
    frequency: 'monthly',
    status: 'completed',
    campaignId: 'food-pantry',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    userId: 'user1',
    amount: 25,
    currency: 'USD',
    type: 'one-time',
    status: 'completed',
    campaignId: 'clothing-pantry',
    createdAt: new Date('2023-12-15'),
    updatedAt: new Date('2023-12-15'),
  },
];

export function DonationHistory() {
  const [donations] = useState<Donation[]>(mockDonations);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };

    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.completed}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeBadge = (type: string, frequency?: string) => {
    if (type === 'recurring') {
      return (
        <Badge variant="outline">
          {frequency ? `${frequency.charAt(0).toUpperCase() + frequency.slice(1)} Recurring` : 'Recurring'}
        </Badge>
      );
    }
    return <Badge variant="secondary">One-time</Badge>;
  };

  const getCampaignName = (campaignId?: string) => {
    const campaigns = {
      'general': 'General Fund',
      'food-pantry': 'Food Pantry',
      'clothing-pantry': 'Clothing Pantry',
      'community-programs': 'Community Programs',
      'emergency-assistance': 'Emergency Assistance',
    };
    return campaigns[campaignId as keyof typeof campaigns] || 'Unknown Campaign';
  };

  const filteredDonations = donations.filter((donation) => {
    const matchesSearch = searchTerm === '' || 
      donation.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCampaignName(donation.campaignId).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || donation.status === statusFilter;
    const matchesType = typeFilter === 'all' || donation.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDownloadReceipt = (donation: Donation) => {
    // TODO: Implement receipt download
    toast({
      title: "Download Receipt",
      description: `Receipt for donation ${donation.id} will be available once receipt generation is implemented.`,
    });
  };

  const handleDownloadYearlyReport = () => {
    // TODO: Implement yearly report download
    toast({
      title: "Download Yearly Report",
      description: "Yearly giving report will be available once report generation is implemented.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Donation History
          </CardTitle>
          <Button onClick={handleDownloadYearlyReport} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Download {new Date().getFullYear()} Report
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search donations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="one-time">One-time</SelectItem>
              <SelectItem value="recurring">Recurring</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Campaign</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDonations.length > 0 ? (
                filteredDonations.map((donation) => (
                  <TableRow key={donation.id}>
                    <TableCell>{formatDate(donation.createdAt)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(donation.amount)}</TableCell>
                    <TableCell>{getTypeBadge(donation.type, donation.frequency)}</TableCell>
                    <TableCell>{getCampaignName(donation.campaignId)}</TableCell>
                    <TableCell>{getStatusBadge(donation.status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadReceipt(donation)}
                        disabled={donation.status !== 'completed'}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No donations found matching your search criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {filteredDonations.length > 0 && (
          <div className="text-sm text-muted-foreground text-center">
            Showing {filteredDonations.length} of {donations.length} donations
          </div>
        )}
      </CardContent>
    </Card>
  );
}