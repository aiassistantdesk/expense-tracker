import { Transaction, AppSettings } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'expenseTracker_transactions',
  CATEGORIES: 'expenseTracker_categories',
  PAYMENT_MODES: 'expenseTracker_paymentModes',
  BANK_ACCOUNTS: 'expenseTracker_bankAccounts',
  SETTINGS: 'expenseTracker_settings',
};

// Default values
const DEFAULT_CATEGORIES = [
  'Food',
  'Transport',
  'Subscription',
  'Learning',
  'Room Expenses',
  'Wear',
  'Selfcare',
  'Miscellaneous',
  'Groceries',
  'Decoration',
  'Equipment',
];

const DEFAULT_PAYMENT_MODES = [
  'UPI',
  'Cash',
  'Card',
  'Amazon Pay',
  'Bank Transfer',
  'Direct Debit',
  'UPI Lite',
];

const DEFAULT_BANK_ACCOUNTS = ['HDFC', 'SBI'];

const DEFAULT_SETTINGS: AppSettings = {
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',
  theme: 'light',
};

// Generic LocalStorage helpers
export const getFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const saveToLocalStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
};

// Transaction operations
export const getAllTransactions = (): Transaction[] => {
  return getFromLocalStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
};

export const saveTransaction = (transaction: Transaction): void => {
  const transactions = getAllTransactions();
  const existingIndex = transactions.findIndex(t => t.id === transaction.id);

  if (existingIndex >= 0) {
    transactions[existingIndex] = transaction;
  } else {
    transactions.push(transaction);
  }

  saveToLocalStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
};

export const deleteTransaction = (id: string): void => {
  const transactions = getAllTransactions();
  const filtered = transactions.filter(t => t.id !== id);
  saveToLocalStorage(STORAGE_KEYS.TRANSACTIONS, filtered);
};

export const bulkSaveTransactions = (transactions: Transaction[]): void => {
  saveToLocalStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
};

export const clearAllTransactions = (): void => {
  saveToLocalStorage(STORAGE_KEYS.TRANSACTIONS, []);
};

// Categories
export const getCategories = (): string[] => {
  return getFromLocalStorage<string[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
};

export const saveCategories = (categories: string[]): void => {
  saveToLocalStorage(STORAGE_KEYS.CATEGORIES, categories);
};

export const addCategory = (category: string): void => {
  const categories = getCategories();
  if (!categories.includes(category)) {
    categories.push(category);
    saveCategories(categories);
  }
};

export const deleteCategory = (category: string): void => {
  const categories = getCategories();
  saveCategories(categories.filter(c => c !== category));
};

// Payment Modes
export const getPaymentModes = (): string[] => {
  return getFromLocalStorage<string[]>(STORAGE_KEYS.PAYMENT_MODES, DEFAULT_PAYMENT_MODES);
};

export const savePaymentModes = (modes: string[]): void => {
  saveToLocalStorage(STORAGE_KEYS.PAYMENT_MODES, modes);
};

export const addPaymentMode = (mode: string): void => {
  const modes = getPaymentModes();
  if (!modes.includes(mode)) {
    modes.push(mode);
    savePaymentModes(modes);
  }
};

export const deletePaymentMode = (mode: string): void => {
  const modes = getPaymentModes();
  savePaymentModes(modes.filter(m => m !== mode));
};

// Bank Accounts
export const getBankAccounts = (): string[] => {
  return getFromLocalStorage<string[]>(STORAGE_KEYS.BANK_ACCOUNTS, DEFAULT_BANK_ACCOUNTS);
};

export const saveBankAccounts = (accounts: string[]): void => {
  saveToLocalStorage(STORAGE_KEYS.BANK_ACCOUNTS, accounts);
};

export const addBankAccount = (account: string): void => {
  const accounts = getBankAccounts();
  if (!accounts.includes(account)) {
    accounts.push(account);
    saveBankAccounts(accounts);
  }
};

export const deleteBankAccount = (account: string): void => {
  const accounts = getBankAccounts();
  saveBankAccounts(accounts.filter(a => a !== account));
};

// Settings
export const getSettings = (): AppSettings => {
  return getFromLocalStorage<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
};

export const saveSettings = (settings: AppSettings): void => {
  saveToLocalStorage(STORAGE_KEYS.SETTINGS, settings);
};

// Clear all data
export const clearAllData = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};
