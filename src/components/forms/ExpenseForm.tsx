import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Transaction } from '../../types';
import { useExpense } from '../../context/ExpenseContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { fileToBase64 } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Upload, X } from 'lucide-react';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  editTransaction?: Transaction;
}

interface FormData {
  description: string;
  amount: number;
  category: string;
  tags: string;
  date: string;
  status: 'debited' | 'credited';
  paymentMode: string;
  bankAccount: string;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ isOpen, onClose, editTransaction }) => {
  const { addTransaction, updateTransaction, categories, paymentModes, bankAccounts } = useExpense();
  const [image, setImage] = useState<string | undefined>(editTransaction?.image);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: editTransaction
      ? {
          description: editTransaction.description,
          amount: editTransaction.amount,
          category: editTransaction.category,
          tags: editTransaction.tags.join(', '),
          date: editTransaction.date.split('T')[0],
          status: editTransaction.status,
          paymentMode: editTransaction.paymentMode,
          bankAccount: editTransaction.bankAccount,
        }
      : {
          status: 'debited',
          date: new Date().toISOString().split('T')[0],
        },
  });

  useEffect(() => {
    if (editTransaction) {
      reset({
        description: editTransaction.description,
        amount: editTransaction.amount,
        category: editTransaction.category,
        tags: editTransaction.tags.join(', '),
        date: editTransaction.date.split('T')[0],
        status: editTransaction.status,
        paymentMode: editTransaction.paymentMode,
        bankAccount: editTransaction.bankAccount,
      });
      setImage(editTransaction.image);
    } else {
      reset({
        status: 'debited',
        date: new Date().toISOString().split('T')[0],
      });
      setImage(undefined);
    }
  }, [editTransaction, reset]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      const base64 = await fileToBase64(file);
      setImage(base64);
    }
  };

  const removeImage = () => {
    setImage(undefined);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const transactionData = {
        description: data.description,
        amount: Number(data.amount),
        category: data.category,
        tags: data.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag !== ''),
        date: new Date(data.date).toISOString(),
        status: data.status,
        paymentMode: data.paymentMode,
        bankAccount: data.bankAccount,
        image,
      };

      if (editTransaction) {
        updateTransaction(editTransaction.id, transactionData);
        toast.success('Transaction updated successfully!');
      } else {
        addTransaction(transactionData);
        toast.success('Transaction added successfully!');
      }

      reset();
      setImage(undefined);
      onClose();
    } catch (error) {
      toast.error('Failed to save transaction');
      console.error(error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editTransaction ? 'Edit Transaction' : 'Add New Expense'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Description */}
        <Input
          label="Description"
          placeholder="e.g., Swiggy Paneer Roll"
          {...register('description', { required: 'Description is required' })}
          error={errors.description?.message}
          required
        />

        {/* Amount */}
        <Input
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          {...register('amount', {
            required: 'Amount is required',
            min: { value: 0.01, message: 'Amount must be greater than 0' },
          })}
          error={errors.amount?.message}
          required
        />

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            {...register('category', { required: 'Category is required' })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="">Select category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.category.message}</p>
          )}
        </div>

        {/* Tags */}
        <Input
          label="Tags"
          placeholder="e.g., Online Food, Lunch (comma-separated)"
          {...register('tags')}
          helperText="Separate multiple tags with commas"
        />

        {/* Date */}
        <Input
          label="Date"
          type="date"
          {...register('date', { required: 'Date is required' })}
          error={errors.date?.message}
          required
        />

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Status <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="debited"
                {...register('status')}
                className="mr-2"
              />
              <span className="text-gray-900 dark:text-gray-100">Debited (Expense)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="credited"
                {...register('status')}
                className="mr-2"
              />
              <span className="text-gray-900 dark:text-gray-100">Credited (Income)</span>
            </label>
          </div>
        </div>

        {/* Payment Mode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Payment Mode <span className="text-red-500">*</span>
          </label>
          <select
            {...register('paymentMode', { required: 'Payment mode is required' })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="">Select payment mode</option>
            {paymentModes.map(mode => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
          {errors.paymentMode && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.paymentMode.message}</p>
          )}
        </div>

        {/* Bank Account */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Bank Account <span className="text-red-500">*</span>
          </label>
          <select
            {...register('bankAccount', { required: 'Bank account is required' })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="">Select bank account</option>
            {bankAccounts.map(account => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
          {errors.bankAccount && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.bankAccount.message}</p>
          )}
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Attach Receipt (Optional)
          </label>
          {image ? (
            <div className="relative">
              <img src={image} alt="Receipt" className="w-full h-48 object-cover rounded-lg" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-gray-500" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Click to upload image (max 5MB)
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={isSubmitting} fullWidth>
            {isSubmitting ? 'Saving...' : editTransaction ? 'Update' : 'Add Expense'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} fullWidth>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};
