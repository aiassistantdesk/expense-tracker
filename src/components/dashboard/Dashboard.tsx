import React, { useMemo } from 'react';
import { useExpense } from '../../context/ExpenseContext';
import { StatCard } from '../ui/Card';
import { TransactionList } from '../transactions/TransactionList';
import { MonthlyTrendChart } from '../charts/MonthlyTrendChart';
import { CategoryPieChart } from '../charts/CategoryPieChart';
import { PaymentModeChart } from '../charts/PaymentModeChart';
import { formatCurrency, filterTransactions } from '../../utils/helpers';
import { calculateDashboardStats, getMonthlyData, getCategoryData, getPaymentModeData } from '../../utils/analytics';
import { Wallet, TrendingUp, TrendingDown, Receipt } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { transactions, filters, settings } = useExpense();

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  );

  const stats = useMemo(
    () => calculateDashboardStats(filteredTransactions),
    [filteredTransactions]
  );

  const monthlyData = useMemo(
    () => getMonthlyData(filteredTransactions, 6),
    [filteredTransactions]
  );

  const categoryData = useMemo(
    () => getCategoryData(filteredTransactions),
    [filteredTransactions]
  );

  const paymentModeData = useMemo(
    () => getPaymentModeData(filteredTransactions),
    [filteredTransactions]
  );

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Spent"
          value={formatCurrency(stats.totalSpent, settings.currency)}
          icon={<TrendingDown size={32} />}
          className="border-l-4 border-red-500"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(stats.totalIncome, settings.currency)}
          icon={<TrendingUp size={32} />}
          className="border-l-4 border-green-500"
        />
        <StatCard
          title="Net Balance"
          value={formatCurrency(stats.netBalance, settings.currency)}
          icon={<Wallet size={32} />}
          className="border-l-4 border-blue-500"
        />
        <StatCard
          title="Transactions"
          value={stats.transactionCount}
          icon={<Receipt size={32} />}
          className="border-l-4 border-purple-500"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Avg Daily Spending
          </h3>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(stats.averageDailySpending, settings.currency)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Top Category
          </h3>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {stats.mostUsedCategory || 'N/A'}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            Top Payment Mode
          </h3>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {stats.mostUsedPaymentMode || 'N/A'}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Trend (Last 6 Months)
          </h2>
          <MonthlyTrendChart data={monthlyData} />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Spending by Category
          </h2>
          <CategoryPieChart data={categoryData} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Payment Mode Distribution
        </h2>
        <PaymentModeChart data={paymentModeData} />
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Recent Transactions
          </h2>
        </div>
        <TransactionList limit={10} showFilters={false} />
      </div>
    </div>
  );
};
