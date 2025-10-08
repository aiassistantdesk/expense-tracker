import { Transaction, DashboardStats, MonthlyData, CategoryData, PaymentModeData } from '../types';
import { startOfMonth, endOfMonth, format, eachMonthOfInterval, subMonths } from 'date-fns';

export const calculateDashboardStats = (transactions: Transaction[]): DashboardStats => {
  const debited = transactions.filter(t => t.status === 'debited');
  const credited = transactions.filter(t => t.status === 'credited');

  const totalSpent = debited.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = credited.reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalSpent;

  // Average daily spending
  const daysWithTransactions = new Set(
    debited.map(t => format(new Date(t.date), 'yyyy-MM-dd'))
  ).size;
  const averageDailySpending = daysWithTransactions > 0 ? totalSpent / daysWithTransactions : 0;

  // Highest spending day
  const dailySpending = debited.reduce((acc, t) => {
    const date = format(new Date(t.date), 'yyyy-MM-dd');
    acc[date] = (acc[date] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const highestDay = Object.entries(dailySpending).sort((a, b) => b[1] - a[1])[0];
  const highestSpendingDay = highestDay
    ? { date: highestDay[0], amount: highestDay[1] }
    : { date: '', amount: 0 };

  // Most used category
  const categoryCount = debited.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostUsedCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

  // Most used payment mode
  const paymentModeCount = transactions.reduce((acc, t) => {
    acc[t.paymentMode] = (acc[t.paymentMode] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostUsedPaymentMode = Object.entries(paymentModeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

  return {
    totalSpent,
    totalIncome,
    netBalance,
    transactionCount: transactions.length,
    averageDailySpending,
    highestSpendingDay,
    mostUsedCategory,
    mostUsedPaymentMode,
  };
};

export const getMonthlyData = (transactions: Transaction[], months: number = 12): MonthlyData[] => {
  const now = new Date();
  const startDate = subMonths(now, months - 1);
  const monthsArray = eachMonthOfInterval({ start: startOfMonth(startDate), end: endOfMonth(now) });

  return monthsArray.map(month => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);

    const monthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date >= monthStart && date <= monthEnd;
    });

    const debited = monthTransactions
      .filter(t => t.status === 'debited')
      .reduce((sum, t) => sum + t.amount, 0);

    const credited = monthTransactions
      .filter(t => t.status === 'credited')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      month: format(month, 'MMM yyyy'),
      debited,
      credited,
      net: credited - debited,
    };
  });
};

export const getCategoryData = (transactions: Transaction[]): CategoryData[] => {
  const debited = transactions.filter(t => t.status === 'debited');

  const categoryMap = debited.reduce((acc, t) => {
    if (!acc[t.category]) {
      acc[t.category] = { value: 0, count: 0 };
    }
    acc[t.category].value += t.amount;
    acc[t.category].count += 1;
    return acc;
  }, {} as Record<string, { value: number; count: number }>);

  return Object.entries(categoryMap)
    .map(([name, data]) => ({
      name,
      value: data.value,
      count: data.count,
    }))
    .sort((a, b) => b.value - a.value);
};

export const getPaymentModeData = (transactions: Transaction[]): PaymentModeData[] => {
  const paymentMap = transactions.reduce((acc, t) => {
    if (!acc[t.paymentMode]) {
      acc[t.paymentMode] = { amount: 0, count: 0 };
    }
    acc[t.paymentMode].amount += t.amount;
    acc[t.paymentMode].count += 1;
    return acc;
  }, {} as Record<string, { amount: number; count: number }>);

  return Object.entries(paymentMap)
    .map(([name, data]) => ({
      name,
      amount: data.amount,
      count: data.count,
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const getCalendarData = (transactions: Transaction[], year: number, month: number): Record<string, { amount: number; count: number }> => {
  const debited = transactions.filter(t => t.status === 'debited');

  return debited.reduce((acc, t) => {
    const date = new Date(t.date);
    if (date.getFullYear() === year && date.getMonth() === month) {
      const dateStr = format(date, 'yyyy-MM-dd');
      if (!acc[dateStr]) {
        acc[dateStr] = { amount: 0, count: 0 };
      }
      acc[dateStr].amount += t.amount;
      acc[dateStr].count += 1;
    }
    return acc;
  }, {} as Record<string, { amount: number; count: number }>);
};
