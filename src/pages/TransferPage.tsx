import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle, AlertCircle, Clock, ArrowLeftRight } from 'lucide-react';
import { useAccountStore } from '../store/accountStore';
import { useTransferStore } from '../store/transferStore';
import { formatCurrency, formatDate } from '../utils/formatters';
import clsx from 'clsx';

const transferSchema = z.object({
  fromAccountId: z.string().min(1, 'Please select a source account'),
  toAccountId: z.string().min(1, 'Please select a destination account'),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  description: z.string().optional(),
});

type TransferFormData = z.infer<typeof transferSchema>;

export default function TransferPage() {
  const navigate = useNavigate();
  const { accounts, fetchAccounts } = useAccountStore();
  const { transfers, createTransfer, fetchTransfers, isLoading, error } = useTransferStore();
  const [transferSuccess, setTransferSuccess] = useState(false);
  const [lastTransferId, setLastTransferId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const fromAccountId = watch('fromAccountId');
  const toAccountId = watch('toAccountId');

  useEffect(() => {
    fetchAccounts();
    fetchTransfers();
  }, [fetchAccounts, fetchTransfers]);

  const fromAccount = accounts.find((a) => a.id === fromAccountId);
  const toAccount = accounts.find((a) => a.id === toAccountId);

  const availableAccounts = accounts.filter(
    (a) => a.status === 'active' && a.type !== 'credit'
  );

  const onSubmit = async (data: TransferFormData) => {
    if (data.fromAccountId === data.toAccountId) {
      return;
    }

    try {
      const transfer = await createTransfer({
        fromAccountId: data.fromAccountId,
        toAccountId: data.toAccountId,
        amount: data.amount,
        currency: 'USD',
        description: data.description,
      });
      setLastTransferId(transfer.id);
      setTransferSuccess(true);
      reset();
    } catch (err) {
      console.error('Transfer failed:', err);
    }
  };

  const handleNewTransfer = () => {
    setTransferSuccess(false);
    setLastTransferId(null);
  };

  if (transferSuccess && lastTransferId) {
    const transfer = transfers.find((t) => t.id === lastTransferId);
    return (
      <div className="max-w-lg mx-auto" data-testid="transfer-success">
        <div className="card text-center py-12">
          <div className="w-16 h-16 bg-success-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Transfer Successful!</h2>
          <p className="text-gray-600 mb-6">
            Your transfer of {transfer && formatCurrency(transfer.amount)} has been processed.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500">Reference Number</p>
            <p className="font-mono font-medium text-gray-900">{transfer?.reference}</p>
          </div>
          <div className="flex gap-4 justify-center">
            <button onClick={handleNewTransfer} className="btn-primary">
              Make Another Transfer
            </button>
            <button onClick={() => navigate('/accounts')} className="btn-secondary">
              View Accounts
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="transfer-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Transfer Money</h1>
        <p className="text-gray-600">Move money between your accounts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transfer Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">New Transfer</h2>

            {error && (
              <div
                className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg flex items-center gap-3"
                data-testid="transfer-error"
              >
                <AlertCircle className="w-5 h-5 text-danger-500 flex-shrink-0" />
                <p className="text-sm text-danger-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <div className="md:col-span-2">
                  <label htmlFor="fromAccountId" className="label">
                    From Account
                  </label>
                  <select
                    {...register('fromAccountId')}
                    id="fromAccountId"
                    className={clsx('input', errors.fromAccountId && 'input-error')}
                    data-testid="from-account"
                  >
                    <option value="">Select account</option>
                    {availableAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({formatCurrency(acc.availableBalance)})
                      </option>
                    ))}
                  </select>
                  {errors.fromAccountId && (
                    <p className="mt-1 text-sm text-danger-500">{errors.fromAccountId.message}</p>
                  )}
                </div>

                <div className="flex justify-center">
                  <div className="p-2 bg-gray-100 rounded-full">
                    <ArrowRight className="w-5 h-5 text-gray-500" />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="toAccountId" className="label">
                    To Account
                  </label>
                  <select
                    {...register('toAccountId')}
                    id="toAccountId"
                    className={clsx('input', errors.toAccountId && 'input-error')}
                    data-testid="to-account"
                  >
                    <option value="">Select account</option>
                    {availableAccounts
                      .filter((acc) => acc.id !== fromAccountId)
                      .map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                        </option>
                      ))}
                  </select>
                  {errors.toAccountId && (
                    <p className="mt-1 text-sm text-danger-500">{errors.toAccountId.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="amount" className="label">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    {...register('amount', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    min="0"
                    id="amount"
                    className={clsx('input pl-8', errors.amount && 'input-error')}
                    placeholder="0.00"
                    data-testid="transfer-amount"
                  />
                </div>
                {errors.amount && (
                  <p className="mt-1 text-sm text-danger-500">{errors.amount.message}</p>
                )}
                {fromAccount && (
                  <p className="mt-1 text-sm text-gray-500">
                    Available: {formatCurrency(fromAccount.availableBalance)}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="description" className="label">
                  Description (Optional)
                </label>
                <input
                  {...register('description')}
                  type="text"
                  id="description"
                  className="input"
                  placeholder="Add a note..."
                  data-testid="transfer-description"
                />
              </div>

              {fromAccount && toAccount && (
                <div className="bg-gray-50 rounded-lg p-4" data-testid="transfer-summary">
                  <h3 className="font-medium text-gray-900 mb-3">Transfer Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">From</span>
                      <span className="font-medium">{fromAccount.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">To</span>
                      <span className="font-medium">{toAccount.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Fee</span>
                      <span className="font-medium text-success-600">Free</span>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || fromAccountId === toAccountId}
                className="btn-primary w-full py-3"
                data-testid="submit-transfer"
              >
                {isLoading ? 'Processing...' : 'Transfer Money'}
              </button>
            </form>
          </div>
        </div>

        {/* Recent Transfers */}
        <div className="card h-fit" data-testid="recent-transfers">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transfers</h2>
          {transfers.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No recent transfers</p>
          ) : (
            <div className="space-y-3">
              {transfers.slice(0, 5).map((transfer) => (
                <div key={transfer.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={clsx(
                        'badge',
                        transfer.status === 'completed' && 'badge-success',
                        transfer.status === 'pending' && 'badge-warning',
                        transfer.status === 'processing' && 'badge-primary',
                        transfer.status === 'failed' && 'badge-danger'
                      )}
                    >
                      {transfer.status}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(transfer.amount)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatDate(transfer.createdAt, 'MMM d, yyyy h:mm a')}
                  </p>
                  {transfer.description && (
                    <p className="text-sm text-gray-600 mt-1">{transfer.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
