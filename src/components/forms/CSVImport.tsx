import React, { useState } from 'react';
import Papa from 'papaparse';
import { Transaction } from '../../types';
import { useExpense } from '../../context/ExpenseContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { generateId } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface CSVImportProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CSVRow {
  [key: string]: string;
}

export const CSVImport: React.FC<CSVImportProps> = ({ isOpen, onClose }) => {
  const { importTransactions, addCategory, addPaymentMode, addBankAccount } = useExpense();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Transaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        setError('Please select a valid CSV file');
        return;
      }
      setFile(selectedFile);
      setError('');
      parseCSV(selectedFile);
    }
  };

  const parseCSV = (file: File) => {
    setIsProcessing(true);

    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => {
        // Remove markdown bold formatting (** symbols) and trim whitespace
        return header.replace(/\*\*/g, '').trim();
      },
      complete: (results) => {
        try {
          const transactions: Transaction[] = results.data.map((row) => {
            // Map Notion CSV columns to Transaction fields
            const description = row['Description'] || 'Untitled';

            // Remove currency symbols and parse amount
            const amountStr = (row['Amount'] || '0').toString().replace(/[₹,]/g, '').trim();
            const amount = parseFloat(amountStr) || 0;

            const category = row['Category'] || 'Miscellaneous';

            // Remove arrow symbols and parse status
            const statusStr = (row['Status'] || 'Debited').toString().replace(/[↑↓]/g, '').trim().toLowerCase();
            const status = statusStr.includes('credit') ? 'credited' : 'debited';

            const paymentMode = row['Mode'] || 'UPI';
            const bankAccount = row['Bank Account'] || 'HDFC';
            const tags = row['Tags'] || '';

            // Parse date - DD/MM/YYYY format
            const dateStr = row['Date'] || '';
            let parsedDate = new Date();
            if (dateStr) {
              if (dateStr.includes('/')) {
                // DD/MM/YYYY format (e.g., 08/10/2025 = 8 Oct 2025)
                const parts = dateStr.split('/');
                if (parts.length === 3) {
                  const day = parseInt(parts[0], 10);
                  const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed (0=Jan, 9=Oct)
                  const year = parseInt(parts[2], 10);
                  // Create date in local timezone
                  parsedDate = new Date(year, month, day, 12, 0, 0); // Use noon to avoid timezone issues
                }
              } else if (dateStr.includes('-')) {
                // YYYY-MM-DD format
                parsedDate = new Date(dateStr + 'T12:00:00');
              } else {
                parsedDate = new Date(dateStr);
              }
            }

            return {
              id: generateId(),
              description: description.trim(),
              amount: Math.abs(amount),
              category: category.trim(),
              tags: tags ? tags.split(',').map(t => t.trim()).filter(t => t !== '') : [],
              date: parsedDate.toISOString(),
              status,
              paymentMode: paymentMode.trim(),
              bankAccount: bankAccount.trim(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
          });

          // Extract unique categories, payment modes, and bank accounts
          const uniqueCategories = [...new Set(transactions.map(t => t.category))];
          const uniquePaymentModes = [...new Set(transactions.map(t => t.paymentMode))];
          const uniqueBankAccounts = [...new Set(transactions.map(t => t.bankAccount))];

          // Add them to the system
          uniqueCategories.forEach(addCategory);
          uniquePaymentModes.forEach(addPaymentMode);
          uniqueBankAccounts.forEach(addBankAccount);

          setPreview(transactions);
          setIsProcessing(false);
          toast.success(`Parsed ${transactions.length} transactions`);
        } catch (err) {
          setError('Failed to parse CSV file. Please check the format.');
          setIsProcessing(false);
          console.error(err);
        }
      },
      error: (err) => {
        setError(`Error parsing CSV: ${err.message}`);
        setIsProcessing(false);
      },
    });
  };

  const handleImport = () => {
    if (preview.length === 0) {
      toast.error('No transactions to import');
      return;
    }

    const confirmed = window.confirm(
      `This will import ${preview.length} transactions. This will replace any existing data. Continue?`
    );

    if (confirmed) {
      importTransactions(preview);
      toast.success(`Successfully imported ${preview.length} transactions!`);
      handleClose();
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview([]);
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Transactions from CSV" size="xl">
      <div className="space-y-6">
        {/* File upload */}
        <div>
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-10 h-10 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">CSV file only</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept=".csv"
              onChange={handleFileChange}
            />
          </label>

          {file && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <FileText className="w-4 h-4" />
              <span>{file.name}</span>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
          )}

          {error && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* CSV Format Info */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
            Expected CSV Format:
          </h4>
          <p className="text-xs text-blue-800 dark:text-blue-300 mb-2">
            Your CSV should have these columns (names are case-insensitive):
          </p>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <li>• <strong>Description</strong> - Transaction description</li>
            <li>• <strong>Amount</strong> - Transaction amount (number)</li>
            <li>• <strong>Balance</strong> - Account balance (optional, not imported)</li>
            <li>• <strong>Bank Account</strong> - HDFC, SBI, etc.</li>
            <li>• <strong>Category</strong> - Expense category</li>
            <li>• <strong>Date</strong> - Transaction date</li>
            <li>• <strong>Images</strong> - Receipt images (optional, not imported)</li>
            <li>• <strong>Info</strong> - Additional info (optional, not imported)</li>
            <li>• <strong>Mode</strong> - UPI, Cash, Card, etc.</li>
            <li>• <strong>Status</strong> - "Debited" or "Credited"</li>
            <li>• <strong>Tags</strong> - Comma-separated tags (optional)</li>
          </ul>
        </div>

        {/* Preview */}
        {preview.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
              Preview ({preview.length} transactions)
            </h4>
            <div className="max-h-64 overflow-y-auto border border-gray-300 dark:border-gray-600 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Date
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Description
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Amount
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Category
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {preview.slice(0, 10).map((transaction, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-xs text-gray-900 dark:text-gray-100">
                        {new Date(transaction.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2 text-xs text-gray-900 dark:text-gray-100">
                        {transaction.description}
                      </td>
                      <td className="px-4 py-2 text-xs text-gray-900 dark:text-gray-100">
                        ₹{transaction.amount}
                      </td>
                      <td className="px-4 py-2 text-xs text-gray-900 dark:text-gray-100">
                        {transaction.category}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            transaction.status === 'debited'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.length > 10 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-2">
                  ... and {preview.length - 10} more transactions
                </p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={handleImport}
            disabled={preview.length === 0 || isProcessing}
            fullWidth
          >
            {isProcessing ? 'Processing...' : `Import ${preview.length} Transactions`}
          </Button>
          <Button variant="secondary" onClick={handleClose} fullWidth>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};
