#!/usr/bin/env python3
import os
import re

# Base path for features
base_path = "src/features"

# Feature definitions with their specific context
features = {
    "home": {
        "name": "Home",
        "hasData": False,
        "description": "Landing page"
    },
    "about": {
        "name": "About",
        "hasData": False,
        "description": "Organization information"
    },
    "staff": {
        "name": "Staff",
        "hasData": True,
        "tables": ["staff_members"],
        "description": "Staff directory"
    },
    "programs": {
        "name": "Programs",
        "hasData": True,
        "tables": ["programs"],
        "description": "Program listings"
    },
    "services": {
        "name": "Services",
        "hasData": True,
        "tables": ["services"],
        "description": "Services overview"
    },
    "events": {
        "name": "Events",
        "hasData": True,
        "tables": ["events", "event_registrations", "addresses", "contacts"],
        "description": "Event management and registration",
        "hasUI": True,
        "uiFeatures": ["Event listing with search/filter", "Event registration", "Calendar view", "Registration management"]
    },
    "missions": {
        "name": "Missions",
        "hasData": True,
        "tables": ["mission_trips", "pricing_requests"],
        "description": "Mission trip opportunities",
        "hasUI": True,
        "uiFeatures": ["Mission trip listings", "Pricing request form", "Trip details display"]
    },
    "contact": {
        "name": "Contact",
        "hasData": False,
        "description": "Contact information"
    },
    "partner": {
        "name": "Partner",
        "hasData": True,
        "tables": ["partners"],
        "description": "Partnership management"
    },
    "help": {
        "name": "Help",
        "hasData": False,
        "description": "Help and support"
    },
    "experience": {
        "name": "Experience",
        "hasData": True,
        "tables": ["testimonials"],
        "description": "Experience and testimonials"
    },
    "donations": {
        "name": "Donations",
        "hasData": True,
        "tables": ["donations", "donation_campaigns", "donors"],
        "description": "Donation processing",
        "hasUI": True,
        "uiFeatures": ["Donation form", "Campaign display", "Donation history", "Recurring donations"]
    },
    "pantry": {
        "name": "Pantry",
        "hasData": True,
        "tables": ["pantry_appointments", "service_listings"],
        "description": "Pantry services overview",
        "hasUI": True,
        "uiFeatures": ["Service listings", "Appointment scheduling", "Availability calendar"]
    },
    "food-pantry": {
        "name": "FoodPantry",
        "hasData": True,
        "tables": ["pantry_appointments", "service_listings"],
        "description": "Food pantry scheduling"
    },
    "clothing-pantry": {
        "name": "ClothingPantry",
        "hasData": True,
        "tables": ["pantry_appointments", "service_listings"],
        "description": "Clothing pantry scheduling"
    },
    "volunteer-opportunities": {
        "name": "VolunteerOpportunities",
        "hasData": True,
        "tables": ["volunteer_opportunities", "volunteer_registrations"],
        "description": "Volunteer opportunity listings",
        "hasUI": True,
        "uiFeatures": ["Opportunity listings", "Search and filter", "Sign-up forms", "Schedule display"]
    },
    "volunteer-opportunity-detail": {
        "name": "VolunteerOpportunityDetail",
        "hasData": True,
        "tables": ["volunteer_opportunities", "volunteer_registrations"],
        "description": "Detailed volunteer opportunity view"
    },
    "auth": {
        "name": "Auth",
        "hasData": True,
        "tables": ["users", "user_profiles"],
        "description": "User authentication",
        "hasUI": True,
        "uiFeatures": ["Login form", "Registration form", "Password reset", "Email confirmation"]
    },
    "profile": {
        "name": "Profile",
        "hasData": True,
        "tables": ["user_profiles", "household_members"],
        "description": "User profile management",
        "hasUI": True,
        "uiFeatures": ["Profile editing", "Household management", "Waiver status", "Contact preferences"]
    },
    "dashboard": {
        "name": "Dashboard",
        "hasData": True,
        "tables": ["user_profiles", "events", "pantry_appointments", "volunteer_registrations", "donations"],
        "description": "User dashboard",
        "hasUI": True,
        "uiFeatures": ["Overview cards", "Recent activity", "Upcoming events", "Quick actions"]
    },
    "admin-dashboard": {
        "name": "AdminDashboard",
        "hasData": True,
        "tables": ["events", "pantry_appointments", "volunteer_opportunities", "users", "donations"],
        "description": "Administrative dashboard",
        "hasUI": True,
        "uiFeatures": ["Analytics overview", "Management panels", "Reports", "User management"]
    },
    "not-found": {
        "name": "NotFound",
        "hasData": False,
        "description": "404 error page"
    }
}

def to_pascal_case(text):
    """Convert kebab-case to PascalCase"""
    return ''.join(word.capitalize() for word in text.split('-'))

def generate_stories_md(feature_dir, feature_name, feature_info):
    """Generate stories.md file"""
    content = f"""# {feature_info['name']} Stories & Acceptance Criteria

## Feature Context
"""
    
    if feature_info.get('hasUI') and feature_info.get('uiFeatures'):
        content += f"""{feature_info['description']}

## User Stories

"""
        for ui_feature in feature_info['uiFeatures']:
            content += f"- {ui_feature}\n"
        content += "\n"
    else:
        content += """Request for the updated stories/PRD from the user and wait for their response.

## User Stories

"""
    
    content += """### Story 1: [Story Title]
**As a** [user type]  
**I want to** [action/feature]  
**So that** [benefit/value]

**Acceptance Criteria:**
- [ ] Criteria 1
- [ ] Criteria 2
- [ ] Criteria 3

## Business Rules
- Rule 1
- Rule 2

## Edge Cases
- Edge case 1
- Edge case 2

## Notes
- Additional implementation notes"""
    
    with open(os.path.join(feature_dir, "stories.md"), "w") as f:
        f.write(content)

def generate_database_md(feature_dir, feature_name, feature_info):
    """Generate database.md file"""
    content = f"""# {feature_info['name']} Database Schema

## Schema Definition
"""
    
    if feature_info.get('hasData') and feature_info.get('tables'):
        content += f"""Tables identified from existing code:
"""
        for table in feature_info['tables']:
            content += f"- {table}\n"
        content += "\nRequest for the updated schema from the user and wait for their response.\n"
    else:
        content += """Request for the updated schema from the user and wait for their response.
"""
    
    content += """
## Tables

### Table: [table_name]
```sql
-- Example structure (replace with actual schema)
CREATE TABLE [table_name] (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

## Indexes
```sql
-- Add indexes here
```

## RLS Policies
```sql
-- Row Level Security policies
```

## Relationships
- Describe foreign key relationships

## Migration Notes
- Special migration considerations"""
    
    with open(os.path.join(feature_dir, "database.md"), "w") as f:
        f.write(content)

def generate_domain_ts(feature_dir, feature_name):
    """Generate domain.ts file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""/**
 * {pascal_name} Domain Types (DTOs)
 * These types define the shape of data for this feature
 */

// Base entity interface
export interface {pascal_name}Item {{
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'pending';
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}}

// Create DTO
export interface Create{pascal_name}ItemDTO {{
  name: string;
  description?: string;
  status?: 'active' | 'inactive' | 'pending';
}}

// Update DTO
export interface Update{pascal_name}ItemDTO {{
  id: string;
  name?: string;
  description?: string;
  status?: 'active' | 'inactive' | 'pending';
}}

// List/Filter DTO
export interface {pascal_name}ItemFilters {{
  status?: 'active' | 'inactive' | 'pending';
  searchTerm?: string;
  limit?: number;
  offset?: number;
  orderBy?: 'name' | 'createdAt' | 'updatedAt';
  orderDirection?: 'asc' | 'desc';
}}

// Response types
export interface {pascal_name}ItemResponse {{
  data: {pascal_name}Item;
  success: boolean;
  message?: string;
}}

export interface {pascal_name}ItemListResponse {{
  data: {pascal_name}Item[];
  success: boolean;
  message?: string;
  totalCount?: number;
  hasMore?: boolean;
}}

// Default values
export const DEFAULT_{feature_name.upper().replace('-', '_')}_STATUS: {pascal_name}Item['status'] = 'active';
export const DEFAULT_PAGE_SIZE = 20;"""
    
    with open(os.path.join(feature_dir, "domain.ts"), "w") as f:
        f.write(content)

def generate_repo_interface_ts(feature_dir, feature_name):
    """Generate repo.interface.ts file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""/**
 * {pascal_name} Repository Interface
 * Defines the contract for data operations
 */

import type {{
  {pascal_name}Item,
  Create{pascal_name}ItemDTO,
  Update{pascal_name}ItemDTO,
  {pascal_name}ItemFilters,
  {pascal_name}ItemResponse,
  {pascal_name}ItemListResponse
}} from './domain';

export interface I{pascal_name}Repository {{
  list(filters?: {pascal_name}ItemFilters): Promise<{pascal_name}ItemListResponse>;
  get(id: string): Promise<{pascal_name}ItemResponse>;
  create(data: Create{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse>;
  update(data: Update{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse>;
  remove(id: string): Promise<{{ success: boolean; message?: string }}>;
}}

export class RepositoryError extends Error {{
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UNAUTHORIZED' | 'UNKNOWN',
    public details?: any
  ) {{
    super(message);
    this.name = 'RepositoryError';
  }}
}}"""
    
    with open(os.path.join(feature_dir, "repo.interface.ts"), "w") as f:
        f.write(content)

def generate_repo_mock_ts(feature_dir, feature_name):
    """Generate repo.mock.ts file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""/**
 * Mock Repository Implementation for {pascal_name}
 * In-memory implementation for development and testing
 */

import type {{
  {pascal_name}Item,
  Create{pascal_name}ItemDTO,
  Update{pascal_name}ItemDTO,
  {pascal_name}ItemFilters,
  {pascal_name}ItemResponse,
  {pascal_name}ItemListResponse,
  DEFAULT_PAGE_SIZE
}} from './domain';
import type {{ I{pascal_name}Repository }} from './repo.interface';
import {{ RepositoryError }} from './repo.interface';

export class Mock{pascal_name}Repository implements I{pascal_name}Repository {{
  private items: Map<string, {pascal_name}Item> = new Map();
  private nextId = 1;

  constructor() {{
    this.initializeSampleData();
  }}

  private initializeSampleData(): void {{
    // Add sample data for development
    const sampleItems: {pascal_name}Item[] = [
      {{
        id: '1',
        name: 'Sample {pascal_name} 1',
        description: 'Sample item for development',
        status: 'active',
        createdBy: 'user-1',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      }}
    ];

    sampleItems.forEach(item => this.items.set(item.id, item));
    this.nextId = 2;
  }}

  private async delay(ms: number = 100): Promise<void> {{
    return new Promise(resolve => setTimeout(resolve, ms));
  }}

  async list(filters?: {pascal_name}ItemFilters): Promise<{pascal_name}ItemListResponse> {{
    await this.delay();
    let items = Array.from(this.items.values());
    
    // Apply filters if provided
    if (filters?.status) {{
      items = items.filter(item => item.status === filters.status);
    }}
    
    if (filters?.searchTerm) {{
      const term = filters.searchTerm.toLowerCase();
      items = items.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term)
      );
    }}
    
    return {{
      data: items,
      success: true,
      totalCount: items.length,
      hasMore: false
    }};
  }}

  async get(id: string): Promise<{pascal_name}ItemResponse> {{
    await this.delay();
    const item = this.items.get(id);
    
    if (!item) {{
      throw new RepositoryError(`Item with id ${{id}} not found`, 'NOT_FOUND');
    }}
    
    return {{ data: item, success: true }};
  }}

  async create(data: Create{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse> {{
    await this.delay();
    
    const newItem: {pascal_name}Item = {{
      id: String(this.nextId++),
      name: data.name,
      description: data.description,
      status: data.status || 'active',
      createdBy: 'current-user',
      createdAt: new Date(),
      updatedAt: new Date()
    }};
    
    this.items.set(newItem.id, newItem);
    return {{ data: newItem, success: true, message: 'Item created successfully' }};
  }}

  async update(data: Update{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse> {{
    await this.delay();
    
    const item = this.items.get(data.id);
    if (!item) {{
      throw new RepositoryError(`Item with id ${{data.id}} not found`, 'NOT_FOUND');
    }}
    
    const updatedItem = {{
      ...item,
      ...data,
      updatedAt: new Date()
    }};
    
    this.items.set(data.id, updatedItem);
    return {{ data: updatedItem, success: true, message: 'Item updated successfully' }};
  }}

  async remove(id: string): Promise<{{ success: boolean; message?: string }}> {{
    await this.delay();
    
    if (!this.items.has(id)) {{
      throw new RepositoryError(`Item with id ${{id}} not found`, 'NOT_FOUND');
    }}
    
    this.items.delete(id);
    return {{ success: true, message: 'Item deleted successfully' }};
  }}
}}"""
    
    with open(os.path.join(feature_dir, "repo.mock.ts"), "w") as f:
        f.write(content)

def generate_repo_supabase_ts(feature_dir, feature_name):
    """Generate repo.supabase.ts file"""
    pascal_name = to_pascal_case(feature_name)
    table_name = feature_name.replace('-', '_')
    content = f"""/**
 * Supabase Repository Implementation for {pascal_name}
 * Implements the repository interface using Supabase
 */

import {{ createClient }} from '@supabase/supabase-js';
import type {{
  {pascal_name}Item,
  Create{pascal_name}ItemDTO,
  Update{pascal_name}ItemDTO,
  {pascal_name}ItemFilters,
  {pascal_name}ItemResponse,
  {pascal_name}ItemListResponse
}} from './domain';
import type {{ I{pascal_name}Repository }} from './repo.interface';
import {{ RepositoryError }} from './repo.interface';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export class Supabase{pascal_name}Repository implements I{pascal_name}Repository {{
  private tableName = '{table_name}'; // Update based on database.md

  private toDomainModel(row: any): {pascal_name}Item {{
    return {{
      id: row.id,
      name: row.name,
      description: row.description,
      status: row.status,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }};
  }}

  async list(filters?: {pascal_name}ItemFilters): Promise<{pascal_name}ItemListResponse> {{
    try {{
      let query = supabase
        .from(this.tableName)
        .select('*', {{ count: 'exact' }});

      if (filters?.status) {{
        query = query.eq('status', filters.status);
      }}

      if (filters?.searchTerm) {{
        query = query.or(`name.ilike.%${{filters.searchTerm}}%,description.ilike.%${{filters.searchTerm}}%`);
      }}

      const {{ data, error, count }} = await query;

      if (error) {{
        throw new RepositoryError('Failed to fetch items', 'UNKNOWN', error);
      }}

      const items = (data || []).map(row => this.toDomainModel(row));
      
      return {{
        data: items,
        success: true,
        totalCount: count || 0,
        hasMore: false
      }};
    }} catch (error) {{
      if (error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to list items', 'UNKNOWN', error);
    }}
  }}

  async get(id: string): Promise<{pascal_name}ItemResponse> {{
    try {{
      const {{ data, error }} = await supabase
        .from(this.tableName)
        .select('*')
        .eq('id', id)
        .single();

      if (error) {{
        if (error.code === 'PGRST116') {{
          throw new RepositoryError(`Item with id ${{id}} not found`, 'NOT_FOUND');
        }}
        throw new RepositoryError('Failed to fetch item', 'UNKNOWN', error);
      }}

      return {{ data: this.toDomainModel(data), success: true }};
    }} catch (error) {{
      if (error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to get item', 'UNKNOWN', error);
    }}
  }}

  async create(data: Create{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse> {{
    try {{
      const {{ data: userData }} = await supabase.auth.getUser();
      
      const insertData = {{
        name: data.name,
        description: data.description,
        status: data.status || 'active',
        created_by: userData?.user?.id
      }};

      const {{ data: newItem, error }} = await supabase
        .from(this.tableName)
        .insert(insertData)
        .select()
        .single();

      if (error) {{
        throw new RepositoryError('Failed to create item', 'UNKNOWN', error);
      }}

      return {{
        data: this.toDomainModel(newItem),
        success: true,
        message: 'Item created successfully'
      }};
    }} catch (error) {{
      if (error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to create item', 'UNKNOWN', error);
    }}
  }}

  async update(data: Update{pascal_name}ItemDTO): Promise<{pascal_name}ItemResponse> {{
    try {{
      const updateData: any = {{
        updated_at: new Date().toISOString()
      }};

      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.status !== undefined) updateData.status = data.status;

      const {{ data: updatedItem, error }} = await supabase
        .from(this.tableName)
        .update(updateData)
        .eq('id', data.id)
        .select()
        .single();

      if (error) {{
        if (error.code === 'PGRST116') {{
          throw new RepositoryError(`Item with id ${{data.id}} not found`, 'NOT_FOUND');
        }}
        throw new RepositoryError('Failed to update item', 'UNKNOWN', error);
      }}

      return {{
        data: this.toDomainModel(updatedItem),
        success: true,
        message: 'Item updated successfully'
      }};
    }} catch (error) {{
      if (error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to update item', 'UNKNOWN', error);
    }}
  }}

  async remove(id: string): Promise<{{ success: boolean; message?: string }}> {{
    try {{
      const {{ error }} = await supabase
        .from(this.tableName)
        .delete()
        .eq('id', id);

      if (error) {{
        if (error.code === 'PGRST116') {{
          throw new RepositoryError(`Item with id ${{id}} not found`, 'NOT_FOUND');
        }}
        throw new RepositoryError('Failed to delete item', 'UNKNOWN', error);
      }}

      return {{ success: true, message: 'Item deleted successfully' }};
    }} catch (error) {{
      if (error instanceof RepositoryError) throw error;
      throw new RepositoryError('Failed to delete item', 'UNKNOWN', error);
    }}
  }}
}}"""
    
    with open(os.path.join(feature_dir, "repo.supabase.ts"), "w") as f:
        f.write(content)

def generate_repo_current_ts(feature_dir, feature_name):
    """Generate repo.current.ts file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""/**
 * Current Repository Implementation for {pascal_name}
 * Switches between mock and Supabase based on environment variable
 */

import type {{ I{pascal_name}Repository }} from './repo.interface';
import {{ Mock{pascal_name}Repository }} from './repo.mock';
import {{ Supabase{pascal_name}Repository }} from './repo.supabase';

function getRepository(): I{pascal_name}Repository {{
  const useMock = import.meta.env.VITE_USE_MOCK === 'true';
  
  if (useMock) {{
    console.log('[{pascal_name}Repo] Using mock repository');
    return new Mock{pascal_name}Repository();
  }}
  
  console.log('[{pascal_name}Repo] Using Supabase repository');
  return new Supabase{pascal_name}Repository();
}}

let repositoryInstance: I{pascal_name}Repository | null = null;

export function get{pascal_name}Repository(): I{pascal_name}Repository {{
  if (!repositoryInstance) {{
    repositoryInstance = getRepository();
  }}
  return repositoryInstance;
}}

export function resetRepository(): void {{
  repositoryInstance = null;
}}

export const {feature_name.replace('-', '')}Repository = get{pascal_name}Repository();"""
    
    with open(os.path.join(feature_dir, "repo.current.ts"), "w") as f:
        f.write(content)

def generate_hooks_ts(feature_dir, feature_name):
    """Generate hooks.ts file"""
    pascal_name = to_pascal_case(feature_name)
    camel_name = feature_name.replace('-', '')
    content = f"""/**
 * TanStack Query Hooks for {pascal_name}
 * React hooks that use the repository interface for data operations
 */

import {{
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions
}} from '@tanstack/react-query';
import {{ {camel_name}Repository }} from './repo.current';
import type {{
  {pascal_name}Item,
  Create{pascal_name}ItemDTO,
  Update{pascal_name}ItemDTO,
  {pascal_name}ItemFilters,
  {pascal_name}ItemResponse,
  {pascal_name}ItemListResponse
}} from './domain';
import {{ RepositoryError }} from './repo.interface';

const {camel_name}Keys = {{
  all: ['{feature_name}'] as const,
  lists: () => [...{camel_name}Keys.all, 'list'] as const,
  list: (filters?: {pascal_name}ItemFilters) => [...{camel_name}Keys.lists(), filters] as const,
  details: () => [...{camel_name}Keys.all, 'detail'] as const,
  detail: (id: string) => [...{camel_name}Keys.details(), id] as const,
}};

export function useList{pascal_name}Items(
  filters?: {pascal_name}ItemFilters,
  options?: UseQueryOptions<{pascal_name}ItemListResponse, RepositoryError>
) {{
  return useQuery({{
    queryKey: {camel_name}Keys.list(filters),
    queryFn: () => {camel_name}Repository.list(filters),
    staleTime: 30000,
    ...options
  }});
}}

export function useGet{pascal_name}Item(
  id: string,
  options?: UseQueryOptions<{pascal_name}ItemResponse, RepositoryError>
) {{
  return useQuery({{
    queryKey: {camel_name}Keys.detail(id),
    queryFn: () => {camel_name}Repository.get(id),
    enabled: !!id,
    staleTime: 30000,
    ...options
  }});
}}

export function useCreate{pascal_name}Item(
  options?: UseMutationOptions<{pascal_name}ItemResponse, RepositoryError, Create{pascal_name}ItemDTO>
) {{
  const queryClient = useQueryClient();

  return useMutation({{
    mutationFn: (data: Create{pascal_name}ItemDTO) => {camel_name}Repository.create(data),
    onSuccess: (response) => {{
      queryClient.invalidateQueries({{ queryKey: {camel_name}Keys.lists() }});
      if (response.data) {{
        queryClient.setQueryData({camel_name}Keys.detail(response.data.id), response);
      }}
    }},
    ...options
  }});
}}

export function useUpdate{pascal_name}Item(
  options?: UseMutationOptions<{pascal_name}ItemResponse, RepositoryError, Update{pascal_name}ItemDTO>
) {{
  const queryClient = useQueryClient();

  return useMutation({{
    mutationFn: (data: Update{pascal_name}ItemDTO) => {camel_name}Repository.update(data),
    onSuccess: (response, variables) => {{
      if (response.data) {{
        queryClient.setQueryData({camel_name}Keys.detail(variables.id), response);
      }}
      queryClient.invalidateQueries({{ queryKey: {camel_name}Keys.lists() }});
    }},
    ...options
  }});
}}

export function useRemove{pascal_name}Item(
  options?: UseMutationOptions<{{ success: boolean; message?: string }}, RepositoryError, string>
) {{
  const queryClient = useQueryClient();

  return useMutation({{
    mutationFn: (id: string) => {camel_name}Repository.remove(id),
    onSuccess: (_, id) => {{
      queryClient.removeQueries({{ queryKey: {camel_name}Keys.detail(id) }});
      queryClient.invalidateQueries({{ queryKey: {camel_name}Keys.lists() }});
    }},
    ...options
  }});
}}"""
    
    with open(os.path.join(feature_dir, "hooks.ts"), "w") as f:
        f.write(content)

def generate_page_tsx(feature_dir, feature_name, feature_info):
    """Generate FeaturePage.tsx file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""/**
 * {pascal_name} Page Component
 * Main page component for {feature_info['description']}
 */

import React from 'react';
import {{
  useList{pascal_name}Items,
  useCreate{pascal_name}Item,
  useUpdate{pascal_name}Item,
  useRemove{pascal_name}Item
}} from './hooks';

export function {pascal_name}Page() {{
  // TODO: Wire up data using hooks when ready
  // const {{ data, isLoading, error }} = useList{pascal_name}Items();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">{feature_info['name']}</h1>
      
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">
          {feature_info['description']}
        </p>
        
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-yellow-800">
            This page is ready for implementation. Use the hooks to wire up data operations.
          </p>
        </div>
      </div>
    </div>
  );
}}

export default {pascal_name}Page;"""
    
    with open(os.path.join(feature_dir, f"{pascal_name}Page.tsx"), "w") as f:
        f.write(content)

def generate_readme_md(feature_dir, feature_name, feature_info):
    """Generate README.md file"""
    pascal_name = to_pascal_case(feature_name)
    content = f"""# {feature_info['name']} Feature

## Overview
{feature_info['description']}

## File Structure
```
{feature_name}/
├── stories.md              # User stories & acceptance criteria
├── database.md             # Database schema
├── domain.ts              # Domain types (DTOs)
├── repo.interface.ts      # Repository interface
├── repo.mock.ts           # Mock implementation
├── repo.supabase.ts       # Supabase implementation
├── repo.current.ts        # Environment switcher
├── hooks.ts              # TanStack Query hooks
├── {pascal_name}Page.tsx  # Page component
└── README.md             # This file
```

## Development Status
- [ ] Stories defined
- [ ] Database schema defined
- [x] Domain types created
- [x] Repository interface defined
- [x] Mock implementation ready
- [x] Supabase adapter ready
- [x] Hooks created
- [x] Page shell created
- [ ] UI implementation complete
- [ ] Connected to database

## Quick Start

### Using Mock Data (Default)
```bash
VITE_USE_MOCK=true npm run dev
```

### Using Supabase
```bash
VITE_USE_MOCK=false npm run dev
```

## Implementation Checklist

- [ ] Review and update stories.md
- [ ] Define database schema in database.md
- [ ] Customize domain types for this feature
- [ ] Update mock data with realistic samples
- [ ] Implement UI in {pascal_name}Page.tsx
- [ ] Test with mock data
- [ ] Connect to Supabase when ready

## Notes
- Follow feature isolation protocol
- Do not reference files outside this feature directory
- Use only the repository interface for data operations"""
    
    with open(os.path.join(feature_dir, "README.md"), "w") as f:
        f.write(content)

# Generate all files for each feature
for feature_name, feature_info in features.items():
    feature_dir = os.path.join(base_path, feature_name)
    
    # Generate all template files
    generate_stories_md(feature_dir, feature_name, feature_info)
    generate_database_md(feature_dir, feature_name, feature_info)
    generate_domain_ts(feature_dir, feature_name)
    generate_repo_interface_ts(feature_dir, feature_name)
    generate_repo_mock_ts(feature_dir, feature_name)
    generate_repo_supabase_ts(feature_dir, feature_name)
    generate_repo_current_ts(feature_dir, feature_name)
    generate_hooks_ts(feature_dir, feature_name)
    generate_page_tsx(feature_dir, feature_name, feature_info)
    generate_readme_md(feature_dir, feature_name, feature_info)
    
    print(f"✅ Generated all files for {feature_name}")

print("\n🎉 All feature files generated successfully!")
print("\nSummary of created features:")
for feature_name in features.keys():
    print(f"  - src/features/{feature_name}/")