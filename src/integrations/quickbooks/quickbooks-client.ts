import {
  QuickBooksConfig,
  QuickBooksCompany,
  QuickBooksCustomer,
  QuickBooksInvoice,
  QuickBooksSalesReceipt,
  QuickBooksPayment,
  QuickBooksAccount,
  QuickBooksItem,
  QuickBooksJournalEntry,
  QuickBooksReference
} from './quickbooks-types';

export class QuickBooksClient {
  private config: QuickBooksConfig;
  private baseUrl: string;

  constructor(config: QuickBooksConfig) {
    this.config = config;
    this.baseUrl = config.environment === 'sandbox' 
      ? 'https://sandbox-quickbooks.api.intuit.com' 
      : 'https://quickbooks.api.intuit.com';
  }

  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    body?: any
  ): Promise<T> {
    if (!this.config.accessToken) {
      throw new Error('QuickBooks access token not configured');
    }

    if (!this.config.companyId) {
      throw new Error('QuickBooks company ID not configured');
    }

    const url = `${this.baseUrl}/v3/company/${this.config.companyId}${endpoint}`;
    
    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`QuickBooks API error: ${error}`);
    }

    return response.json();
  }

  async getCompanyInfo(): Promise<QuickBooksCompany> {
    const response = await this.makeRequest<any>('/companyinfo/1');
    return response.CompanyInfo;
  }

  async createCustomer(customer: QuickBooksCustomer): Promise<QuickBooksCustomer> {
    const response = await this.makeRequest<any>('/customer', 'POST', customer);
    return response.Customer;
  }

  async getCustomer(customerId: string): Promise<QuickBooksCustomer> {
    const response = await this.makeRequest<any>(`/customer/${customerId}`);
    return response.Customer;
  }

  async updateCustomer(customer: QuickBooksCustomer): Promise<QuickBooksCustomer> {
    const response = await this.makeRequest<any>('/customer', 'POST', customer);
    return response.Customer;
  }

  async searchCustomers(email: string): Promise<QuickBooksCustomer[]> {
    const query = `SELECT * FROM Customer WHERE PrimaryEmailAddr = '${email}'`;
    const response = await this.makeRequest<any>(`/query?query=${encodeURIComponent(query)}`);
    return response.QueryResponse?.Customer || [];
  }

  async createSalesReceipt(receipt: QuickBooksSalesReceipt): Promise<QuickBooksSalesReceipt> {
    const response = await this.makeRequest<any>('/salesreceipt', 'POST', receipt);
    return response.SalesReceipt;
  }

  async createInvoice(invoice: QuickBooksInvoice): Promise<QuickBooksInvoice> {
    const response = await this.makeRequest<any>('/invoice', 'POST', invoice);
    return response.Invoice;
  }

  async getInvoice(invoiceId: string): Promise<QuickBooksInvoice> {
    const response = await this.makeRequest<any>(`/invoice/${invoiceId}`);
    return response.Invoice;
  }

  async createPayment(payment: QuickBooksPayment): Promise<QuickBooksPayment> {
    const response = await this.makeRequest<any>('/payment', 'POST', payment);
    return response.Payment;
  }

  async getAccounts(accountType?: string): Promise<QuickBooksAccount[]> {
    let query = 'SELECT * FROM Account';
    if (accountType) {
      query += ` WHERE AccountType = '${accountType}'`;
    }
    const response = await this.makeRequest<any>(`/query?query=${encodeURIComponent(query)}`);
    return response.QueryResponse?.Account || [];
  }

  async getAccount(accountId: string): Promise<QuickBooksAccount> {
    const response = await this.makeRequest<any>(`/account/${accountId}`);
    return response.Account;
  }

  async createAccount(account: QuickBooksAccount): Promise<QuickBooksAccount> {
    const response = await this.makeRequest<any>('/account', 'POST', account);
    return response.Account;
  }

  async getItems(itemType?: string): Promise<QuickBooksItem[]> {
    let query = 'SELECT * FROM Item';
    if (itemType) {
      query += ` WHERE Type = '${itemType}'`;
    }
    const response = await this.makeRequest<any>(`/query?query=${encodeURIComponent(query)}`);
    return response.QueryResponse?.Item || [];
  }

  async createItem(item: QuickBooksItem): Promise<QuickBooksItem> {
    const response = await this.makeRequest<any>('/item', 'POST', item);
    return response.Item;
  }

  async createJournalEntry(entry: QuickBooksJournalEntry): Promise<QuickBooksJournalEntry> {
    const response = await this.makeRequest<any>('/journalentry', 'POST', entry);
    return response.JournalEntry;
  }

  async createDonationSalesReceipt(
    donorName: string,
    donorEmail: string,
    amount: number,
    date: string,
    description?: string,
    campaignId?: string
  ): Promise<QuickBooksSalesReceipt> {
    let customer = await this.findOrCreateCustomer(donorEmail, donorName);
    
    const donationItem = await this.findOrCreateDonationItem();
    
    const salesReceipt: QuickBooksSalesReceipt = {
      TxnDate: date,
      CustomerRef: {
        value: customer.Id!,
        name: customer.DisplayName
      },
      Line: [{
        Amount: amount,
        Description: description || `Donation${campaignId ? ` - Campaign ${campaignId}` : ''}`,
        DetailType: 'SalesItemLineDetail',
        SalesItemLineDetail: {
          ItemRef: {
            value: donationItem.Id!,
            name: donationItem.Name
          }
        }
      }]
    };

    return this.createSalesReceipt(salesReceipt);
  }

  private async findOrCreateCustomer(email: string, name: string): Promise<QuickBooksCustomer> {
    const customers = await this.searchCustomers(email);
    
    if (customers.length > 0) {
      return customers[0];
    }

    const nameParts = name.split(' ');
    const customer: QuickBooksCustomer = {
      DisplayName: name,
      GivenName: nameParts[0],
      FamilyName: nameParts.length > 1 ? nameParts[nameParts.length - 1] : undefined,
      PrimaryEmailAddr: {
        Address: email
      },
      Active: true
    };

    return this.createCustomer(customer);
  }

  private async findOrCreateDonationItem(): Promise<QuickBooksItem> {
    const items = await this.getItems('Service');
    const donationItem = items.find(item => item.Name === 'Donation' || item.Name === 'Charitable Donation');
    
    if (donationItem) {
      return donationItem;
    }

    const incomeAccounts = await this.getAccounts('Income');
    let incomeAccount = incomeAccounts.find(acc => acc.Name === 'Donations' || acc.Name === 'Charitable Contributions');
    
    if (!incomeAccount && incomeAccounts.length > 0) {
      incomeAccount = incomeAccounts[0];
    }

    if (!incomeAccount) {
      incomeAccount = await this.createAccount({
        Name: 'Donations',
        AccountType: 'Income',
        AccountSubType: 'NonProfitIncome'
      });
    }

    const item: QuickBooksItem = {
      Name: 'Donation',
      Type: 'Service',
      Description: 'Charitable donation',
      IncomeAccountRef: {
        value: incomeAccount.Id!,
        name: incomeAccount.Name
      },
      Active: true
    };

    return this.createItem(item);
  }

  async refreshAccessToken(): Promise<{ accessToken: string; refreshToken: string }> {
    if (!this.config.refreshToken) {
      throw new Error('Refresh token not available');
    }

    const response = await fetch('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64')}`
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: this.config.refreshToken
      })
    });

    if (!response.ok) {
      throw new Error('Failed to refresh QuickBooks access token');
    }

    const data = await response.json();
    
    this.config.accessToken = data.access_token;
    this.config.refreshToken = data.refresh_token;

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token
    };
  }

  getAuthorizationUrl(): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      scope: 'com.intuit.quickbooks.accounting',
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      state: crypto.randomUUID()
    });

    return `https://appcenter.intuit.com/connect/oauth2?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await fetch('https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64')}`
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: this.config.redirectUri
      })
    });

    if (!response.ok) {
      throw new Error('Failed to exchange code for QuickBooks tokens');
    }

    const data = await response.json();
    
    this.config.accessToken = data.access_token;
    this.config.refreshToken = data.refresh_token;

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token
    };
  }
}

let quickBooksClientInstance: QuickBooksClient | null = null;

export function getQuickBooksClient(config?: QuickBooksConfig): QuickBooksClient {
  if (!quickBooksClientInstance && config) {
    quickBooksClientInstance = new QuickBooksClient(config);
  }
  
  if (!quickBooksClientInstance) {
    throw new Error('QuickBooks client not initialized. Please provide configuration.');
  }
  
  return quickBooksClientInstance;
}

export function initializeQuickBooks(config: QuickBooksConfig): QuickBooksClient {
  return getQuickBooksClient(config);
}