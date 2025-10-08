import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, AppSettings, FilterState } from '../types';
import {
  fetchAllData,
  saveTransactionToFile,
  deleteTransactionFromFile,
  bulkSaveTransactionsToFile,
  saveCategoriesToFile,
  savePaymentModesToFile,
  saveBankAccountsToFile,
  saveSettingsToFile,
  clearAllDataFromFile,
} from '../utils/fileStorage';
import { generateId, getDateRangeForPreset } from '../utils/helpers';

interface ExpenseContextType {
  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (transactions: Transaction[]) => void;

  // Categories
  categories: string[];
  addCategory: (category: string) => void;
  updateCategory: (oldName: string, newName: string) => void;
  deleteCategory: (category: string) => void;

  // Payment Modes
  paymentModes: string[];
  addPaymentMode: (mode: string) => void;
  deletePaymentMode: (mode: string) => void;

  // Bank Accounts
  bankAccounts: string[];
  addBankAccount: (account: string) => void;
  deleteBankAccount: (account: string) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Filters
  filters: FilterState;
  updateFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;

  // Data management
  clearAll: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

const initialFilters: FilterState = {
  ...getDateRangeForPreset('all'),
  dateFrom: getDateRangeForPreset('all').from,
  dateTo: getDateRangeForPreset('all').to,
  categories: [],
  paymentModes: [],
  bankAccounts: [],
  status: 'all',
  searchQuery: '',
};

export const ExpenseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [paymentModes, setPaymentModes] = useState<string[]>([]);
  const [bankAccounts, setBankAccounts] = useState<string[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    currency: '₹',
    dateFormat: 'DD/MM/YYYY',
    theme: 'light',
  });
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  // Load data on mount from file
  useEffect(() => {
    const loadData = async () => {
      const data = await fetchAllData();
      setTransactions(data.transactions);
      setCategories(data.categories);
      setPaymentModes(data.paymentModes);
      setBankAccounts(data.bankAccounts);
      setSettings(data.settings);
    };
    loadData();
  }, []);

  // Transaction operations
  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...transactions, newTransaction];
    await saveTransactionToFile(newTransaction, updated);
    setTransactions(updated);
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    const updatedTransactions = transactions.map(t =>
      t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    );

    const updatedTransaction = updatedTransactions.find(t => t.id === id);
    if (updatedTransaction) {
      await saveTransactionToFile(updatedTransaction, updatedTransactions);
      setTransactions(updatedTransactions);
    }
  };

  const deleteTransaction = async (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    await deleteTransactionFromFile(id, updated);
    setTransactions(updated);
  };

  const importTransactions = async (newTransactions: Transaction[]) => {
    await bulkSaveTransactionsToFile(newTransactions);
    setTransactions(newTransactions);
  };

  // Category operations
  const addCategory = async (category: string) => {
    if (!categories.includes(category)) {
      const updated = [...categories, category];
      await saveCategoriesToFile(updated);
      setCategories(updated);
    }
  };

  const updateCategory = async (oldName: string, newName: string) => {
    const updated = categories.map(c => (c === oldName ? newName : c));
    await saveCategoriesToFile(updated);
    setCategories(updated);

    // Update transactions with old category
    const updatedTransactions = transactions.map(t =>
      t.category === oldName ? { ...t, category: newName } : t
    );
    await bulkSaveTransactionsToFile(updatedTransactions);
    setTransactions(updatedTransactions);
  };

  const deleteCategory = async (category: string) => {
    const updated = categories.filter(c => c !== category);
    await saveCategoriesToFile(updated);
    setCategories(updated);
  };

  // Payment mode operations
  const addPaymentMode = async (mode: string) => {
    if (!paymentModes.includes(mode)) {
      const updated = [...paymentModes, mode];
      await savePaymentModesToFile(updated);
      setPaymentModes(updated);
    }
  };

  const deletePaymentMode = async (mode: string) => {
    const updated = paymentModes.filter(m => m !== mode);
    await savePaymentModesToFile(updated);
    setPaymentModes(updated);
  };

  // Bank account operations
  const addBankAccount = async (account: string) => {
    if (!bankAccounts.includes(account)) {
      const updated = [...bankAccounts, account];
      await saveBankAccountsToFile(updated);
      setBankAccounts(updated);
    }
  };

  const deleteBankAccount = async (account: string) => {
    const updated = bankAccounts.filter(a => a !== account);
    await saveBankAccountsToFile(updated);
    setBankAccounts(updated);
  };

  // Settings operations
  const updateSettings = async (updates: Partial<AppSettings>) => {
    const updated = { ...settings, ...updates };
    await saveSettingsToFile(updated);
    setSettings(updated);

    // Apply theme
    if (updates.theme) {
      document.documentElement.classList.toggle('dark', updates.theme === 'dark');
    }
  };

  // Filter operations
  const updateFilters = (updates: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Clear all data
  const clearAll = async () => {
    await clearAllDataFromFile();
    const data = await fetchAllData();
    setTransactions(data.transactions);
    setCategories(data.categories);
    setPaymentModes(data.paymentModes);
    setBankAccounts(data.bankAccounts);
    setSettings(data.settings);
    setFilters(initialFilters);
  };

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  const value: ExpenseContextType = {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    paymentModes,
    addPaymentMode,
    deletePaymentMode,
    bankAccounts,
    addBankAccount,
    deleteBankAccount,
    settings,
    updateSettings,
    filters,
    updateFilters,
    resetFilters,
    clearAll,
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

export const useExpense = () => {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return context;
};
