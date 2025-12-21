import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  PieChart as PieChartIcon,
  BarChart3,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { usePortfolioStore } from '../store/portfolioStore';
import { formatCurrency, formatPercent } from '../utils/formatters';
import clsx from 'clsx';

export default function PortfolioPage() {
  const { portfolio, fetchPortfolio, refreshPrices, isLoading } = usePortfolioStore();
  const [viewMode, setViewMode] = useState<'list' | 'chart'>('list');

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const handleRefresh = async () => {
    await refreshPrices();
  };

  if (!portfolio) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="card animate-pulse">
          <div className="h-64 bg-gray-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="portfolio-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-600">Track your investments and holdings</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="btn-secondary"
          data-testid="refresh-prices"
        >
          <RefreshCw className={clsx('w-4 h-4 mr-2', isLoading && 'animate-spin')} />
          Refresh Prices
        </button>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card" data-testid="total-value-card">
          <p className="text-sm font-medium text-gray-500">Total Value</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatCurrency(portfolio.totalValue)}
          </p>
        </div>
        <div className="card" data-testid="total-return-card">
          <p className="text-sm font-medium text-gray-500">Total Return</p>
          <p
            className={clsx(
              'mt-1 text-2xl font-bold',
              portfolio.totalReturn >= 0 ? 'text-success-600' : 'text-danger-600'
            )}
          >
            {portfolio.totalReturn >= 0 ? '+' : ''}
            {formatCurrency(portfolio.totalReturn)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {portfolio.totalReturn >= 0 ? (
              <TrendingUp className="w-4 h-4 text-success-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-danger-500" />
            )}
            <span
              className={clsx(
                'text-sm font-medium',
                portfolio.totalReturn >= 0 ? 'text-success-600' : 'text-danger-600'
              )}
            >
              {formatPercent(portfolio.totalReturnPercent)}
            </span>
          </div>
        </div>
        <div className="card" data-testid="day-change-card">
          <p className="text-sm font-medium text-gray-500">Day Change</p>
          <p
            className={clsx(
              'mt-1 text-2xl font-bold',
              portfolio.dayChange >= 0 ? 'text-success-600' : 'text-danger-600'
            )}
          >
            {portfolio.dayChange >= 0 ? '+' : ''}
            {formatCurrency(portfolio.dayChange)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {portfolio.dayChange >= 0 ? (
              <TrendingUp className="w-4 h-4 text-success-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-danger-500" />
            )}
            <span
              className={clsx(
                'text-sm font-medium',
                portfolio.dayChange >= 0 ? 'text-success-600' : 'text-danger-600'
              )}
            >
              {formatPercent(portfolio.dayChangePercent)}
            </span>
          </div>
        </div>
        <div className="card" data-testid="total-cost-card">
          <p className="text-sm font-medium text-gray-500">Total Cost Basis</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatCurrency(portfolio.totalCost)}
          </p>
        </div>
      </div>

      {/* Allocation Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card" data-testid="allocation-chart">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Asset Allocation</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={portfolio.allocation}
                  dataKey="value"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {portfolio.allocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {portfolio.allocation.map((item) => (
              <div key={item.category} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-gray-600">{item.category}</span>
                </div>
                <span className="font-medium text-gray-900">{item.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 card" data-testid="holdings-chart">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Holdings by Value</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={portfolio.holdings} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="symbol" width={60} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="marketValue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setViewMode('list')}
          className={clsx('btn-secondary', viewMode === 'list' && 'bg-gray-200')}
          data-testid="view-list"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          List View
        </button>
        <button
          onClick={() => setViewMode('chart')}
          className={clsx('btn-secondary', viewMode === 'chart' && 'bg-gray-200')}
          data-testid="view-chart"
        >
          <PieChartIcon className="w-4 h-4 mr-2" />
          Chart View
        </button>
      </div>

      {/* Holdings Table */}
      <div className="card overflow-hidden" data-testid="holdings-list">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Holdings</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Asset
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Shares
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Cost
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Price
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Market Value
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Return
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Day Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {portfolio.holdings.map((holding) => (
                <tr key={holding.id} className="hover:bg-gray-50" data-testid={`holding-${holding.symbol}`}>
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-semibold text-gray-900">{holding.symbol}</p>
                      <p className="text-sm text-gray-500">{holding.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-medium">
                    {holding.quantity.toLocaleString()}
                  </td>
                  <td className="px-4 py-4 text-right">
                    {formatCurrency(holding.avgCost)}
                  </td>
                  <td className="px-4 py-4 text-right font-medium">
                    {formatCurrency(holding.currentPrice)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold">
                    {formatCurrency(holding.marketValue)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div
                      className={clsx(
                        'font-medium',
                        holding.totalReturn >= 0 ? 'text-success-600' : 'text-danger-600'
                      )}
                    >
                      {holding.totalReturn >= 0 ? '+' : ''}
                      {formatCurrency(holding.totalReturn)}
                    </div>
                    <div
                      className={clsx(
                        'text-sm',
                        holding.totalReturn >= 0 ? 'text-success-600' : 'text-danger-600'
                      )}
                    >
                      {formatPercent(holding.totalReturnPercent)}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div
                      className={clsx(
                        'font-medium',
                        holding.dayChange >= 0 ? 'text-success-600' : 'text-danger-600'
                      )}
                    >
                      {holding.dayChange >= 0 ? '+' : ''}
                      {formatCurrency(holding.dayChange)}
                    </div>
                    <div
                      className={clsx(
                        'text-sm',
                        holding.dayChange >= 0 ? 'text-success-600' : 'text-danger-600'
                      )}
                    >
                      {formatPercent(holding.dayChangePercent)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
