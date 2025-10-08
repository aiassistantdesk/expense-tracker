import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExpenseForm } from './forms/ExpenseForm';
import { CSVImport } from './forms/CSVImport';
import { Button } from './ui/Button';
import { useExpense } from '../context/ExpenseContext';
import {
  LayoutDashboard,
  Receipt,
  Settings,
  Plus,
  Upload,
  Sun,
  Moon,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { settings, updateSettings } = useExpense();
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                Expense Tracker
              </h1>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-4">
              {navigation.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" onClick={toggleTheme}>
                {settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setIsImportOpen(true)}>
                <Upload size={16} className="mr-1" />
                Import
              </Button>
              <Button size="sm" onClick={() => setIsExpenseFormOpen(true)}>
                <Plus size={16} className="mr-1" />
                Add Expense
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700">
          <nav className="flex justify-around py-2">
            {navigation.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg ${
                    isActive
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Floating Action Button (Mobile) */}
      <button
        onClick={() => setIsExpenseFormOpen(true)}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 z-50"
      >
        <Plus size={24} />
      </button>

      {/* Modals */}
      <ExpenseForm
        isOpen={isExpenseFormOpen}
        onClose={() => setIsExpenseFormOpen(false)}
      />
      <CSVImport isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} />
    </div>
  );
};
