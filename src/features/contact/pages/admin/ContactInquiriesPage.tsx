import React, { useState, useEffect } from 'react';
import { contactRepository } from '../../data/repo.current';
import type { ContactInquiryListItem } from '../../types';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Mail, Phone, MapPin, Clock, Loader2, RefreshCw } from 'lucide-react';

const ContactInquiriesPage = () => {
  const [inquiries, setInquiries] = useState<ContactInquiryListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      setError(null);
      const filters = statusFilter !== 'all' ? { status: statusFilter } : undefined;
      const data = await contactRepository.getInquiries(filters);
      setInquiries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]);

  const getStatusBadge = (status: string) => {
    const variants = {
      new: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      responded: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800',
    };
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Contact Inquiries</h1>
        <p className="text-gray-600 mt-2">Manage and respond to contact form submissions</p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4 items-center">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="responded">Responded</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={fetchInquiries} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {/* Inquiries List */}
      {!loading && inquiries.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No contact inquiries found.
        </div>
      )}

      {!loading && inquiries.length > 0 && (
        <div className="space-y-4">
          {inquiries.map((inquiry) => (
            <Card key={inquiry.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{inquiry.full_name}</h3>
                  <p className="text-sm text-gray-500">{formatDate(inquiry.created_at)}</p>
                </div>
                <Badge className={getStatusBadge(inquiry.status)}>
                  {inquiry.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                {inquiry.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span>{inquiry.email}</span>
                  </div>
                )}
                {inquiry.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{inquiry.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-xs">{inquiry.full_address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>{inquiry.best_time_to_contact.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-700 line-clamp-2">{inquiry.message}</p>
              </div>

              {inquiry.contacted_by_name && inquiry.contacted_at && (
                <div className="text-xs text-gray-500 mb-4">
                  Contacted by {inquiry.contacted_by_name} on {formatDate(inquiry.contacted_at)}
                </div>
              )}

              <div className="flex gap-2">
                <Button size="sm" variant="default">View Details</Button>
                {inquiry.status === 'new' && (
                  <Button size="sm" variant="outline">Mark In Progress</Button>
                )}
                {inquiry.status === 'in_progress' && (
                  <Button size="sm" variant="outline">Mark Responded</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactInquiriesPage;
