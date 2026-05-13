/**
 * Mock Household Repository Implementation
 */

import type { IHouseholdRepository } from './repo.interface';
import type { Household, HouseholdMember, CreateHouseholdMemberRequest } from '../types';

export class MockHouseholdRepository implements IHouseholdRepository {
  private mockHousehold: Household = {
    id: 'mock-household-1',
    name: "Test Family",
    primary_contact_user_id: 'mock-user-1',
    primary_contact_email: 'user@example.com',
    member_count: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  private mockMembers: HouseholdMember[] = [
    {
      id: 'mock-member-1',
      user_id: 'mock-user-1',
      user_email: 'user@example.com',
      person_id: 'mock-person-1',
      person_name: 'Jane Doe',
      household_id: 'mock-household-1',
      household_name: 'Test Family',
      relationship: 'spouse',
      is_minor: false,
      waiver_completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'mock-member-2',
      user_id: 'mock-user-1',
      user_email: 'user@example.com',
      person_id: 'mock-person-2',
      person_name: 'Johnny Doe',
      household_id: 'mock-household-1',
      household_name: 'Test Family',
      relationship: 'child',
      is_minor: true,
      waiver_completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  async getMyHousehold(): Promise<Household> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return this.mockHousehold;
  }

  async getMyHouseholdMembers(): Promise<HouseholdMember[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return this.mockMembers;
  }

  async addMemberToMyHousehold(member: CreateHouseholdMemberRequest): Promise<HouseholdMember> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const newMember: HouseholdMember = {
      id: `mock-member-${Date.now()}`,
      user_id: 'mock-user-1',
      user_email: 'user@example.com',
      person_id: `mock-person-${Date.now()}`,
      person_name: `${member.first_name} ${member.last_name}`,
      household_id: 'mock-household-1',
      household_name: 'Test Family',
      relationship: member.relationship,
      is_minor: member.is_minor,
      waiver_completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.mockMembers.push(newMember);
    this.mockHousehold.member_count++;

    return newMember;
  }
}
