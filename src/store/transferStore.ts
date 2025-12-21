import { create } from 'zustand';
import type { Transfer, TransferRequest } from '../types';
import { mockTransfers } from '../data/mockData';

interface TransferState {
  transfers: Transfer[];
  selectedTransfer: Transfer | null;
  isLoading: boolean;
  error: string | null;
  fetchTransfers: () => Promise<void>;
  createTransfer: (request: TransferRequest) => Promise<Transfer>;
  cancelTransfer: (id: string) => Promise<void>;
  getTransferById: (id: string) => Transfer | undefined;
}

export const useTransferStore = create<TransferState>((set, get) => ({
  transfers: [],
  selectedTransfer: null,
  isLoading: false,
  error: null,

  fetchTransfers: async () => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    set({
      transfers: mockTransfers,
      isLoading: false,
    });
  },

  createTransfer: async (request: TransferRequest) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 1200));
    
    if (request.amount <= 0) {
      set({ isLoading: false, error: 'Transfer amount must be greater than zero' });
      throw new Error('Transfer amount must be greater than zero');
    }
    
    if (request.fromAccountId === request.toAccountId) {
      set({ isLoading: false, error: 'Cannot transfer to the same account' });
      throw new Error('Cannot transfer to the same account');
    }
    
    const newTransfer: Transfer = {
      id: `txf-${Date.now()}`,
      type: 'internal',
      status: 'completed',
      fromAccountId: request.fromAccountId,
      toAccountId: request.toAccountId,
      amount: request.amount,
      currency: request.currency,
      fee: 0,
      description: request.description,
      reference: `REF${Date.now()}`,
      createdAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };
    
    set((state) => ({
      transfers: [newTransfer, ...state.transfers],
      isLoading: false,
      error: null,
    }));
    
    return newTransfer;
  },

  cancelTransfer: async (id: string) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const transfer = get().transfers.find((t) => t.id === id);
    
    if (!transfer) {
      set({ isLoading: false, error: 'Transfer not found' });
      return;
    }
    
    if (transfer.status !== 'pending') {
      set({ isLoading: false, error: 'Only pending transfers can be cancelled' });
      return;
    }
    
    set((state) => ({
      transfers: state.transfers.map((t) =>
        t.id === id ? { ...t, status: 'cancelled' } : t
      ),
      isLoading: false,
    }));
  },

  getTransferById: (id: string) => {
    return get().transfers.find((t) => t.id === id);
  },
}));
