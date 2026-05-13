import { QuickBooksClient } from './quickbooks-client';
import { QuickBooksSyncSettings, QuickBooksSyncResult } from './quickbooks-types';
import { supabase } from '../supabase/client';

export class QuickBooksSync {
  private client: QuickBooksClient;
  private settings: QuickBooksSyncSettings;

  constructor(client: QuickBooksClient, settings: QuickBooksSyncSettings) {
    this.client = client;
    this.settings = settings;
  }

  async syncAll(): Promise<QuickBooksSyncResult> {
    const result: QuickBooksSyncResult = {
      success: true,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsFailed: 0,
      errors: [],
      syncDate: new Date()
    };

    try {
      if (this.settings.syncDonations) {
        const donationResult = await this.syncDonations();
        result.recordsCreated += donationResult.recordsCreated;
        result.recordsUpdated += donationResult.recordsUpdated;
        result.recordsFailed += donationResult.recordsFailed;
        result.errors?.push(...(donationResult.errors || []));
      }

      if (this.settings.syncExpenses) {
        const expenseResult = await this.syncExpenses();
        result.recordsCreated += expenseResult.recordsCreated;
        result.recordsUpdated += expenseResult.recordsUpdated;
        result.recordsFailed += expenseResult.recordsFailed;
        result.errors?.push(...(expenseResult.errors || []));
      }

      if (this.settings.syncInvoices) {
        const invoiceResult = await this.syncInvoices();
        result.recordsCreated += invoiceResult.recordsCreated;
        result.recordsUpdated += invoiceResult.recordsUpdated;
        result.recordsFailed += invoiceResult.recordsFailed;
        result.errors?.push(...(invoiceResult.errors || []));
      }

      if (this.settings.syncCustomers) {
        const customerResult = await this.syncCustomers();
        result.recordsCreated += customerResult.recordsCreated;
        result.recordsUpdated += customerResult.recordsUpdated;
        result.recordsFailed += customerResult.recordsFailed;
        result.errors?.push(...(customerResult.errors || []));
      }

      await this.updateLastSyncDate();
    } catch (error) {
      result.success = false;
      result.errors?.push(error instanceof Error ? error.message : 'Unknown error occurred');
    }

    return result;
  }

  async syncDonations(): Promise<QuickBooksSyncResult> {
    const result: QuickBooksSyncResult = {
      success: true,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsFailed: 0,
      errors: [],
      syncDate: new Date()
    };

    try {
      const lastSync = this.settings.lastSyncDate || new Date(0);
      
      const { data: donations, error } = await supabase
        .from('donations')
        .select('*')
        .gt('created_at', lastSync.toISOString())
        .eq('quickbooks_synced', false);

      if (error) throw error;

      for (const donation of donations || []) {
        try {
          const receipt = await this.client.createDonationSalesReceipt(
            donation.donor_name,
            donation.donor_email,
            donation.amount,
            new Date(donation.created_at).toISOString().split('T')[0],
            donation.notes,
            donation.campaign_id
          );

          await supabase
            .from('donations')
            .update({ 
              quickbooks_synced: true,
              quickbooks_id: receipt.Id,
              quickbooks_sync_date: new Date().toISOString()
            })
            .eq('id', donation.id);

          result.recordsCreated++;
        } catch (error) {
          result.recordsFailed++;
          result.errors?.push(`Failed to sync donation ${donation.id}: ${error}`);
        }
      }
    } catch (error) {
      result.success = false;
      result.errors?.push(error instanceof Error ? error.message : 'Unknown error syncing donations');
    }

    return result;
  }

  async syncExpenses(): Promise<QuickBooksSyncResult> {
    const result: QuickBooksSyncResult = {
      success: true,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsFailed: 0,
      errors: [],
      syncDate: new Date()
    };

    // TODO: Implement expense syncing
    // This would sync expenses from your system to QuickBooks

    return result;
  }

  async syncInvoices(): Promise<QuickBooksSyncResult> {
    const result: QuickBooksSyncResult = {
      success: true,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsFailed: 0,
      errors: [],
      syncDate: new Date()
    };

    try {
      const lastSync = this.settings.lastSyncDate || new Date(0);
      
      const { data: missionBookings, error } = await supabase
        .from('mission_bookings')
        .select('*')
        .gt('created_at', lastSync.toISOString())
        .eq('quickbooks_synced', false);

      if (error) throw error;

      for (const booking of missionBookings || []) {
        try {
          const customers = await this.client.searchCustomers(booking.email);
          let customer = customers[0];
          
          if (!customer) {
            customer = await this.client.createCustomer({
              DisplayName: booking.participant_name,
              PrimaryEmailAddr: { Address: booking.email }
            });
          }

          const invoice = await this.client.createInvoice({
            TxnDate: new Date(booking.created_at).toISOString().split('T')[0],
            CustomerRef: {
              value: customer.Id!,
              name: customer.DisplayName
            },
            Line: [{
              Amount: booking.amount,
              Description: `Mission Trip Booking - ${booking.mission_name}`,
              DetailType: 'SalesItemLineDetail'
            }]
          });

          await supabase
            .from('mission_bookings')
            .update({ 
              quickbooks_synced: true,
              quickbooks_invoice_id: invoice.Id,
              quickbooks_sync_date: new Date().toISOString()
            })
            .eq('id', booking.id);

          result.recordsCreated++;
        } catch (error) {
          result.recordsFailed++;
          result.errors?.push(`Failed to sync mission booking ${booking.id}: ${error}`);
        }
      }
    } catch (error) {
      result.success = false;
      result.errors?.push(error instanceof Error ? error.message : 'Unknown error syncing invoices');
    }

    return result;
  }

  async syncCustomers(): Promise<QuickBooksSyncResult> {
    const result: QuickBooksSyncResult = {
      success: true,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsFailed: 0,
      errors: [],
      syncDate: new Date()
    };

    try {
      const lastSync = this.settings.lastSyncDate || new Date(0);
      
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .gt('updated_at', lastSync.toISOString())
        .is('quickbooks_customer_id', null);

      if (error) throw error;

      for (const profile of profiles || []) {
        try {
          const customers = await this.client.searchCustomers(profile.email);
          let customer = customers[0];
          
          if (!customer) {
            customer = await this.client.createCustomer({
              DisplayName: profile.full_name,
              GivenName: profile.first_name,
              FamilyName: profile.last_name,
              PrimaryEmailAddr: { Address: profile.email },
              PrimaryPhone: profile.phone ? { FreeFormNumber: profile.phone } : undefined,
              Notes: `Imported from NPE-ERP on ${new Date().toISOString()}`
            });
            result.recordsCreated++;
          } else {
            customer = await this.client.updateCustomer({
              ...customer,
              DisplayName: profile.full_name,
              GivenName: profile.first_name,
              FamilyName: profile.last_name,
              PrimaryPhone: profile.phone ? { FreeFormNumber: profile.phone } : undefined
            });
            result.recordsUpdated++;
          }

          await supabase
            .from('profiles')
            .update({ 
              quickbooks_customer_id: customer.Id,
              quickbooks_sync_date: new Date().toISOString()
            })
            .eq('id', profile.id);

        } catch (error) {
          result.recordsFailed++;
          result.errors?.push(`Failed to sync customer ${profile.id}: ${error}`);
        }
      }
    } catch (error) {
      result.success = false;
      result.errors?.push(error instanceof Error ? error.message : 'Unknown error syncing customers');
    }

    return result;
  }

  private async updateLastSyncDate(): Promise<void> {
    this.settings.lastSyncDate = new Date();
    
    // TODO: Save settings to database
    await supabase
      .from('integration_settings')
      .update({ 
        last_sync_date: this.settings.lastSyncDate.toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('integration_type', 'quickbooks');
  }

  async performManualSync(): Promise<QuickBooksSyncResult> {
    return this.syncAll();
  }

  async scheduledSync(): Promise<void> {
    const now = new Date();
    const lastSync = this.settings.lastSyncDate || new Date(0);
    const timeSinceLastSync = now.getTime() - lastSync.getTime();
    const millisecondsInHour = 60 * 60 * 1000;
    const millisecondsInDay = 24 * millisecondsInHour;
    const millisecondsInWeek = 7 * millisecondsInDay;

    let shouldSync = false;

    switch (this.settings.syncFrequency) {
      case 'realtime':
        shouldSync = true;
        break;
      case 'hourly':
        shouldSync = timeSinceLastSync >= millisecondsInHour;
        break;
      case 'daily':
        shouldSync = timeSinceLastSync >= millisecondsInDay;
        break;
      case 'weekly':
        shouldSync = timeSinceLastSync >= millisecondsInWeek;
        break;
      case 'manual':
        shouldSync = false;
        break;
    }

    if (shouldSync) {
      await this.syncAll();
    }
  }
}

export async function createQuickBooksSync(
  client: QuickBooksClient,
  settings?: Partial<QuickBooksSyncSettings>
): Promise<QuickBooksSync> {
  const defaultSettings: QuickBooksSyncSettings = {
    syncDonations: true,
    syncExpenses: false,
    syncInvoices: true,
    syncCustomers: true,
    syncFrequency: 'daily',
    ...settings
  };

  return new QuickBooksSync(client, defaultSettings);
}