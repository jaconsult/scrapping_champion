import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { useAccountStore } from '../store/accountStore';
import { formatDate } from '../utils/formatters';
import clsx from 'clsx';
import type { ReportConfig, Report, TransactionCategory } from '../types';

const reportSchema = z.object({
  type: z.enum(['spending', 'income', 'net_worth', 'tax', 'custom']),
  dateFrom: z.string().min(1, 'Start date is required'),
  dateTo: z.string().min(1, 'End date is required'),
  accounts: z.array(z.string()).min(1, 'Select at least one account'),
  format: z.enum(['pdf', 'csv', 'xlsx']),
});

type ReportFormData = z.infer<typeof reportSchema>;

const mockReports: Report[] = [
  {
    id: 'report-1',
    config: {
      type: 'spending',
      dateRange: { start: '2025-11-01', end: '2025-11-30' },
      accounts: ['acc-1', 'acc-4'],
      format: 'pdf',
    },
    status: 'ready',
    generatedAt: '2025-12-01T10:00:00Z',
    downloadUrl: '#',
    expiresAt: '2025-12-15T10:00:00Z',
  },
  {
    id: 'report-2',
    config: {
      type: 'income',
      dateRange: { start: '2025-01-01', end: '2025-12-31' },
      accounts: ['acc-1', 'acc-5'],
      format: 'csv',
    },
    status: 'ready',
    generatedAt: '2025-12-15T14:30:00Z',
    downloadUrl: '#',
    expiresAt: '2025-12-29T14:30:00Z',
  },
  {
    id: 'report-3',
    config: {
      type: 'tax',
      dateRange: { start: '2025-01-01', end: '2025-12-31' },
      accounts: ['acc-1', 'acc-2', 'acc-3', 'acc-5'],
      format: 'pdf',
    },
    status: 'generating',
    generatedAt: undefined,
  },
];

export default function ReportsPage() {
  const { accounts } = useAccountStore();
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      type: 'spending',
      format: 'pdf',
      accounts: [],
    },
  });

  const onSubmit = async (data: ReportFormData) => {
    setIsGenerating(true);
    
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const newReport: Report = {
      id: `report-${Date.now()}`,
      config: {
        type: data.type,
        dateRange: { start: data.dateFrom, end: data.dateTo },
        accounts: data.accounts,
        format: data.format,
      },
      status: 'ready',
      generatedAt: new Date().toISOString(),
      downloadUrl: '#',
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    };
    
    setReports((prev) => [newReport, ...prev]);
    setIsGenerating(false);
    reset();
  };

  const deleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  const getReportTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      spending: 'Spending Report',
      income: 'Income Report',
      net_worth: 'Net Worth Report',
      tax: 'Tax Report',
      custom: 'Custom Report',
    };
    return labels[type] || type;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready':
        return <CheckCircle className="w-4 h-4 text-success-500" />;
      case 'generating':
        return <Clock className="w-4 h-4 text-warning-500 animate-pulse" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-danger-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" data-testid="reports-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600">Generate and download financial reports</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Generator */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Generate New Report</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="type" className="label">
                    Report Type
                  </label>
                  <select
                    {...register('type')}
                    id="type"
                    className={clsx('input', errors.type && 'input-error')}
                    data-testid="report-type"
                  >
                    <option value="spending">Spending Report</option>
                    <option value="income">Income Report</option>
                    <option value="net_worth">Net Worth Report</option>
                    <option value="tax">Tax Report</option>
                    <option value="custom">Custom Report</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="format" className="label">
                    Format
                  </label>
                  <select
                    {...register('format')}
                    id="format"
                    className="input"
                    data-testid="report-format"
                  >
                    <option value="pdf">PDF</option>
                    <option value="csv">CSV</option>
                    <option value="xlsx">Excel (XLSX)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dateFrom" className="label">
                    Start Date
                  </label>
                  <input
                    {...register('dateFrom')}
                    type="date"
                    id="dateFrom"
                    className={clsx('input', errors.dateFrom && 'input-error')}
                    data-testid="date-from"
                  />
                  {errors.dateFrom && (
                    <p className="mt-1 text-sm text-danger-500">{errors.dateFrom.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="dateTo" className="label">
                    End Date
                  </label>
                  <input
                    {...register('dateTo')}
                    type="date"
                    id="dateTo"
                    className={clsx('input', errors.dateTo && 'input-error')}
                    data-testid="date-to"
                  />
                  {errors.dateTo && (
                    <p className="mt-1 text-sm text-danger-500">{errors.dateTo.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Accounts</label>
                <div className="grid grid-cols-2 gap-2" data-testid="account-selection">
                  {accounts.map((acc) => (
                    <label key={acc.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <input
                        {...register('accounts')}
                        type="checkbox"
                        value={acc.id}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{acc.name}</span>
                    </label>
                  ))}
                </div>
                {errors.accounts && (
                  <p className="mt-1 text-sm text-danger-500">{errors.accounts.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="btn-primary w-full"
                data-testid="generate-report"
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Generating Report...
                  </span>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Report
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Quick Reports */}
        <div className="card h-fit">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Reports</h2>
          <div className="space-y-3">
            <button
              className="w-full p-3 bg-gray-50 rounded-lg text-left hover:bg-gray-100 transition-colors"
              data-testid="quick-report-monthly"
            >
              <p className="font-medium text-gray-900">Monthly Summary</p>
              <p className="text-sm text-gray-500">Last 30 days overview</p>
            </button>
            <button
              className="w-full p-3 bg-gray-50 rounded-lg text-left hover:bg-gray-100 transition-colors"
              data-testid="quick-report-quarterly"
            >
              <p className="font-medium text-gray-900">Quarterly Report</p>
              <p className="text-sm text-gray-500">Q4 2025 summary</p>
            </button>
            <button
              className="w-full p-3 bg-gray-50 rounded-lg text-left hover:bg-gray-100 transition-colors"
              data-testid="quick-report-yearly"
            >
              <p className="font-medium text-gray-900">Annual Report</p>
              <p className="text-sm text-gray-500">2025 full year</p>
            </button>
          </div>
        </div>
      </div>

      {/* Generated Reports */}
      <div className="card" data-testid="generated-reports">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Generated Reports</h2>
        {reports.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No reports generated yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                data-testid={`report-${report.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-white rounded-lg">
                    <FileText className="w-5 h-5 text-gray-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">
                        {getReportTypeLabel(report.config.type)}
                      </p>
                      <span className="text-xs text-gray-500 uppercase">
                        {report.config.format}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatDate(report.config.dateRange.start, 'MMM d, yyyy')} -{' '}
                      {formatDate(report.config.dateRange.end, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(report.status)}
                    <span
                      className={clsx(
                        'text-sm capitalize',
                        report.status === 'ready' && 'text-success-600',
                        report.status === 'generating' && 'text-warning-600',
                        report.status === 'failed' && 'text-danger-600'
                      )}
                    >
                      {report.status}
                    </span>
                  </div>

                  {report.status === 'ready' && (
                    <a
                      href={report.downloadUrl}
                      className="btn-primary py-1.5 px-3 text-sm"
                      data-testid={`download-${report.id}`}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </a>
                  )}

                  <button
                    onClick={() => deleteReport(report.id)}
                    className="p-2 text-gray-400 hover:text-danger-500 transition-colors"
                    data-testid={`delete-${report.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
