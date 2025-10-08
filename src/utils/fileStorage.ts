import { Transaction, AppSettings } from '../types';

const API_URL = 'http://localhost:3001/api';

interface StorageData {
  transactions: Transaction[];
  categories: string[];
  paymentModes: string[];
  bankAccounts: string[];
  settings: AppSettings;
}

// Fetch all data from file
export const fetchAllData = async (): Promise<StorageData> => {
  try {
    const response = await fetch(`${API_URL}/data`);
    if (!response.ok) throw new Error('Failed to fetch data');
    return await response.json();
  } catch (error) {
    console.error('Error fetching data:', error);
    // Return default data if fetch fails
    return {
      transactions: [],
      categories: [
        'Food', 'Transport', 'Subscription', 'Learning', 'Room Expenses',
        'Wear', 'Selfcare', 'Miscellaneous', 'Groceries', 'Decoration', 'Equipment'
      ],
      paymentModes: ['UPI', 'Cash', 'Card', 'Amazon Pay', 'Bank Transfer', 'Direct Debit', 'UPI Lite'],
      bankAccounts: ['HDFC', 'SBI'],
      settings: {
        currency: '₹',
        dateFormat: 'DD/MM/YYYY',
        theme: 'light',
      },
    };
  }
};

// Save all data to file
export const saveAllData = async (data: StorageData): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to save data');
  } catch (error) {
    console.error('Error saving data:', error);
    throw error;
  }
};

// Transaction operations
export const getAllTransactionsFromFile = async (): Promise<Transaction[]> => {
  const data = await fetchAllData();
  return data.transactions;
};

export const saveTransactionToFile = async (transaction: Transaction, allTransactions: Transaction[]): Promise<void> => {
  const data = await fetchAllData();
  const existingIndex = allTransactions.findIndex(t => t.id === transaction.id);

  if (existingIndex >= 0) {
    allTransactions[existingIndex] = transaction;
  } else {
    allTransactions.push(transaction);
  }

  data.transactions = allTransactions;
  await saveAllData(data);
};

export const deleteTransactionFromFile = async (id: string, allTransactions: Transaction[]): Promise<void> => {
  const data = await fetchAllData();
  data.transactions = allTransactions.filter(t => t.id !== id);
  await saveAllData(data);
};

export const bulkSaveTransactionsToFile = async (transactions: Transaction[]): Promise<void> => {
  const data = await fetchAllData();
  data.transactions = transactions;
  await saveAllData(data);
};

// Categories
export const getCategoriesFromFile = async (): Promise<string[]> => {
  const data = await fetchAllData();
  return data.categories;
};

export const saveCategoriesToFile = async (categories: string[]): Promise<void> => {
  const data = await fetchAllData();
  data.categories = categories;
  await saveAllData(data);
};

// Payment Modes
export const getPaymentModesFromFile = async (): Promise<string[]> => {
  const data = await fetchAllData();
  return data.paymentModes;
};

export const savePaymentModesToFile = async (modes: string[]): Promise<void> => {
  const data = await fetchAllData();
  data.paymentModes = modes;
  await saveAllData(data);
};

// Bank Accounts
export const getBankAccountsFromFile = async (): Promise<string[]> => {
  const data = await fetchAllData();
  return data.bankAccounts;
};

export const saveBankAccountsToFile = async (accounts: string[]): Promise<void> => {
  const data = await fetchAllData();
  data.bankAccounts = accounts;
  await saveAllData(data);
};

// Settings
export const getSettingsFromFile = async (): Promise<AppSettings> => {
  const data = await fetchAllData();
  return data.settings;
};

export const saveSettingsToFile = async (settings: AppSettings): Promise<void> => {
  const data = await fetchAllData();
  data.settings = settings;
  await saveAllData(data);
};

// Clear all data
export const clearAllDataFromFile = async (): Promise<void> => {
  const data = await fetchAllData();
  data.transactions = [];
  await saveAllData(data);
};
