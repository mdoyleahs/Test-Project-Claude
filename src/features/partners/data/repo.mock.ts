/**
 * Mock Partners Repository
 * In-memory implementation for development and testing
 */

import type { IPartnerRepository } from './repo.interface';
import type { Partner, PartnerFormData } from '../types';
import { RepositoryError } from './repo.interface';

export class MockPartnerRepository implements IPartnerRepository {
  private partners: Map<string, Partner> = new Map();
  private nextId = 8;

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const samplePartners: Partner[] = [
      {
        id: '1',
        name: 'Local Business Alliance',
        description: 'Supporting community development through business partnerships',
        logo: '/images/partner-logo-1.png',
        website: 'https://localbusinessalliance.org',
        partnerType: 'corporate',
        isActive: true,
        displayOrder: 1,
        contactName: 'John Smith',
        contactEmail: 'john@lba.org',
        contactPhone: '(555) 123-4567',
        createdAt: new Date('2023-01-15'),
        updatedAt: new Date('2023-06-20'),
      },
      {
        id: '2',
        name: 'Community Foundation KC',
        description: 'Building stronger communities through strategic philanthropy',
        logo: '/images/partner-logo-2.png',
        website: 'https://cfkc.org',
        partnerType: 'nonprofit',
        isActive: true,
        displayOrder: 2,
        contactName: 'Sarah Johnson',
        contactEmail: 'sarah@cfkc.org',
        createdAt: new Date('2023-02-20'),
        updatedAt: new Date('2023-07-15'),
      },
      {
        id: '3',
        name: 'City of Kansas City',
        description: 'Municipal partnership for community services',
        website: 'https://kcmo.gov',
        partnerType: 'government',
        isActive: true,
        displayOrder: 3,
        contactEmail: 'partnerships@kcmo.gov',
        createdAt: new Date('2023-03-10'),
        updatedAt: new Date('2023-08-05'),
      },
      {
        id: '4',
        name: 'Faith Community Network',
        description: 'Uniting faith communities for social impact',
        partnerType: 'faith-based',
        isActive: true,
        displayOrder: 4,
        contactName: 'Pastor Michael Davis',
        contactEmail: 'mdavis@fcn.org',
        createdAt: new Date('2023-04-05'),
        updatedAt: new Date('2023-09-12'),
      },
      {
        id: '5',
        name: 'KC Youth Initiative',
        description: 'Empowering youth through education and mentorship',
        logo: '/images/partner-logo-3.png',
        website: 'https://kcyouth.org',
        partnerType: 'nonprofit',
        isActive: true,
        displayOrder: 5,
        contactName: 'Lisa Martinez',
        contactEmail: 'lisa@kcyouth.org',
        contactPhone: '(555) 987-6543',
        createdAt: new Date('2023-05-22'),
        updatedAt: new Date('2023-10-01'),
      },
      {
        id: '6',
        name: 'Green Earth Coalition',
        description: 'Environmental sustainability and community gardens',
        partnerType: 'community',
        isActive: true,
        displayOrder: 6,
        createdAt: new Date('2023-06-18'),
        updatedAt: new Date('2023-11-10'),
      },
      {
        id: '7',
        name: 'Tech for Good KC',
        description: 'Bridging the digital divide in underserved communities',
        website: 'https://techforgoodkc.org',
        partnerType: 'corporate',
        isActive: false, // Example of inactive partner
        displayOrder: 7,
        contactEmail: 'info@techforgoodkc.org',
        createdAt: new Date('2023-07-30'),
        updatedAt: new Date('2023-12-05'),
      }
    ];

    samplePartners.forEach(partner => {
      this.partners.set(partner.id, partner);
    });
  }

  async list(): Promise<Partner[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));

    return Array.from(this.partners.values())
      .sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
  }

  async get(id: string): Promise<Partner | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.partners.get(id) || null;
  }

  async create(data: PartnerFormData): Promise<Partner> {
    await new Promise(resolve => setTimeout(resolve, 150));

    const partner: Partner = {
      ...data,
      id: String(this.nextId++),
      createdAt: new Date(),
      updatedAt: new Date(),
      displayOrder: data.displayOrder || this.partners.size + 1,
    };

    this.partners.set(partner.id, partner);
    return partner;
  }

  async update(id: string, data: Partial<PartnerFormData>): Promise<Partner> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const partner = this.partners.get(id);
    if (!partner) {
      throw new RepositoryError('Partner not found', 'NOT_FOUND');
    }

    const updatedPartner = {
      ...partner,
      ...data,
      updatedAt: new Date(),
    };

    this.partners.set(id, updatedPartner);
    return updatedPartner;
  }

  async delete(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));

    if (!this.partners.has(id)) {
      throw new RepositoryError('Partner not found', 'NOT_FOUND');
    }

    this.partners.delete(id);
  }

  async submitPartnershipApplication(data: PartnerFormData): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));

    // Simulate validation
    if (!data.name || !data.contactEmail) {
      throw new RepositoryError('Name and contact email are required', 'VALIDATION');
    }

    // In real implementation, this would send to a review queue
    console.log('Partnership application submitted:', data);

    return {
      success: true,
      message: 'Thank you for your partnership application! We will review your submission and contact you within 2-3 business days.'
    };
  }

  async getActivePartners(): Promise<Partner[]> {
    await new Promise(resolve => setTimeout(resolve, 100));

    return Array.from(this.partners.values())
      .filter(p => p.isActive)
      .sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
  }
}