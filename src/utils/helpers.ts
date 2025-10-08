import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from 'date-fns';
import { Transaction, FilterState, DatePreset } from '../types';

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Format currency
export const formatCurrency = (amount: number, currency: string = '₹'): string => {
  return `${currency}${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Format date
export const formatDate = (date: string | Date, dateFormat: string = 'DD/MM/YYYY'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  switch (dateFormat) {
    case 'DD/MM/YYYY':
      return format(dateObj, 'dd/MM/yyyy');
    case 'MM/DD/YYYY':
      return format(dateObj, 'MM/dd/yyyy');
    case 'YYYY-MM-DD':
      return format(dateObj, 'yyyy-MM-dd');
    default:
      return format(dateObj, 'dd/MM/yyyy');
  }
};

// Get date range for preset
export const getDateRangeForPreset = (preset: DatePreset): { from: string; to: string } => {
  const now = new Date();

  switch (preset) {
    case 'today':
      return {
        from: startOfDay(now).toISOString(),
        to: endOfDay(now).toISOString(),
      };
    case 'week':
      return {
        from: startOfWeek(now).toISOString(),
        to: endOfWeek(now).toISOString(),
      };
    case 'month':
      return {
        from: startOfMonth(now).toISOString(),
        to: endOfMonth(now).toISOString(),
      };
    case 'lastMonth':
      const lastMonth = subMonths(now, 1);
      return {
        from: startOfMonth(lastMonth).toISOString(),
        to: endOfMonth(lastMonth).toISOString(),
      };
    case 'year':
      return {
        from: startOfYear(now).toISOString(),
        to: endOfYear(now).toISOString(),
      };
    case 'all':
    default:
      return {
        from: new Date('2000-01-01').toISOString(),
        to: new Date('2100-12-31').toISOString(),
      };
  }
};

// Filter transactions
export const filterTransactions = (
  transactions: Transaction[],
  filters: FilterState
): Transaction[] => {
  return transactions.filter(transaction => {
    // Date range filter
    const transactionDate = new Date(transaction.date);
    const fromDate = new Date(filters.dateFrom);
    const toDate = new Date(filters.dateTo);

    if (transactionDate < fromDate || transactionDate > toDate) {
      return false;
    }

    // Status filter
    if (filters.status !== 'all' && transaction.status !== filters.status) {
      return false;
    }

    // Category filter
    if (filters.categories.length > 0 && !filters.categories.includes(transaction.category)) {
      return false;
    }

    // Payment mode filter
    if (filters.paymentModes.length > 0 && !filters.paymentModes.includes(transaction.paymentMode)) {
      return false;
    }

    // Bank account filter
    if (filters.bankAccounts.length > 0 && !filters.bankAccounts.includes(transaction.bankAccount)) {
      return false;
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matchesDescription = transaction.description.toLowerCase().includes(query);
      const matchesCategory = transaction.category.toLowerCase().includes(query);
      const matchesTags = transaction.tags.some(tag => tag.toLowerCase().includes(query));

      if (!matchesDescription && !matchesCategory && !matchesTags) {
        return false;
      }
    }

    return true;
  });
};

// Sort transactions
export const sortTransactions = (
  transactions: Transaction[],
  sortBy: 'date' | 'amount' | 'category',
  order: 'asc' | 'desc' = 'desc'
): Transaction[] => {
  const sorted = [...transactions].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'date':
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        break;
      case 'amount':
        comparison = a.amount - b.amount;
        break;
      case 'category':
        comparison = a.category.localeCompare(b.category);
        break;
    }

    return order === 'asc' ? comparison : -comparison;
  });

  return sorted;
};

// Convert image file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Validate transaction
export const validateTransaction = (transaction: Partial<Transaction>): string[] => {
  const errors: string[] = [];

  if (!transaction.description || transaction.description.trim() === '') {
    errors.push('Description is required');
  }

  if (!transaction.amount || transaction.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }

  if (!transaction.category || transaction.category.trim() === '') {
    errors.push('Category is required');
  }

  if (!transaction.date) {
    errors.push('Date is required');
  }

  if (!transaction.paymentMode || transaction.paymentMode.trim() === '') {
    errors.push('Payment mode is required');
  }

  if (!transaction.bankAccount || transaction.bankAccount.trim() === '') {
    errors.push('Bank account is required');
  }

  return errors;
};

// Export transactions to CSV
export const exportToCSV = (transactions: Transaction[]): void => {
  const headers = [
    'Date',
    'Description',
    'Amount',
    'Category',
    'Tags',
    'Status',
    'Payment Mode',
    'Bank Account',
  ];

  const csvData = transactions.map(t => [
    t.date,
    t.description,
    t.amount.toString(),
    t.category,
    t.tags.join(', '),
    t.status,
    t.paymentMode,
    t.bankAccount,
  ]);

  const csvContent = [
    headers.join(','),
    ...csvData.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `expense-tracker-${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
