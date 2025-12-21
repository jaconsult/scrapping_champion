import { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { useAccountStore } from '../store/accountStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import clsx from 'clsx';

export default function AccountDetailPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const {
    selectedAccount,
    transactions,
    fetchAccountById,
    fetchTransactions,
    isLoading,
    error,
  } = useAccountStore();

  useEffect(() => {
    if (accountId) {
      fetchAccountById(accountId);
      fetchTransactions({ accountId, pageSize: 10 });
    }
  }, [accountId, fetchAccountById, fetchTransactions]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="card animate-pulse">
          <div className="h-40 bg-gray-100 rounded" />
        </div>
      </div>
    );
  }

  if (error || !selectedAccount) {
    return (
      <div className="card text-center py-12" data-testid="account-not-found">
        <p className="text-gray-500 mb-4">Account not found</p>
        <button onClick={() => navigate('/accounts')} className="btn-primary">
          Back to Accounts
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="account-detail-page">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/accounts')}
          className="p-2 rounded-lg hover:bg-gray-100"
          data-testid="back-button"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{selectedAccount.name}</h1>
          <p className="text-gray-600">Account details and transactions</p>
        </div>
      </div>

      {/* Account Info Card */}
      <div
        className="card bg-gradient-to-br from-primary-600 to-primary-800 text-white"
        data-testid="account-info-card"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-primary-200 text-sm font-medium">Current Balance</p>
            <p className="mt-1 text-4xl font-bold">
              {formatCurrency(selectedAccount.balance)}
            </p>
            <p className="mt-2 text-primary-200 text-sm">
              Available: {formatCurrency(selectedAccount.availableBalance)}
            </p>
          </div>
          <div className="p-3 bg-white/10 rounded-xl">
            <Wallet className="w-8 h-8" />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-primary-200 text-xs">Account Number</p>
            <p className="font-medium">{selectedAccount.accountNumber}</p>
          </div>
          {selectedAccount.routingNumber && (
            <div>
              <p className="text-primary-200 text-xs">Routing Number</p>
              <p className="font-medium">{selectedAccount.routingNumber}</p>
            </div>
          )}
          <div>
            <p className="text-primary-200 text-xs">Account Type</p>
            <p className="font-medium capitalize">{selectedAccount.type}</p>
          </div>
          <div>
            <p className="text-primary-200 text-xs">Status</p>
            <p className="font-medium capitalize">{selectedAccount.status}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {selectedAccount.interestRate && (
          <div className="card" data-testid="interest-rate-card">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-success-500" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Interest Rate</p>
                <p className="text-lg font-bold text-gray-900">
                  {selectedAccount.interestRate}% APY
                </p>
              </div>
            </div>
          </div>
        )}
        {selectedAccount.creditLimit && (
          <div className="card" data-testid="credit-limit-card">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-50 rounded-lg">
                <CreditCard className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Credit Limit</p>
                <p className="text-lg font-bold text-gray-900">
                  {formatCurrency(selectedAccount.creditLimit)}
                </p>
              </div>
            </div>
          </div>
        )}
        <div className="card" data-testid="account-opened-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Account Opened</p>
              <p className="text-lg font-bold text-gray-900">
                {formatDate(selectedAccount.createdAt, 'MMM d, yyyy')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Link to="/transfer" className="btn-primary" data-testid="transfer-button">
          Transfer Money
        </Link>
        <Link to="/transactions" className="btn-secondary" data-testid="view-transactions-button">
          View All Transactions
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="card" data-testid="account-transactions">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No transactions found</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                data-testid={`txn-${txn.id}`}
              >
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
                    <p className="text-sm text-gray-500">
                      {formatDate(txn.createdAt, 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={clsx(
                      'font-semibold',
                      txn.type === 'credit' ? 'text-success-600' : 'text-gray-900'
                    )}
                  >
                    {txn.type === 'credit' ? '+' : '-'}
                    {formatCurrency(txn.amount)}
                  </p>
                  <span
                    className={clsx(
                      'text-xs',
                      txn.status === 'completed' && 'text-success-600',
                      txn.status === 'pending' && 'text-warning-600',
                      txn.status === 'failed' && 'text-danger-600'
                    )}
                  >
                    {txn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
