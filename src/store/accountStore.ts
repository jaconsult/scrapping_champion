import { create } from 'zustand';
import type { Account, Transaction, FilterParams, PaginatedResponse } from '../types';
import { mockAccounts, mockTransactions } from '../data/mockData';

interface AccountState {
  accounts: Account[];
  selectedAccount: Account | null;
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  fetchAccounts: () => Promise<void>;
  fetchAccountById: (id: string) => Promise<void>;
  fetchTransactions: (params?: FilterParams) => Promise<void>;
  createAccount: (data: Partial<Account>) => Promise<Account>;
  updateAccount: (id: string, data: Partial<Account>) => Promise<void>;
  closeAccount: (id: string) => Promise<void>;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  selectedAccount: null,
  transactions: [],
  isLoading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  },

  fetchAccounts: async () => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    set({
      accounts: mockAccounts,
      isLoading: false,
    });
  },

  fetchAccountById: async (id: string) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    const account = mockAccounts.find((a) => a.id === id);
    
    if (!account) {
      set({ isLoading: false, error: 'Account not found' });
      return;
    }
    
    set({
      selectedAccount: account,
      isLoading: false,
    });
  },

  fetchTransactions: async (params?: FilterParams) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    let filtered = [...mockTransactions];
    
    if (params?.accountId) {
      filtered = filtered.filter((t) => t.accountId === params.accountId);
    }
    
    if (params?.type) {
      filtered = filtered.filter((t) => t.type === params.type);
    }
    
    if (params?.category) {
      filtered = filtered.filter((t) => t.category === params.category);
    }
    
    if (params?.status) {
      filtered = filtered.filter((t) => t.status === params.status);
    }
    
    if (params?.search) {
      const searchLower = params.search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.description.toLowerCase().includes(searchLower) ||
          t.merchant?.toLowerCase().includes(searchLower)
      );
    }
    
    if (params?.dateFrom) {
      filtered = filtered.filter((t) => t.createdAt >= params.dateFrom!);
    }
    
    if (params?.dateTo) {
      filtered = filtered.filter((t) => t.createdAt <= params.dateTo!);
    }
    
    const sortBy = params?.sortBy || 'createdAt';
    const sortOrder = params?.sortOrder || 'desc';
    filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof Transaction];
      const bVal = b[sortBy as keyof Transaction];
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });
    
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const paginatedData = filtered.slice(start, start + pageSize);
    
    set({
      transactions: paginatedData,
      pagination: { total, page, pageSize, totalPages },
      isLoading: false,
    });
  },

  createAccount: async (data: Partial<Account>) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 600));
    
    const newAccount: Account = {
      id: `acc-${Date.now()}`,
      userId: 'user-1',
      name: data.name || 'New Account',
      type: data.type || 'checking',
      status: 'active',
      balance: 0,
      availableBalance: 0,
      currency: data.currency || 'USD',
      accountNumber: Math.random().toString().slice(2, 12),
      routingNumber: '021000021',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    set((state) => ({
      accounts: [...state.accounts, newAccount],
      isLoading: false,
    }));
    
    return newAccount;
  },

  updateAccount: async (id: string, data: Partial<Account>) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    set((state) => ({
      accounts: state.accounts.map((a) =>
        a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a
      ),
      selectedAccount:
        state.selectedAccount?.id === id
          ? { ...state.selectedAccount, ...data, updatedAt: new Date().toISOString() }
          : state.selectedAccount,
      isLoading: false,
    }));
  },

  closeAccount: async (id: string) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    set((state) => ({
      accounts: state.accounts.map((a) =>
        a.id === id ? { ...a, status: 'closed', updatedAt: new Date().toISOString() } : a
      ),
      isLoading: false,
    }));
  },
}));
