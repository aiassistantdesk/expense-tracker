import React, { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { exportToCSV } from '../utils/helpers';
import toast from 'react-hot-toast';
import { Trash2, Plus, Download, AlertTriangle } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const {
    transactions,
    categories,
    addCategory,
    deleteCategory,
    paymentModes,
    addPaymentMode,
    deletePaymentMode,
    bankAccounts,
    addBankAccount,
    deleteBankAccount,
    settings,
    updateSettings,
    clearAll,
  } = useExpense();

  const [newCategory, setNewCategory] = useState('');
  const [newPaymentMode, setNewPaymentMode] = useState('');
  const [newBankAccount, setNewBankAccount] = useState('');

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      addCategory(newCategory.trim());
      setNewCategory('');
      toast.success('Category added');
    }
  };

  const handleDeleteCategory = (cat: string) => {
    const count = transactions.filter(t => t.category === cat).length;
    if (count > 0) {
      if (window.confirm(`${count} transactions use this category. Delete anyway?`)) {
        deleteCategory(cat);
        toast.success('Category deleted');
      }
    } else {
      deleteCategory(cat);
      toast.success('Category deleted');
    }
  };

  const handleAddPaymentMode = () => {
    if (newPaymentMode.trim()) {
      addPaymentMode(newPaymentMode.trim());
      setNewPaymentMode('');
      toast.success('Payment mode added');
    }
  };

  const handleDeletePaymentMode = (mode: string) => {
    const count = transactions.filter(t => t.paymentMode === mode).length;
    if (count > 0) {
      if (window.confirm(`${count} transactions use this payment mode. Delete anyway?`)) {
        deletePaymentMode(mode);
        toast.success('Payment mode deleted');
      }
    } else {
      deletePaymentMode(mode);
      toast.success('Payment mode deleted');
    }
  };

  const handleAddBankAccount = () => {
    if (newBankAccount.trim()) {
      addBankAccount(newBankAccount.trim());
      setNewBankAccount('');
      toast.success('Bank account added');
    }
  };

  const handleDeleteBankAccount = (account: string) => {
    const count = transactions.filter(t => t.bankAccount === account).length;
    if (count > 0) {
      if (window.confirm(`${count} transactions use this bank account. Delete anyway?`)) {
        deleteBankAccount(account);
        toast.success('Bank account deleted');
      }
    } else {
      deleteBankAccount(account);
      toast.success('Bank account deleted');
    }
  };

  const handleExport = () => {
    exportToCSV(transactions);
    toast.success('Transactions exported');
  };

  const handleClearAll = () => {
    if (window.confirm('This will delete ALL data including transactions. This cannot be undone. Continue?')) {
      clearAll();
      toast.success('All data cleared');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>

      {/* App Settings */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          App Settings
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={settings.theme === 'light'}
                  onChange={() => updateSettings({ theme: 'light' })}
                  className="mr-2"
                />
                <span className="text-gray-900 dark:text-gray-100">Light</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={settings.theme === 'dark'}
                  onChange={() => updateSettings({ theme: 'dark' })}
                  className="mr-2"
                />
                <span className="text-gray-900 dark:text-gray-100">Dark</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Currency Symbol
            </label>
            <Input
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value })}
              placeholder="₹"
              className="max-w-xs"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date Format
            </label>
            <select
              value={settings.dateFormat}
              onChange={(e) => updateSettings({ dateFormat: e.target.value })}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 max-w-xs"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Categories */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Categories
        </h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <Button onClick={handleAddCategory}>
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <div
                key={cat}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                <span className="text-gray-900 dark:text-gray-100">{cat}</span>
                <button
                  onClick={() => handleDeleteCategory(cat)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Payment Modes */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Payment Modes
        </h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newPaymentMode}
              onChange={(e) => setNewPaymentMode(e.target.value)}
              placeholder="New payment mode"
              onKeyPress={(e) => e.key === 'Enter' && handleAddPaymentMode()}
            />
            <Button onClick={handleAddPaymentMode}>
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {paymentModes.map(mode => (
              <div
                key={mode}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                <span className="text-gray-900 dark:text-gray-100">{mode}</span>
                <button
                  onClick={() => handleDeletePaymentMode(mode)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Bank Accounts */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Bank Accounts
        </h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newBankAccount}
              onChange={(e) => setNewBankAccount(e.target.value)}
              placeholder="New bank account"
              onKeyPress={(e) => e.key === 'Enter' && handleAddBankAccount()}
            />
            <Button onClick={handleAddBankAccount}>
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {bankAccounts.map(account => (
              <div
                key={account}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                <span className="text-gray-900 dark:text-gray-100">{account}</span>
                <button
                  onClick={() => handleDeleteBankAccount(account)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Data Management */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Data Management
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Export Data</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download all transactions as CSV
              </p>
            </div>
            <Button onClick={handleExport} variant="secondary">
              <Download size={16} className="mr-2" />
              Export CSV
            </Button>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-red-600 dark:text-red-400">Clear All Data</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Permanently delete all transactions and settings
                </p>
              </div>
              <Button onClick={handleClearAll} variant="danger">
                <AlertTriangle size={16} className="mr-2" />
                Clear All
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* App Info */}
      <Card>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          About
        </h2>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <p><strong>Total Transactions:</strong> {transactions.length}</p>
          <p><strong>Version:</strong> 1.0.0</p>
          <p><strong>Storage:</strong> Browser LocalStorage</p>
        </div>
      </Card>
    </div>
  );
};
