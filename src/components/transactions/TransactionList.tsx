import React, { useState, useMemo } from 'react';
import { Transaction } from '../../types';
import { useExpense } from '../../context/ExpenseContext';
import { formatCurrency, formatDate, filterTransactions, sortTransactions } from '../../utils/helpers';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ExpenseForm } from '../forms/ExpenseForm';
import { Edit2, Trash2, ArrowUpCircle, ArrowDownCircle, Tag } from 'lucide-react';
import toast from 'react-hot-toast';

interface TransactionListProps {
  limit?: number;
  showFilters?: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({ limit, showFilters = true }) => {
  const { transactions, deleteTransaction, settings, filters } = useExpense();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredTransactions = useMemo(() => {
    let filtered = filterTransactions(transactions, filters);
    filtered = sortTransactions(filtered, sortBy, sortOrder);
    return limit ? filtered.slice(0, limit) : filtered;
  }, [transactions, filters, sortBy, sortOrder, limit]);

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string, description: string) => {
    if (window.confirm(`Are you sure you want to delete "${description}"?`)) {
      deleteTransaction(id);
      toast.success('Transaction deleted');
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingTransaction(undefined);
  };

  if (transactions.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400 text-lg">No transactions yet</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
          Add your first expense to get started
        </p>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Sort controls */}
        {showFilters && (
          <div className="flex gap-2 items-center flex-wrap">
            <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as 'date' | 'amount' | 'category')}
              className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="category">Category</option>
            </select>
            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
            <span className="text-sm text-gray-600 dark:text-gray-400 ml-auto">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}

        {/* Transaction list */}
        <div className="space-y-3">
          {filteredTransactions.map(transaction => (
            <Card key={transaction.id} className="hover:shadow-xl transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`p-2 rounded-full ${
                        transaction.status === 'debited'
                          ? 'bg-red-100 dark:bg-red-900/30'
                          : 'bg-green-100 dark:bg-green-900/30'
                      }`}
                    >
                      {transaction.status === 'debited' ? (
                        <ArrowDownCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      ) : (
                        <ArrowUpCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {transaction.description}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                        <span>{formatDate(transaction.date, settings.dateFormat)}</span>
                        <span>•</span>
                        <span className="font-medium">{transaction.category}</span>
                        <span>•</span>
                        <span>{transaction.paymentMode}</span>
                        <span>•</span>
                        <span>{transaction.bankAccount}</span>
                      </div>
                    </div>
                  </div>

                  {transaction.tags.length > 0 && (
                    <div className="flex items-center gap-2 mt-2">
                      <Tag className="w-4 h-4 text-gray-400" />
                      <div className="flex gap-2 flex-wrap">
                        {transaction.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3 ml-4">
                  <span
                    className={`text-2xl font-bold ${
                      transaction.status === 'debited'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }`}
                  >
                    {transaction.status === 'debited' ? '-' : '+'}
                    {formatCurrency(transaction.amount, settings.currency)}
                  </span>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(transaction)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(transaction.id, transaction.description)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </div>

              {transaction.image && (
                <div className="mt-4">
                  <img
                    src={transaction.image}
                    alt="Receipt"
                    className="w-full max-w-md h-48 object-cover rounded-lg"
                  />
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {isFormOpen && (
        <ExpenseForm
          isOpen={isFormOpen}
          onClose={handleFormClose}
          editTransaction={editingTransaction}
        />
      )}
    </>
  );
};
