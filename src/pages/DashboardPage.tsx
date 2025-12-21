import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAccountStore } from '../store/accountStore';
import { mockDashboardMetrics } from '../data/mockData';
import { formatCurrency, formatDate } from '../utils/formatters';
import clsx from 'clsx';

export default function DashboardPage() {
  const { accounts, fetchAccounts, isLoading } = useAccountStore();

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const metrics = mockDashboardMetrics;

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your financial overview.</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card" data-testid="total-balance-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Balance</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.totalBalance)}
              </p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <Wallet className="w-6 h-6 text-primary-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1">
            {metrics.netChangePercent >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-success-500" />
                <span className="text-sm font-medium text-success-600">
                  +{metrics.netChangePercent.toFixed(2)}%
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-danger-500" />
                <span className="text-sm font-medium text-danger-600">
                  {metrics.netChangePercent.toFixed(2)}%
                </span>
              </>
            )}
            <span className="text-sm text-gray-500">vs last month</span>
          </div>
        </div>

        <div className="card" data-testid="income-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Monthly Income</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.totalIncome)}
              </p>
            </div>
            <div className="p-3 bg-success-50 rounded-lg">
              <ArrowUpRight className="w-6 h-6 text-success-500" />
            </div>
          </div>
        </div>

        <div className="card" data-testid="expenses-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Monthly Expenses</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.totalExpenses)}
              </p>
            </div>
            <div className="p-3 bg-danger-50 rounded-lg">
              <ArrowDownRight className="w-6 h-6 text-danger-500" />
            </div>
          </div>
        </div>

        <div className="card" data-testid="net-change-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Net Change</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.netChange)}
              </p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Balance History Chart */}
        <div className="lg:col-span-2 card" data-testid="balance-chart">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Balance History</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.balanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(value, 'MMM d')}
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <YAxis
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), 'Balance']}
                  labelFormatter={(label) => formatDate(label, 'MMM d, yyyy')}
                />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending by Category */}
        <div className="card" data-testid="spending-chart">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Spending by Category</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.spendingByCategory}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {metrics.spendingByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {metrics.spendingByCategory.slice(0, 4).map((item) => (
              <div key={item.category} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-600 capitalize">{item.category}</span>
                </div>
                <span className="font-medium text-gray-900">{item.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Accounts and Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accounts */}
        <div className="card" data-testid="accounts-summary">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Accounts</h2>
            <Link
              to="/accounts"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {accounts.slice(0, 4).map((account) => (
              <Link
                key={account.id}
                to={`/accounts/${account.id}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                data-testid={`account-${account.id}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={clsx(
                      'p-2 rounded-lg',
                      account.type === 'checking' && 'bg-primary-100',
                      account.type === 'savings' && 'bg-success-50',
                      account.type === 'investment' && 'bg-warning-50',
                      account.type === 'credit' && 'bg-danger-50'
                    )}
                  >
                    <Wallet
                      className={clsx(
                        'w-4 h-4',
                        account.type === 'checking' && 'text-primary-600',
                        account.type === 'savings' && 'text-success-500',
                        account.type === 'investment' && 'text-warning-500',
                        account.type === 'credit' && 'text-danger-500'
                      )}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{account.name}</p>
                    <p className="text-sm text-gray-500 capitalize">{account.type}</p>
                  </div>
                </div>
                <p
                  className={clsx(
                    'font-semibold',
                    account.balance >= 0 ? 'text-gray-900' : 'text-danger-500'
                  )}
                >
                  {formatCurrency(account.balance)}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card" data-testid="recent-transactions">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
            <Link
              to="/transactions"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {metrics.recentTransactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                data-testid={`transaction-${txn.id}`}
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
                      {formatDate(txn.createdAt, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <p
                  className={clsx(
                    'font-semibold',
                    txn.type === 'credit' ? 'text-success-600' : 'text-gray-900'
                  )}
                >
                  {txn.type === 'credit' ? '+' : '-'}
                  {formatCurrency(txn.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
