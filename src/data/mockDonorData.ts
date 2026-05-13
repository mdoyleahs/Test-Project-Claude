import { Donation, Campaign, PaymentMethod } from '@/types/donations';

export interface Donor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  organizationName?: string;
  donorType: 'individual' | 'organization';
  tags?: string[];
  notes?: string;
  totalDonated: number;
  donationCount: number;
  lastDonationDate?: string;
  firstDonationDate?: string;
  preferredPaymentMethod?: 'card' | 'bank' | 'check';
  communicationPreference?: 'email' | 'phone' | 'mail' | 'none';
  isRecurringDonor: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pledge {
  id: string;
  donorId: string;
  campaignId?: string;
  amount: number;
  pledgeDate: string;
  dueDate: string;
  status: 'pending' | 'partial' | 'fulfilled' | 'cancelled';
  amountPaid: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Mock donors data
export const mockDonors: Donor[] = [
  {
    id: 'donor-1',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@example.com',
    phone: '555-0101',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'USA',
    donorType: 'individual',
    tags: ['major-donor', 'monthly-giver'],
    totalDonated: 25000,
    donationCount: 48,
    lastDonationDate: '2024-03-15',
    firstDonationDate: '2020-01-10',
    preferredPaymentMethod: 'card',
    communicationPreference: 'email',
    isRecurringDonor: true,
    createdAt: '2020-01-10T10:00:00Z',
    updatedAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 'donor-2',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.j@example.com',
    phone: '555-0102',
    address: '456 Oak Ave',
    city: 'Los Angeles',
    state: 'CA',
    zip: '90001',
    country: 'USA',
    donorType: 'individual',
    tags: ['volunteer', 'event-attendee'],
    totalDonated: 3500,
    donationCount: 12,
    lastDonationDate: '2024-03-10',
    firstDonationDate: '2022-06-15',
    preferredPaymentMethod: 'bank',
    communicationPreference: 'phone',
    isRecurringDonor: false,
    createdAt: '2022-06-15T10:00:00Z',
    updatedAt: '2024-03-10T10:00:00Z'
  },
  {
    id: 'donor-3',
    organizationName: 'Tech Corp Foundation',
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'mchen@techcorp.com',
    phone: '555-0103',
    address: '789 Corporate Blvd',
    city: 'San Francisco',
    state: 'CA',
    zip: '94102',
    country: 'USA',
    donorType: 'organization',
    tags: ['corporate', 'sponsor'],
    totalDonated: 100000,
    donationCount: 10,
    lastDonationDate: '2024-02-28',
    firstDonationDate: '2021-01-01',
    preferredPaymentMethod: 'check',
    communicationPreference: 'mail',
    isRecurringDonor: true,
    createdAt: '2021-01-01T10:00:00Z',
    updatedAt: '2024-02-28T10:00:00Z'
  }
];

// Mock campaigns data
export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-1',
    title: 'Annual Giving Campaign',
    description: 'Support our mission with your annual contribution',
    goal: 500000,
    raised: 325000,
    image: '/images/annual-campaign.jpg',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    isActive: true,
    category: 'General'
  },
  {
    id: 'campaign-2',
    title: 'Building Fund',
    description: 'Help us expand our facilities to serve more people',
    goal: 1000000,
    raised: 450000,
    image: '/images/building-fund.jpg',
    startDate: new Date('2023-06-01'),
    endDate: new Date('2024-06-01'),
    isActive: true,
    category: 'Capital'
  },
  {
    id: 'campaign-3',
    title: 'Emergency Relief Fund',
    description: 'Provide immediate assistance to families in crisis',
    goal: 100000,
    raised: 85000,
    image: '/images/emergency-fund.jpg',
    startDate: new Date('2024-02-01'),
    endDate: new Date('2024-04-30'),
    isActive: true,
    category: 'Emergency'
  }
];

// Mock donations data
const mockDonations: Donation[] = [
  {
    id: 'donation-1',
    userId: 'donor-1',
    amount: 500,
    currency: 'USD',
    type: 'recurring',
    frequency: 'monthly',
    status: 'completed',
    campaignId: 'campaign-1',
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15')
  },
  {
    id: 'donation-2',
    userId: 'donor-2',
    amount: 1000,
    currency: 'USD',
    type: 'one-time',
    status: 'completed',
    campaignId: 'campaign-2',
    notes: 'In honor of my mother',
    createdAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-03-10')
  },
  {
    id: 'donation-3',
    userId: 'donor-3',
    amount: 25000,
    currency: 'USD',
    type: 'one-time',
    status: 'completed',
    campaignId: 'campaign-2',
    notes: 'Corporate matching gift',
    createdAt: new Date('2024-02-28'),
    updatedAt: new Date('2024-02-28')
  },
  {
    id: 'donation-4',
    userId: 'donor-1',
    amount: 250,
    currency: 'USD',
    type: 'one-time',
    status: 'completed',
    campaignId: 'campaign-3',
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01')
  }
];

// Mock pledges data
const mockPledges: Pledge[] = [
  {
    id: 'pledge-1',
    donorId: 'donor-1',
    campaignId: 'campaign-1',
    amount: 5000,
    pledgeDate: '2024-01-15',
    dueDate: '2024-06-15',
    status: 'partial',
    amountPaid: 2500,
    notes: 'Quarterly payments',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 'pledge-2',
    donorId: 'donor-3',
    campaignId: 'campaign-2',
    amount: 100000,
    pledgeDate: '2024-02-01',
    dueDate: '2024-12-31',
    status: 'pending',
    amountPaid: 0,
    notes: 'Year-end corporate gift',
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  }
];

// API functions
export const getDonors = (): Donor[] => {
  return [...mockDonors];
};

export const getDonor = (id: string): Donor | undefined => {
  return mockDonors.find(donor => donor.id === id);
};

export const createDonor = (donor: Omit<Donor, 'id' | 'createdAt' | 'updatedAt'>): Donor => {
  const newDonor: Donor = {
    ...donor,
    id: `donor-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  mockDonors.push(newDonor);
  return newDonor;
};

export const updateDonor = (id: string, updates: Partial<Donor>): Donor | undefined => {
  const index = mockDonors.findIndex(donor => donor.id === id);
  if (index !== -1) {
    mockDonors[index] = {
      ...mockDonors[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    return mockDonors[index];
  }
  return undefined;
};

export const getDonations = (): Donation[] => {
  return [...mockDonations];
};

export const getDonation = (id: string): Donation | undefined => {
  return mockDonations.find(donation => donation.id === id);
};

export const getDonationsByDonor = (donorId: string): Donation[] => {
  return mockDonations.filter(donation => donation.userId === donorId);
};

export const getDonationsByCampaign = (campaignId: string): Donation[] => {
  return mockDonations.filter(donation => donation.campaignId === campaignId);
};

export const createDonation = (donation: Omit<Donation, 'id' | 'createdAt' | 'updatedAt'>): Donation => {
  const newDonation: Donation = {
    ...donation,
    id: `donation-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  mockDonations.push(newDonation);

  // Update donor stats
  const donor = mockDonors.find(d => d.id === donation.userId);
  if (donor) {
    donor.totalDonated += donation.amount;
    donor.donationCount += 1;
    donor.lastDonationDate = new Date().toISOString();
    if (!donor.firstDonationDate) {
      donor.firstDonationDate = new Date().toISOString();
    }
  }

  // Update campaign raised amount
  if (donation.campaignId) {
    const campaign = mockCampaigns.find(c => c.id === donation.campaignId);
    if (campaign) {
      campaign.raised += donation.amount;
    }
  }

  return newDonation;
};

export const getCampaigns = (): Campaign[] => {
  return [...mockCampaigns];
};

export const getCampaign = (id: string): Campaign | undefined => {
  return mockCampaigns.find(campaign => campaign.id === id);
};

export const createCampaign = (campaign: Omit<Campaign, 'id'>): Campaign => {
  const newCampaign: Campaign = {
    ...campaign,
    id: `campaign-${Date.now()}`
  };
  mockCampaigns.push(newCampaign);
  return newCampaign;
};

export const updateCampaign = (id: string, updates: Partial<Campaign>): Campaign | undefined => {
  const index = mockCampaigns.findIndex(campaign => campaign.id === id);
  if (index !== -1) {
    mockCampaigns[index] = {
      ...mockCampaigns[index],
      ...updates
    };
    return mockCampaigns[index];
  }
  return undefined;
};

export const getPledges = (): Pledge[] => {
  return [...mockPledges];
};

export const getPledge = (id: string): Pledge | undefined => {
  return mockPledges.find(pledge => pledge.id === id);
};

export const getPledgesByDonor = (donorId: string): Pledge[] => {
  return mockPledges.filter(pledge => pledge.donorId === donorId);
};

export const createPledge = (pledge: Omit<Pledge, 'id' | 'createdAt' | 'updatedAt'>): Pledge => {
  const newPledge: Pledge = {
    ...pledge,
    id: `pledge-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  mockPledges.push(newPledge);
  return newPledge;
};

export const updatePledge = (id: string, updates: Partial<Pledge>): Pledge | undefined => {
  const index = mockPledges.findIndex(pledge => pledge.id === id);
  if (index !== -1) {
    mockPledges[index] = {
      ...mockPledges[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    return mockPledges[index];
  }
  return undefined;
};