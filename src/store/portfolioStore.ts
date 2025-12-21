import { create } from 'zustand';
import type { Portfolio, PortfolioHolding } from '../types';
import { mockPortfolio } from '../data/mockData';

interface PortfolioState {
  portfolio: Portfolio | null;
  isLoading: boolean;
  error: string | null;
  fetchPortfolio: () => Promise<void>;
  buyHolding: (symbol: string, quantity: number, price: number) => Promise<void>;
  sellHolding: (symbol: string, quantity: number, price: number) => Promise<void>;
  refreshPrices: () => Promise<void>;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  portfolio: null,
  isLoading: false,
  error: null,

  fetchPortfolio: async () => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 600));
    
    set({
      portfolio: mockPortfolio,
      isLoading: false,
    });
  },

  buyHolding: async (symbol: string, quantity: number, price: number) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    const portfolio = get().portfolio;
    if (!portfolio) {
      set({ isLoading: false, error: 'Portfolio not loaded' });
      return;
    }
    
    const existingHolding = portfolio.holdings.find((h) => h.symbol === symbol);
    
    let updatedHoldings: PortfolioHolding[];
    
    if (existingHolding) {
      const newQuantity = existingHolding.quantity + quantity;
      const newAvgCost =
        (existingHolding.avgCost * existingHolding.quantity + price * quantity) / newQuantity;
      const marketValue = newQuantity * price;
      const totalReturn = marketValue - newQuantity * newAvgCost;
      
      updatedHoldings = portfolio.holdings.map((h) =>
        h.symbol === symbol
          ? {
              ...h,
              quantity: newQuantity,
              avgCost: newAvgCost,
              currentPrice: price,
              marketValue,
              totalReturn,
              totalReturnPercent: (totalReturn / (newQuantity * newAvgCost)) * 100,
            }
          : h
      );
    } else {
      const newHolding: PortfolioHolding = {
        id: `hold-${Date.now()}`,
        symbol,
        name: symbol,
        type: 'stock',
        quantity,
        avgCost: price,
        currentPrice: price,
        marketValue: quantity * price,
        totalReturn: 0,
        totalReturnPercent: 0,
        dayChange: 0,
        dayChangePercent: 0,
      };
      updatedHoldings = [...portfolio.holdings, newHolding];
    }
    
    const totalValue = updatedHoldings.reduce((sum, h) => sum + h.marketValue, 0);
    const totalCost = updatedHoldings.reduce((sum, h) => sum + h.avgCost * h.quantity, 0);
    
    set({
      portfolio: {
        ...portfolio,
        holdings: updatedHoldings,
        totalValue,
        totalCost,
        totalReturn: totalValue - totalCost,
        totalReturnPercent: ((totalValue - totalCost) / totalCost) * 100,
        updatedAt: new Date().toISOString(),
      },
      isLoading: false,
    });
  },

  sellHolding: async (symbol: string, quantity: number, price: number) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    const portfolio = get().portfolio;
    if (!portfolio) {
      set({ isLoading: false, error: 'Portfolio not loaded' });
      return;
    }
    
    const existingHolding = portfolio.holdings.find((h) => h.symbol === symbol);
    
    if (!existingHolding) {
      set({ isLoading: false, error: 'Holding not found' });
      return;
    }
    
    if (existingHolding.quantity < quantity) {
      set({ isLoading: false, error: 'Insufficient shares to sell' });
      return;
    }
    
    let updatedHoldings: PortfolioHolding[];
    
    if (existingHolding.quantity === quantity) {
      updatedHoldings = portfolio.holdings.filter((h) => h.symbol !== symbol);
    } else {
      const newQuantity = existingHolding.quantity - quantity;
      const marketValue = newQuantity * price;
      const totalReturn = marketValue - newQuantity * existingHolding.avgCost;
      
      updatedHoldings = portfolio.holdings.map((h) =>
        h.symbol === symbol
          ? {
              ...h,
              quantity: newQuantity,
              currentPrice: price,
              marketValue,
              totalReturn,
              totalReturnPercent: (totalReturn / (newQuantity * existingHolding.avgCost)) * 100,
            }
          : h
      );
    }
    
    const totalValue = updatedHoldings.reduce((sum, h) => sum + h.marketValue, 0);
    const totalCost = updatedHoldings.reduce((sum, h) => sum + h.avgCost * h.quantity, 0);
    
    set({
      portfolio: {
        ...portfolio,
        holdings: updatedHoldings,
        totalValue,
        totalCost,
        totalReturn: totalValue - totalCost,
        totalReturnPercent: totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0,
        updatedAt: new Date().toISOString(),
      },
      isLoading: false,
    });
  },

  refreshPrices: async () => {
    set({ isLoading: true });
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const portfolio = get().portfolio;
    if (!portfolio) {
      set({ isLoading: false });
      return;
    }
    
    const updatedHoldings = portfolio.holdings.map((h) => {
      const priceChange = (Math.random() - 0.5) * 0.04;
      const newPrice = h.currentPrice * (1 + priceChange);
      const marketValue = h.quantity * newPrice;
      const totalReturn = marketValue - h.quantity * h.avgCost;
      
      return {
        ...h,
        currentPrice: newPrice,
        marketValue,
        totalReturn,
        totalReturnPercent: (totalReturn / (h.quantity * h.avgCost)) * 100,
        dayChange: newPrice - h.currentPrice,
        dayChangePercent: priceChange * 100,
      };
    });
    
    const totalValue = updatedHoldings.reduce((sum, h) => sum + h.marketValue, 0);
    const totalCost = updatedHoldings.reduce((sum, h) => sum + h.avgCost * h.quantity, 0);
    
    set({
      portfolio: {
        ...portfolio,
        holdings: updatedHoldings,
        totalValue,
        totalCost,
        totalReturn: totalValue - totalCost,
        totalReturnPercent: ((totalValue - totalCost) / totalCost) * 100,
        updatedAt: new Date().toISOString(),
      },
      isLoading: false,
    });
  },
}));
