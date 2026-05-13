export interface QuickBooksConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  environment: 'sandbox' | 'production';
  companyId?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface QuickBooksCompany {
  CompanyName: string;
  LegalName?: string;
  CompanyAddr?: QuickBooksAddress;
  CompanyEmailAddr?: QuickBooksEmailAddress;
  CompanyStartDate?: string;
  FiscalYearStartMonth?: string;
  Country?: string;
  SupportedLanguages?: string;
}

export interface QuickBooksAddress {
  Id?: string;
  Line1?: string;
  Line2?: string;
  Line3?: string;
  Line4?: string;
  Line5?: string;
  City?: string;
  Country?: string;
  CountrySubDivisionCode?: string;
  PostalCode?: string;
}

export interface QuickBooksEmailAddress {
  Address?: string;
}

export interface QuickBooksCustomer {
  Id?: string;
  DisplayName: string;
  GivenName?: string;
  MiddleName?: string;
  FamilyName?: string;
  CompanyName?: string;
  PrimaryEmailAddr?: QuickBooksEmailAddress;
  PrimaryPhone?: QuickBooksPhoneNumber;
  BillAddr?: QuickBooksAddress;
  Active?: boolean;
  Balance?: number;
  BalanceWithJobs?: number;
  CurrencyRef?: QuickBooksReference;
  PreferredDeliveryMethod?: string;
  Notes?: string;
}

export interface QuickBooksPhoneNumber {
  FreeFormNumber?: string;
}

export interface QuickBooksReference {
  value: string;
  name?: string;
}

export interface QuickBooksInvoice {
  Id?: string;
  DocNumber?: string;
  TxnDate: string;
  CustomerRef: QuickBooksReference;
  Line: QuickBooksInvoiceLine[];
  DueDate?: string;
  TotalAmt?: number;
  Balance?: number;
  EmailStatus?: 'NotSet' | 'NeedToSend' | 'EmailSent';
  BillEmail?: QuickBooksEmailAddress;
  DeliveryInfo?: {
    DeliveryType?: 'Email' | 'Tradeshift';
    DeliveryTime?: string;
  };
}

export interface QuickBooksInvoiceLine {
  Id?: string;
  LineNum?: number;
  Description?: string;
  Amount: number;
  DetailType: 'SalesItemLineDetail' | 'GroupLineDetail' | 'DescriptionOnly' | 'DiscountLineDetail' | 'SubTotalLineDetail';
  SalesItemLineDetail?: {
    ItemRef?: QuickBooksReference;
    ServiceDate?: string;
    TaxCodeRef?: QuickBooksReference;
    Qty?: number;
    UnitPrice?: number;
  };
}

export interface QuickBooksSalesReceipt {
  Id?: string;
  DocNumber?: string;
  TxnDate: string;
  CustomerRef?: QuickBooksReference;
  Line: QuickBooksSalesReceiptLine[];
  TotalAmt?: number;
  PaymentMethodRef?: QuickBooksReference;
  DepositToAccountRef?: QuickBooksReference;
  EmailStatus?: 'NotSet' | 'NeedToSend' | 'EmailSent';
}

export interface QuickBooksSalesReceiptLine {
  Id?: string;
  LineNum?: number;
  Description?: string;
  Amount: number;
  DetailType: 'SalesItemLineDetail' | 'GroupLineDetail' | 'DescriptionOnly' | 'DiscountLineDetail' | 'SubTotalLineDetail';
  SalesItemLineDetail?: {
    ItemRef?: QuickBooksReference;
    ServiceDate?: string;
    TaxCodeRef?: QuickBooksReference;
    Qty?: number;
    UnitPrice?: number;
  };
}

export interface QuickBooksPayment {
  Id?: string;
  TxnDate: string;
  CustomerRef: QuickBooksReference;
  TotalAmt: number;
  PaymentMethodRef?: QuickBooksReference;
  DepositToAccountRef?: QuickBooksReference;
  PaymentRefNum?: string;
  Line?: Array<{
    Amount: number;
    LinkedTxn: Array<{
      TxnId: string;
      TxnType: 'Invoice' | 'CreditMemo' | 'Charge' | 'StatementCharge';
    }>;
  }>;
}

export interface QuickBooksAccount {
  Id?: string;
  Name: string;
  AccountType: 'Bank' | 'OtherCurrentAsset' | 'FixedAsset' | 'OtherAsset' | 'AccountsReceivable' | 
                'Equity' | 'Expense' | 'OtherExpense' | 'CostOfGoodsSold' | 'AccountsPayable' | 
                'CreditCard' | 'LongTermLiability' | 'OtherCurrentLiability' | 'Income' | 'OtherIncome';
  AccountSubType?: string;
  CurrentBalance?: number;
  CurrentBalanceWithSubAccounts?: number;
  Classification?: 'Asset' | 'Equity' | 'Expense' | 'Liability' | 'Revenue';
  FullyQualifiedName?: string;
  Active?: boolean;
  Description?: string;
  AcctNum?: string;
}

export interface QuickBooksItem {
  Id?: string;
  Name: string;
  Type: 'Inventory' | 'Service' | 'NonInventory' | 'Group';
  Active?: boolean;
  FullyQualifiedName?: string;
  Description?: string;
  UnitPrice?: number;
  PurchaseCost?: number;
  IncomeAccountRef?: QuickBooksReference;
  ExpenseAccountRef?: QuickBooksReference;
  QtyOnHand?: number;
  TrackQtyOnHand?: boolean;
}

export interface QuickBooksJournalEntry {
  Id?: string;
  DocNumber?: string;
  TxnDate: string;
  Line: QuickBooksJournalEntryLine[];
  TotalAmt?: number;
  Adjustment?: boolean;
  PrivateNote?: string;
}

export interface QuickBooksJournalEntryLine {
  Id?: string;
  Description?: string;
  Amount: number;
  DetailType: 'JournalEntryLineDetail';
  JournalEntryLineDetail: {
    PostingType: 'Debit' | 'Credit';
    AccountRef: QuickBooksReference;
    Entity?: {
      EntityRef?: QuickBooksReference;
      Type?: 'Customer' | 'Vendor' | 'Employee';
    };
  };
}

export interface QuickBooksSyncSettings {
  syncDonations: boolean;
  syncExpenses: boolean;
  syncInvoices: boolean;
  syncCustomers: boolean;
  defaultIncomeAccount?: string;
  defaultExpenseAccount?: string;
  defaultAssetAccount?: string;
  donationItem?: string;
  syncFrequency: 'realtime' | 'hourly' | 'daily' | 'weekly' | 'manual';
  lastSyncDate?: Date;
}

export interface QuickBooksSyncResult {
  success: boolean;
  recordsCreated: number;
  recordsUpdated: number;
  recordsFailed: number;
  errors?: string[];
  syncDate: Date;
}