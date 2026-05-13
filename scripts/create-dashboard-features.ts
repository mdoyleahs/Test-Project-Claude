#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';

interface DashboardFeature {
  name: string;
  displayName: string;
  description: string;
}

const adminFeatures: DashboardFeature[] = [
  { name: 'admin-dashboard-overview', displayName: 'AdminDashboardOverview', description: 'Administrative dashboard overview with statistics and summaries' },
  { name: 'admin-dashboard-events', displayName: 'AdminDashboardEvents', description: 'Admin interface for managing events' },
  { name: 'admin-dashboard-pantry', displayName: 'AdminDashboardPantry', description: 'Admin interface for managing pantry appointments' },
  { name: 'admin-dashboard-volunteer-opportunities', displayName: 'AdminDashboardVolunteerOpportunities', description: 'Admin interface for managing volunteer opportunities' },
  { name: 'admin-dashboard-volunteer-management', displayName: 'AdminDashboardVolunteerManagement', description: 'Admin interface for managing volunteers' },
  { name: 'admin-dashboard-waivers', displayName: 'AdminDashboardWaivers', description: 'Admin interface for managing waivers and forms' },
  { name: 'admin-dashboard-missions', displayName: 'AdminDashboardMissions', description: 'Admin interface for managing mission trips' },
  { name: 'admin-dashboard-newsletter', displayName: 'AdminDashboardNewsletter', description: 'Admin interface for managing newsletters' },
  { name: 'admin-dashboard-user-management', displayName: 'AdminDashboardUserManagement', description: 'Admin interface for managing users' },
  { name: 'admin-dashboard-partners', displayName: 'AdminDashboardPartners', description: 'Admin interface for managing partners' },
  { name: 'admin-dashboard-donor-management', displayName: 'AdminDashboardDonorManagement', description: 'Admin interface for managing donors' },
  { name: 'admin-dashboard-donations', displayName: 'AdminDashboardDonations', description: 'Admin interface for tracking donations' },
  { name: 'admin-dashboard-campaigns', displayName: 'AdminDashboardCampaigns', description: 'Admin interface for managing fundraising campaigns' },
  { name: 'admin-dashboard-locations', displayName: 'AdminDashboardLocations', description: 'Admin interface for managing ministry locations' },
  { name: 'admin-dashboard-settings', displayName: 'AdminDashboardSettings', description: 'Admin interface for application settings' },
];

const userFeatures: DashboardFeature[] = [
  { name: 'user-dashboard-overview', displayName: 'UserDashboardOverview', description: 'User dashboard overview with personal statistics' },
  { name: 'user-dashboard-events', displayName: 'UserDashboardEvents', description: 'User interface for viewing and registering for events' },
  { name: 'user-dashboard-pantry', displayName: 'UserDashboardPantry', description: 'User interface for pantry bookings' },
  { name: 'user-dashboard-volunteer', displayName: 'UserDashboardVolunteer', description: 'User interface for volunteer activities' },
  { name: 'user-dashboard-missions', displayName: 'UserDashboardMissions', description: 'User interface for mission trips' },
  { name: 'user-dashboard-donations', displayName: 'UserDashboardDonations', description: 'User interface for donation history' },
  { name: 'user-dashboard-household', displayName: 'UserDashboardHousehold', description: 'User interface for household management' },
  { name: 'user-dashboard-settings', displayName: 'UserDashboardSettings', description: 'User settings and preferences' },
];

function createFeatureStructure(feature: DashboardFeature) {
  const featurePath = path.join('src', 'features', feature.name);
  
  // Create directory
  fs.mkdirSync(featurePath, { recursive: true });
  
  // Create stories.md with placeholder
  const storiesContent = `Request for the updated stories/PRD from the user and wait for their response.`;
  fs.writeFileSync(path.join(featurePath, 'stories.md'), storiesContent);
  
  // Create database.md with placeholder
  const databaseContent = `Request for the updated schema from the user and wait for their response.`;
  fs.writeFileSync(path.join(featurePath, 'database.md'), databaseContent);
  
  // Create domain.ts
  const domainContent = `// Domain types for ${feature.displayName}
export interface ${feature.displayName}Data {
  id: string;
  // Additional fields to be defined based on requirements
  createdAt: Date;
  updatedAt: Date;
}

export interface ${feature.displayName}Filter {
  // Filter criteria to be defined
}`;
  fs.writeFileSync(path.join(featurePath, 'domain.ts'), domainContent);
  
  // Create repo.interface.ts
  const repoInterfaceContent = `import { ${feature.displayName}Data, ${feature.displayName}Filter } from './domain';

export interface ${feature.displayName}Repository {
  list(filter?: ${feature.displayName}Filter): Promise<${feature.displayName}Data[]>;
  get(id: string): Promise<${feature.displayName}Data | null>;
  create(data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data>;
  update(id: string, data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data>;
  delete(id: string): Promise<void>;
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.interface.ts'), repoInterfaceContent);
  
  // Create repo.mock.ts
  const repoMockContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { ${feature.displayName}Data, ${feature.displayName}Filter } from './domain';

export class Mock${feature.displayName}Repository implements ${feature.displayName}Repository {
  private mockData: ${feature.displayName}Data[] = [
    {
      id: '1',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    }
  ];

  async list(filter?: ${feature.displayName}Filter): Promise<${feature.displayName}Data[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return [...this.mockData];
  }

  async get(id: string): Promise<${feature.displayName}Data | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.mockData.find(item => item.id === id) || null;
  }

  async create(data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const newItem: ${feature.displayName}Data = {
      id: String(this.mockData.length + 1),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data
    } as ${feature.displayName}Data;
    this.mockData.push(newItem);
    return newItem;
  }

  async update(id: string, data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = this.mockData.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Item not found');
    
    this.mockData[index] = {
      ...this.mockData[index],
      ...data,
      updatedAt: new Date()
    };
    return this.mockData[index];
  }

  async delete(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = this.mockData.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Item not found');
    this.mockData.splice(index, 1);
  }
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.mock.ts'), repoMockContent);
  
  // Create repo.supabase.ts
  const repoSupabaseContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { ${feature.displayName}Data, ${feature.displayName}Filter } from './domain';

export class Supabase${feature.displayName}Repository implements ${feature.displayName}Repository {
  async list(filter?: ${feature.displayName}Filter): Promise<${feature.displayName}Data[]> {
    throw new Error('Supabase implementation pending database schema');
  }

  async get(id: string): Promise<${feature.displayName}Data | null> {
    throw new Error('Supabase implementation pending database schema');
  }

  async create(data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data> {
    throw new Error('Supabase implementation pending database schema');
  }

  async update(id: string, data: Partial<${feature.displayName}Data>): Promise<${feature.displayName}Data> {
    throw new Error('Supabase implementation pending database schema');
  }

  async delete(id: string): Promise<void> {
    throw new Error('Supabase implementation pending database schema');
  }
}`;
  fs.writeFileSync(path.join(featurePath, 'repo.supabase.ts'), repoSupabaseContent);
  
  // Create repo.current.ts
  const repoCurrentContent = `import { ${feature.displayName}Repository } from './repo.interface';
import { Mock${feature.displayName}Repository } from './repo.mock';
import { Supabase${feature.displayName}Repository } from './repo.supabase';

const useMock = import.meta.env.VITE_USE_MOCK !== 'false';

export const ${feature.name.replace(/-/g, '')}Repository: ${feature.displayName}Repository = useMock
  ? new Mock${feature.displayName}Repository()
  : new Supabase${feature.displayName}Repository();`;
  fs.writeFileSync(path.join(featurePath, 'repo.current.ts'), repoCurrentContent);
  
  // Create hooks.ts
  const hooksContent = `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ${feature.name.replace(/-/g, '')}Repository } from './repo.current';
import { ${feature.displayName}Filter } from './domain';

const QUERY_KEY = '${feature.name}';

export function use${feature.displayName}List(filter?: ${feature.displayName}Filter) {
  return useQuery({
    queryKey: [QUERY_KEY, 'list', filter],
    queryFn: () => ${feature.name.replace(/-/g, '')}Repository.list(filter),
  });
}

export function use${feature.displayName}(id: string) {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => ${feature.name.replace(/-/g, '')}Repository.get(id),
  });
}

export function useCreate${feature.displayName}() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ${feature.name.replace(/-/g, '')}Repository.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useUpdate${feature.displayName}() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      ${feature.name.replace(/-/g, '')}Repository.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useDelete${feature.displayName}() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ${feature.name.replace(/-/g, '')}Repository.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}`;
  fs.writeFileSync(path.join(featurePath, 'hooks.ts'), hooksContent);
  
  // Create Page component
  const pageContent = `import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { use${feature.displayName}List } from './hooks';

const ${feature.displayName}Page = () => {
  const { data, isLoading, error } = use${feature.displayName}List();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-destructive">Error loading data</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">${feature.displayName.replace(/([A-Z])/g, ' $1').trim()}</h1>
        <p className="text-muted-foreground mt-2">
          ${feature.description}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
          <CardDescription>
            ${feature.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground">
            <p>Implementation pending. Data available: {data?.length || 0} items</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ${feature.displayName}Page;`;
  fs.writeFileSync(path.join(featurePath, `${feature.displayName}Page.tsx`), pageContent);
  
  // Create README.md
  const readmeContent = `# ${feature.displayName} Feature

## Overview
${feature.description}

## Status
- ⏸️ Blocked: Awaiting stories and database schema from user

## Files
- \`stories.md\` - User stories (placeholder - needs input)
- \`database.md\` - Database schema (placeholder - needs input)
- \`domain.ts\` - Domain types
- \`repo.*.ts\` - Repository pattern implementation
- \`hooks.ts\` - React Query hooks
- \`${feature.displayName}Page.tsx\` - Page component
- \`README.md\` - This file

## Development
1. Mock data is available immediately
2. To connect to database:
   - Provide database schema in \`database.md\`
   - Implement \`repo.supabase.ts\`
   - Set \`VITE_USE_MOCK=false\``;
  fs.writeFileSync(path.join(featurePath, 'README.md'), readmeContent);
  
  console.log(`✅ Created: ${feature.name}`);
}

// Main execution
console.log('🚀 Creating Dashboard Features\n');
console.log('=' .repeat(60));

console.log('\n📊 Admin Dashboard Features:');
adminFeatures.forEach(createFeatureStructure);

console.log('\n👤 User Dashboard Features:');
userFeatures.forEach(createFeatureStructure);

console.log('\n' + '=' .repeat(60));
console.log('✨ Dashboard features created successfully!');