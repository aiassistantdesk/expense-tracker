import React, { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { TransactionList } from '../components/transactions/TransactionList';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { getDateRangeForPreset } from '../utils/helpers';
import { DatePreset } from '../types';
import { Search, X, ChevronDown, ChevronUp } from 'lucide-react';

export const TransactionsPage: React.FC = () => {
  const { filters, updateFilters, resetFilters, categories, paymentModes, bankAccounts } = useExpense();
  const [showFilters, setShowFilters] = useState(false);

  const handleDatePreset = (preset: DatePreset) => {
    const range = getDateRangeForPreset(preset);
    updateFilters({ dateFrom: range.from, dateTo: range.to });
  };

  const activeFiltersCount =
    filters.categories.length +
    filters.paymentModes.length +
    filters.bankAccounts.length +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.searchQuery ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All Transactions</h1>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          <span className="ml-2">Filters</span>
          {activeFiltersCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-primary-600 text-white text-xs rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search by description, category, or tags..."
          value={filters.searchQuery}
          onChange={(e) => updateFilters({ searchQuery: e.target.value })}
          className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        {filters.searchQuery && (
          <button
            onClick={() => updateFilters({ searchQuery: '' })}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 space-y-6">
          {/* Date Presets */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Quick Date Filters
            </label>
            <div className="flex flex-wrap gap-2">
              {(['today', 'week', 'month', 'lastMonth', 'year', 'all'] as DatePreset[]).map(preset => (
                <Button
                  key={preset}
                  size="sm"
                  variant="secondary"
                  onClick={() => handleDatePreset(preset)}
                >
                  {preset === 'today' && 'Today'}
                  {preset === 'week' && 'This Week'}
                  {preset === 'month' && 'This Month'}
                  {preset === 'lastMonth' && 'Last Month'}
                  {preset === 'year' && 'This Year'}
                  {preset === 'all' && 'All Time'}
                </Button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="date"
              label="From Date"
              value={filters.dateFrom.split('T')[0]}
              onChange={(e) => updateFilters({ dateFrom: new Date(e.target.value).toISOString() })}
            />
            <Input
              type="date"
              label="To Date"
              value={filters.dateTo.split('T')[0]}
              onChange={(e) => updateFilters({ dateTo: new Date(e.target.value).toISOString() })}
            />
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    const updated = filters.categories.includes(cat)
                      ? filters.categories.filter(c => c !== cat)
                      : [...filters.categories, cat];
                    updateFilters({ categories: updated });
                  }}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    filters.categories.includes(cat)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Modes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Modes
            </label>
            <div className="flex flex-wrap gap-2">
              {paymentModes.map(mode => (
                <button
                  key={mode}
                  onClick={() => {
                    const updated = filters.paymentModes.includes(mode)
                      ? filters.paymentModes.filter(m => m !== mode)
                      : [...filters.paymentModes, mode];
                    updateFilters({ paymentModes: updated });
                  }}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    filters.paymentModes.includes(mode)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Bank Accounts */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Bank Accounts
            </label>
            <div className="flex flex-wrap gap-2">
              {bankAccounts.map(account => (
                <button
                  key={account}
                  onClick={() => {
                    const updated = filters.bankAccounts.includes(account)
                      ? filters.bankAccounts.filter(a => a !== account)
                      : [...filters.bankAccounts, account];
                    updateFilters({ bankAccounts: updated });
                  }}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    filters.bankAccounts.includes(account)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {account}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Transaction Type
            </label>
            <div className="flex gap-4">
              {(['all', 'debited', 'credited'] as const).map(status => (
                <label key={status} className="flex items-center">
                  <input
                    type="radio"
                    checked={filters.status === status}
                    onChange={() => updateFilters({ status })}
                    className="mr-2"
                  />
                  <span className="text-gray-900 dark:text-gray-100">
                    {status === 'all' ? 'All' : status === 'debited' ? 'Expenses' : 'Income'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Reset Button */}
          <div className="flex justify-end">
            <Button variant="secondary" onClick={resetFilters}>
              <X size={16} className="mr-1" />
              Reset All Filters
            </Button>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <TransactionList />
    </div>
  );
};
