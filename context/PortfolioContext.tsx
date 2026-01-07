import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Asset, Category, PortfolioState } from '../types';

interface PortfolioContextType {
  state: PortfolioState;
  setTotalTarget: (val: number) => void;
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  addAsset: (asset: Omit<Asset, 'id'>) => void;
  updateAsset: (asset: Asset) => void;
  deleteAsset: (id: string) => void;
  importData: (data: PortfolioState) => void;
  resetData: () => void;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: '股票权益', targetType: 'percent', targetValue: 60, color: '#3b82f6' },
  { id: '2', name: '稳健理财', targetType: 'percent', targetValue: 30, color: '#10b981' },
  { id: '3', name: '现金管理', targetType: 'percent', targetValue: 10, color: '#f59e0b' },
];

const DEFAULT_STATE: PortfolioState = {
  totalTargetValue: 100000,
  assets: [],
  categories: DEFAULT_CATEGORIES,
};

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PortfolioState>(() => {
    const saved = localStorage.getItem('investProState');
    return saved ? JSON.parse(saved) : DEFAULT_STATE;
  });

  useEffect(() => {
    localStorage.setItem('investProState', JSON.stringify(state));
  }, [state]);

  const setTotalTarget = (val: number) => {
    setState(prev => ({ ...prev, totalTargetValue: val }));
  };

  const addCategory = (cat: Omit<Category, 'id'>) => {
    const newCat = { ...cat, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, categories: [...prev.categories, newCat] }));
  };

  const updateCategory = (cat: Category) => {
    setState(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === cat.id ? cat : c)
    }));
  };

  const deleteCategory = (id: string) => {
    setState(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id),
      // Move assets to uncategorized (null)
      assets: prev.assets.map(a => a.categoryId === id ? { ...a, categoryId: null } : a)
    }));
  };

  const addAsset = (asset: Omit<Asset, 'id'>) => {
    const newAsset = { ...asset, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, assets: [...prev.assets, newAsset] }));
  };

  const updateAsset = (asset: Asset) => {
    setState(prev => ({
      ...prev,
      assets: prev.assets.map(a => a.id === asset.id ? asset : a)
    }));
  };

  const deleteAsset = (id: string) => {
    setState(prev => ({
      ...prev,
      assets: prev.assets.filter(a => a.id !== id)
    }));
  };

  const importData = (data: PortfolioState) => {
    setState(data);
  };

  const resetData = () => {
    setState(DEFAULT_STATE);
  };

  return (
    <PortfolioContext.Provider value={{
      state,
      setTotalTarget,
      addCategory,
      updateCategory,
      deleteCategory,
      addAsset,
      updateAsset,
      deleteAsset,
      importData,
      resetData
    }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error("usePortfolio must be used within PortfolioProvider");
  return context;
};