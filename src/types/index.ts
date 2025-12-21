export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  phone?: string;
  createdAt: string;
  lastLoginAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  currency: Currency;
  language: string;
  timezone: string;
  notifications: NotificationSettings;
  twoFactorEnabled: boolean;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  transactionAlerts: boolean;
  securityAlerts: boolean;
  marketingEmails: boolean;
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'AUD';

export type AccountType = 'checking' | 'savings' | 'investment' | 'credit' | 'loan';

export type AccountStatus = 'active' | 'inactive' | 'frozen' | 'closed';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  status: AccountStatus;
  balance: number;
  availableBalance: number;
  currency: Currency;
  accountNumber: string;
  routingNumber?: string;
  interestRate?: number;
  creditLimit?: number;
  minimumBalance?: number;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'credit' | 'debit';

export type TransactionCategory =
  | 'income'
  | 'salary'
  | 'transfer'
  | 'payment'
  | 'shopping'
  | 'groceries'
  | 'dining'
  | 'entertainment'
  | 'utilities'
  | 'healthcare'
  | 'transportation'
  | 'travel'
  | 'education'
  | 'investment'
  | 'fees'
  | 'refund'
  | 'other';

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  category: TransactionCategory;
  status: TransactionStatus;
  amount: number;
  currency: Currency;
  description: string;
  merchant?: string;
  merchantLogo?: string;
  reference: string;
  balanceAfter: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
  processedAt?: string;
}

export interface TransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: Currency;
  description?: string;
  scheduledAt?: string;
}

export type TransferType = 'internal' | 'domestic' | 'international';

export type TransferStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface Transfer {
  id: string;
  type: TransferType;
  status: TransferStatus;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: Currency;
  fee: number;
  description?: string;
  reference: string;
  createdAt: string;
  processedAt?: string;
  estimatedArrival?: string;
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  name: string;
  type: 'stock' | 'etf' | 'bond' | 'crypto' | 'mutual_fund';
  quantity: number;
  avgCost: number;
  currentPrice: number;
  marketValue: number;
  totalReturn: number;
  totalReturnPercent: number;
  dayChange: number;
  dayChangePercent: number;
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  totalValue: number;
  totalCost: number;
  totalReturn: number;
  totalReturnPercent: number;
  dayChange: number;
  dayChangePercent: number;
  holdings: PortfolioHolding[];
  allocation: PortfolioAllocation[];
  updatedAt: string;
}

export interface PortfolioAllocation {
  category: string;
  value: number;
  percentage: number;
  color: string;
}

export interface DashboardMetrics {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  netChange: number;
  netChangePercent: number;
  accountsSummary: AccountsSummary[];
  recentTransactions: Transaction[];
  spendingByCategory: SpendingCategory[];
  balanceHistory: BalanceHistoryPoint[];
}

export interface AccountsSummary {
  type: AccountType;
  count: number;
  totalBalance: number;
}

export interface SpendingCategory {
  category: TransactionCategory;
  amount: number;
  percentage: number;
  color: string;
}

export interface BalanceHistoryPoint {
  date: string;
  balance: number;
}

export interface ReportConfig {
  type: 'spending' | 'income' | 'net_worth' | 'tax' | 'custom';
  dateRange: DateRange;
  accounts: string[];
  categories?: TransactionCategory[];
  format: 'pdf' | 'csv' | 'xlsx';
}

export interface DateRange {
  start: string;
  end: string;
}

export interface Report {
  id: string;
  config: ReportConfig;
  status: 'generating' | 'ready' | 'failed';
  generatedAt?: string;
  downloadUrl?: string;
  expiresAt?: string;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  type?: string;
  category?: string;
  accountId?: string;
}
