import { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useAccountStore } from '../store/accountStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import clsx from 'clsx';
import type { TransactionType, TransactionCategory, TransactionStatus, FilterParams } from '../types';

const categories: TransactionCategory[] = [
  'income',
  'salary',
  'transfer',
  'payment',
  'shopping',
  'groceries',
  'dining',
  'entertainment',
  'utilities',
  'healthcare',
  'transportation',
  'travel',
  'education',
  'investment',
  'fees',
  'refund',
  'other',
];

export default function TransactionsPage() {
  const { transactions, accounts, pagination, fetchTransactions, fetchAccounts, isLoading } =
    useAccountStore();

  const [filters, setFilters] = useState<FilterParams>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    fetchTransactions(filters);
  }, [fetchTransactions, filters]);

  const handleFilterChange = (key: keyof FilterParams, value: string | number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
      page: key === 'page' ? (value as number) : 1,
    }));
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      pageSize: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  };

  const getCategoryColor = (category: TransactionCategory) => {
    const colors: Record<TransactionCategory, string> = {
      income: 'bg-success-50 text-success-600',
      salary: 'bg-success-50 text-success-600',
      transfer: 'bg-primary-50 text-primary-600',
      payment: 'bg-gray-100 text-gray-600',
      shopping: 'bg-purple-50 text-purple-600',
      groceries: 'bg-green-50 text-green-600',
      dining: 'bg-orange-50 text-orange-600',
      entertainment: 'bg-pink-50 text-pink-600',
      utilities: 'bg-blue-50 text-blue-600',
      healthcare: 'bg-red-50 text-red-600',
      transportation: 'bg-yellow-50 text-yellow-600',
      travel: 'bg-cyan-50 text-cyan-600',
      education: 'bg-indigo-50 text-indigo-600',
      investment: 'bg-emerald-50 text-emerald-600',
      fees: 'bg-gray-100 text-gray-600',
      refund: 'bg-teal-50 text-teal-600',
      other: 'bg-gray-100 text-gray-600',
    };
    return colors[category] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="space-y-6" data-testid="transactions-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-600">View and manage your transaction history</p>
        </div>
        <button className="btn-secondary" data-testid="export-transactions">
          <Download className="w-4 h-4 mr-2" />
          Export
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="input pl-10"
              data-testid="search-transactions"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={clsx('btn-secondary', showFilters && 'bg-gray-200')}
            data-testid="toggle-filters"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div
            className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            data-testid="filter-panel"
          >
            <select
              value={filters.accountId || ''}
              onChange={(e) => handleFilterChange('accountId', e.target.value)}
              className="input"
              data-testid="filter-account"
            >
              <option value="">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>

            <select
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="input"
              data-testid="filter-type"
            >
              <option value="">All Types</option>
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
            </select>

            <select
              value={filters.category || ''}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="input"
              data-testid="filter-category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>

            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="input"
              data-testid="filter-status"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button onClick={clearFilters} className="btn-secondary" data-testid="clear-filters">
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Transactions List */}
      <div className="card overflow-hidden" data-testid="transactions-list">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No transactions found</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transaction
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transactions.map((txn) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      data-testid={`transaction-row-${txn.id}`}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={clsx(
                              'p-2 rounded-lg',
                              txn.type === 'credit' ? 'bg-success-50' : 'bg-gray-100'
                            )}
                          >
                            {txn.type === 'credit' ? (
                              <ArrowUpRight className="w-4 h-4 text-success-500" />
                            ) : (
                              <ArrowDownRight className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {txn.merchant || txn.description}
                            </p>
                            <p className="text-sm text-gray-500">{txn.reference}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={clsx(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
                            getCategoryColor(txn.category)
                          )}
                        >
                          {txn.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatDate(txn.createdAt, 'MMM d, yyyy')}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={clsx(
                            'badge capitalize',
                            txn.status === 'completed' && 'badge-success',
                            txn.status === 'pending' && 'badge-warning',
                            txn.status === 'failed' && 'badge-danger',
                            txn.status === 'cancelled' && 'bg-gray-100 text-gray-600'
                          )}
                        >
                          {txn.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p
                          className={clsx(
                            'font-semibold',
                            txn.type === 'credit' ? 'text-success-600' : 'text-gray-900'
                          )}
                        >
                          {txn.type === 'credit' ? '+' : '-'}
                          {formatCurrency(txn.amount)}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Showing {(pagination.page - 1) * pagination.pageSize + 1} to{' '}
                {Math.min(pagination.page * pagination.pageSize, pagination.total)} of{' '}
                {pagination.total} transactions
              </p>
              <div className="flex gap-2" data-testid="pagination">
                <button
                  onClick={() => handleFilterChange('page', Math.max(1, pagination.page - 1))}
                  disabled={pagination.page === 1}
                  className="btn-secondary p-2 disabled:opacity-50"
                  data-testid="prev-page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handleFilterChange('page', pageNum)}
                      className={clsx(
                        'btn-secondary px-3 py-1',
                        pagination.page === pageNum && 'bg-primary-50 text-primary-600'
                      )}
                      data-testid={`page-${pageNum}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() =>
                    handleFilterChange('page', Math.min(pagination.totalPages, pagination.page + 1))
                  }
                  disabled={pagination.page === pagination.totalPages}
                  className="btn-secondary p-2 disabled:opacity-50"
                  data-testid="next-page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
