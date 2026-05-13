import { Partner, PartnerFormData } from '../types/partner';
import { getDataSource } from './config';
import { mockPartnerServiceImpl } from './mockData/simpleServiceMocks';

class PartnerService {
  async getPartners(activeOnly: boolean = false): Promise<Partner[]> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPartnerServiceImpl.getPartners();
    }

    try {
      let query = supabase
        .from('partners')
        .select('*')
        .order('display_order', { ascending: true })
        .order('name', { ascending: true });

      if (activeOnly) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching partners:', error);
        throw error;
      }

      return (data || []).map(this.mapToPartner);
    } catch (error) {
      console.error('Error in getPartners:', error);
      throw error;
    }
  }

  async getPartnerById(id: string): Promise<Partner | null> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPartnerServiceImpl.getPartnerById(id);
    }

    try {
      const { data, error } = await mockDb
        .from('partners')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching partner:', error);
        return null;
      }

      return data ? this.mapToPartner(data) : null;
    } catch (error) {
      console.error('Error in getPartnerById:', error);
      return null;
    }
  }

  async createPartner(partnerData: PartnerFormData): Promise<Partner> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPartnerServiceImpl.createPartner(partnerData);
    }

    try {
      const { data: { user } } = await { data: { user: null } };
      
      const { data, error } = await mockDb
        .from('partners')
        .insert({
          name: partnerData.name,
          description: partnerData.description,
          logo: partnerData.logo,
          website: partnerData.website,
          partner_type: partnerData.partnerType,
          is_active: partnerData.isActive,
          display_order: partnerData.displayOrder,
          contact_name: partnerData.contactName,
          contact_email: partnerData.contactEmail,
          contact_phone: partnerData.contactPhone,
          partnership_start_date: partnerData.partnershipStartDate,
          partnership_end_date: partnerData.partnershipEndDate,
          notes: partnerData.notes,
          created_by: user?.id,
          updated_by: user?.id,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating partner:', error);
        throw error;
      }

      return this.mapToPartner(data);
    } catch (error) {
      console.error('Error in createPartner:', error);
      throw error;
    }
  }

  async updatePartner(id: string, partnerData: Partial<PartnerFormData>): Promise<Partner> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPartnerServiceImpl.updatePartner(id, partnerData);
    }

    try {
      const { data: { user } } = await { data: { user: null } };
      
      const updateData: any = {
        updated_at: new Date().toISOString(),
        updated_by: user?.id,
      };

      if (partnerData.name !== undefined) updateData.name = partnerData.name;
      if (partnerData.description !== undefined) updateData.description = partnerData.description;
      if (partnerData.logo !== undefined) updateData.logo = partnerData.logo;
      if (partnerData.website !== undefined) updateData.website = partnerData.website;
      if (partnerData.partnerType !== undefined) updateData.partner_type = partnerData.partnerType;
      if (partnerData.isActive !== undefined) updateData.is_active = partnerData.isActive;
      if (partnerData.displayOrder !== undefined) updateData.display_order = partnerData.displayOrder;
      if (partnerData.contactName !== undefined) updateData.contact_name = partnerData.contactName;
      if (partnerData.contactEmail !== undefined) updateData.contact_email = partnerData.contactEmail;
      if (partnerData.contactPhone !== undefined) updateData.contact_phone = partnerData.contactPhone;
      if (partnerData.partnershipStartDate !== undefined) updateData.partnership_start_date = partnerData.partnershipStartDate;
      if (partnerData.partnershipEndDate !== undefined) updateData.partnership_end_date = partnerData.partnershipEndDate;
      if (partnerData.notes !== undefined) updateData.notes = partnerData.notes;

      const { data, error } = await mockDb
        .from('partners')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating partner:', error);
        throw error;
      }

      return this.mapToPartner(data);
    } catch (error) {
      console.error('Error in updatePartner:', error);
      throw error;
    }
  }

  async deletePartner(id: string): Promise<boolean> {
    // Use mock data when configured
    if (getDataSource() === 'mock') {
      return await mockPartnerServiceImpl.deletePartner(id);
    }

    try {
      const { error } = await mockDb
        .from('partners')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting partner:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error in deletePartner:', error);
      return false;
    }
  }

  async uploadPartnerLogo(file: File): Promise<string> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `partner-${Date.now()}.${fileExt}`;
      const filePath = `partner-logos/${fileName}`;

      const { error: uploadError } = await { from: () => ({ upload: () => Promise.resolve({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: "" } }) }) }
        .from('partner-assets')
        .upload(filePath, file);

      if (uploadError) {
        // Try creating the bucket if it doesn't exist
        if (uploadError.message?.includes('not found')) {
          await this.createPartnerAssetsBucket();
          // Retry upload
          const { error: retryError } = await { from: () => ({ upload: () => Promise.resolve({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: "" } }) }) }
            .from('partner-assets')
            .upload(filePath, file);
          
          if (retryError) {
            throw retryError;
          }
        } else {
          throw uploadError;
        }
      }

      const { data } = { from: () => ({ upload: () => Promise.resolve({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: "" } }) }) }
        .from('partner-assets')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading partner logo:', error);
      throw error;
    }
  }

  async reorderPartners(partnersWithNewOrder: { id: string; displayOrder: number }[]): Promise<void> {
    try {
      const { data: { user } } = await { data: { user: null } };
      
      const updates = partnersWithNewOrder.map(partner => ({
        id: partner.id,
        display_order: partner.displayOrder,
        updated_at: new Date().toISOString(),
        updated_by: user?.id,
      }));

      for (const update of updates) {
        await mockDb
          .from('partners')
          .update({
            display_order: update.display_order,
            updated_at: update.updated_at,
            updated_by: update.updated_by,
          })
          .eq('id', update.id);
      }
    } catch (error) {
      console.error('Error reordering partners:', error);
      throw error;
    }
  }

  private async createPartnerAssetsBucket() {
    // This would typically be done via migration, but included here as fallback
    console.log('Partner assets bucket creation should be done via database migration');
  }

  private mapToPartner(data: any): Partner {
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      logo: data.logo,
      website: data.website,
      partnerType: data.partner_type,
      isActive: data.is_active,
      displayOrder: data.display_order,
      contactName: data.contact_name,
      contactEmail: data.contact_email,
      contactPhone: data.contact_phone,
      partnershipStartDate: data.partnership_start_date ? new Date(data.partnership_start_date) : undefined,
      partnershipEndDate: data.partnership_end_date ? new Date(data.partnership_end_date) : undefined,
      notes: data.notes,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      createdBy: data.created_by,
      updatedBy: data.updated_by,
    };
  }
}

const partnerService = new PartnerService();
export { partnerService };
export default partnerService;