/**
 * Household Repository Interface
 */

import type { Household, HouseholdMember, CreateHouseholdMemberRequest } from '../types';

export interface IHouseholdRepository {
  /**
   * Get the current user's household
   */
  getMyHousehold(): Promise<Household>;

  /**
   * Get all members of the current user's household
   */
  getMyHouseholdMembers(): Promise<HouseholdMember[]>;

  /**
   * Add a member to the current user's household
   */
  addMemberToMyHousehold(member: CreateHouseholdMemberRequest): Promise<HouseholdMember>;
}
