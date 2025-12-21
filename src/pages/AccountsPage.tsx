import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Plus,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  Eye,
  PenSquare,
  XCircle,
} from 'lucide-react';
import { useAccountStore } from '../store/accountStore';
import { formatCurrency } from '../utils/formatters';
import clsx from 'clsx';
import type { AccountType, AccountStatus } from '../types';

export default function AccountsPage() {
  const { accounts, fetchAccounts, isLoading, closeAccount } = useAccountStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<AccountType | ''>('');
  const [filterStatus, setFilterStatus] = useState<AccountStatus | ''>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.accountNumber.includes(searchQuery);
    const matchesType = !filterType || account.type === filterType;
    const matchesStatus = !filterStatus || account.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalAvailable = accounts.reduce((sum, acc) => sum + acc.availableBalance, 0);

  const getAccountIcon = (type: AccountType) => {
    const colors = {
      checking: 'bg-primary-100 text-primary-600',
      savings: 'bg-success-50 text-success-500',
      investment: 'bg-warning-50 text-warning-500',
      credit: 'bg-danger-50 text-danger-500',
      loan: 'bg-purple-50 text-purple-500',
    };
    return colors[type] || 'bg-gray-100 text-gray-500';
  };

  const getStatusBadge = (status: AccountStatus) => {
    const styles = {
      active: 'badge-success',
      inactive: 'badge bg-gray-100 text-gray-600',
      frozen: 'badge-warning',
      closed: 'badge-danger',
    };
    return styles[status] || 'badge';
  };

  const handleCloseAccount = async (id: string) => {
    if (window.confirm('Are you sure you want to close this account?')) {
      await closeAccount(id);
      setActiveMenu(null);
    }
  };

  return (
    <div className="space-y-6" data-testid="accounts-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accounts</h1>
          <p className="text-gray-600">Manage your financial accounts</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
          data-testid="create-account-button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Account
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card" data-testid="total-balance-summary">
          <p className="text-sm font-medium text-gray-500">Total Balance</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatCurrency(totalBalance)}
          </p>
        </div>
        <div className="card" data-testid="available-balance-summary">
          <p className="text-sm font-medium text-gray-500">Available Balance</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatCurrency(totalAvailable)}
          </p>
        </div>
        <div className="card" data-testid="accounts-count-summary">
          <p className="text-sm font-medium text-gray-500">Total Accounts</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {accounts.filter((a) => a.status === 'active').length} active
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search accounts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
              data-testid="search-accounts"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as AccountType | '')}
            className="input w-auto"
            data-testid="filter-type"
          >
            <option value="">All Types</option>
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
            <option value="investment">Investment</option>
            <option value="credit">Credit</option>
            <option value="loan">Loan</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as AccountStatus | '')}
            className="input w-auto"
            data-testid="filter-status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="frozen">Frozen</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Accounts List */}
      <div className="space-y-4" data-testid="accounts-list">
        {isLoading ? (
          <div className="card animate-pulse">
            <div className="h-20 bg-gray-100 rounded" />
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="card text-center py-12">
            <Wallet className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No accounts found</p>
          </div>
        ) : (
          filteredAccounts.map((account) => (
            <div
              key={account.id}
              className="card hover:shadow-md transition-shadow"
              data-testid={`account-card-${account.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={clsx('p-3 rounded-xl', getAccountIcon(account.type))}>
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{account.name}</h3>
                      <span className={getStatusBadge(account.status)}>
                        {account.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {account.accountNumber} • {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p
                      className={clsx(
                        'text-xl font-bold',
                        account.balance >= 0 ? 'text-gray-900' : 'text-danger-500'
                      )}
                    >
                      {formatCurrency(account.balance)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Available: {formatCurrency(account.availableBalance)}
                    </p>
                  </div>

                  <div className="relative">
                    <button
                      onClick={() => setActiveMenu(activeMenu === account.id ? null : account.id)}
                      className="p-2 rounded-lg hover:bg-gray-100"
                      data-testid={`account-menu-${account.id}`}
                    >
                      <MoreVertical className="w-5 h-5 text-gray-400" />
                    </button>

                    {activeMenu === account.id && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setActiveMenu(null)}
                        />
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                          <Link
                            to={`/accounts/${account.id}`}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            data-testid={`view-account-${account.id}`}
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </Link>
                          <button
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            data-testid={`edit-account-${account.id}`}
                          >
                            <PenSquare className="w-4 h-4" />
                            Edit Account
                          </button>
                          {account.status === 'active' && (
                            <button
                              onClick={() => handleCloseAccount(account.id)}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-danger-600 hover:bg-gray-100"
                              data-testid={`close-account-${account.id}`}
                            >
                              <XCircle className="w-4 h-4" />
                              Close Account
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {account.interestRate && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm">
                    <TrendingUp className="w-4 h-4 text-success-500" />
                    <span className="text-gray-500">Interest Rate:</span>
                    <span className="font-medium text-gray-900">{account.interestRate}% APY</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
