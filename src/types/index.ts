export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  tags: string[];
  date: string; // ISO date string
  status: 'debited' | 'credited';
  paymentMode: string;
  bankAccount: string;
  image?: string; // base64 string
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  currency: string;
  dateFormat: string;
  theme: 'light' | 'dark';
}

export interface FilterState {
  dateFrom: string;
  dateTo: string;
  categories: string[];
  paymentModes: string[];
  bankAccounts: string[];
  status: 'all' | 'debited' | 'credited';
  searchQuery: string;
}

export interface DashboardStats {
  totalSpent: number;
  totalIncome: number;
  netBalance: number;
  transactionCount: number;
  averageDailySpending: number;
  highestSpendingDay: {
    date: string;
    amount: number;
  };
  mostUsedCategory: string;
  mostUsedPaymentMode: string;
}

export interface MonthlyData {
  month: string;
  debited: number;
  credited: number;
  net: number;
}

export interface CategoryData {
  name: string;
  value: number;
  count: number;
  color?: string;
}

export interface PaymentModeData {
  name: string;
  amount: number;
  count: number;
}

export interface CalendarDayData {
  date: string;
  amount: number;
  count: number;
}

export type DatePreset = 'today' | 'week' | 'month' | 'lastMonth' | 'year' | 'all';
