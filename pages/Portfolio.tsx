import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Asset, Category } from '../types';

export const Portfolio = () => {
  const { state, addCategory, updateCategory, deleteCategory, addAsset, updateAsset, deleteAsset, setTotalTarget } = usePortfolio();
  
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // Helper to group assets by category
  const groupedAssets = state.categories.map(cat => ({
    category: cat,
    assets: state.assets.filter(a => a.categoryId === cat.id)
  }));
  const uncategorizedAssets = state.assets.filter(a => !a.categoryId);

  // Calculate total portfolio value for "Actual %" calculation
  const totalPortfolioValue = state.assets.reduce((sum, a) => sum + a.value, 0);

  // Helper for number formatting (No commas, 2 decimal places)
  const formatNum = (num: number) => num.toFixed(2);

  // Category Modal Handlers
  const openAddCategoryModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: Category) => {
    setEditingCategory(cat);
    setIsCategoryModalOpen(true);
  };

  const closeCategoryModal = () => {
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
  };

  const handleSaveCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const categoryData = {
      name: formData.get('name') as string,
      targetType: formData.get('targetType') as 'amount' | 'percent',
      targetValue: Number(formData.get('targetValue')),
      color: formData.get('color') as string,
    };

    if (editingCategory) {
      updateCategory({ ...editingCategory, ...categoryData });
    } else {
      addCategory(categoryData);
    }
    closeCategoryModal();
  };

  // Asset Modal Handlers
  const openAddAssetModal = () => {
    setEditingAsset(null);
    setIsAssetModalOpen(true);
  };

  const openEditAssetModal = (asset: Asset) => {
    setEditingAsset(asset);
    setIsAssetModalOpen(true);
  };

  const closeAssetModal = () => {
    setIsAssetModalOpen(false);
    setEditingAsset(null);
  };

  const handleSaveAsset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const catId = formData.get('categoryId') as string;
    
    const assetData = {
      name: formData.get('name') as string,
      code: formData.get('code') as string,
      value: Number(formData.get('value')),
      categoryId: catId === 'null' ? null : catId,
    };

    if (editingAsset) {
      updateAsset({ ...editingAsset, ...assetData });
    } else {
      addAsset(assetData);
    }
    closeAssetModal();
  };

  const handleUpdateTarget = (val: string) => {
    const num = parseFloat(val);
    if (!isNaN(num)) setTotalTarget(num);
  }

  const handleAssetMove = (asset: Asset, newCatId: string) => {
    updateAsset({ ...asset, categoryId: newCatId === 'null' ? null : newCatId });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">持仓管理</h2>
            <p className="text-slate-500">管理资产类别、目标配比并整理资产。</p>
        </div>
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-white p-2 rounded-xl shadow-sm border border-slate-100">
                <label className="text-sm font-medium text-slate-600 ml-2">总目标仓位:</label>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">¥</span>
                    <input 
                        type="number" 
                        value={state.totalTargetValue}
                        onChange={(e) => handleUpdateTarget(e.target.value)}
                        className="pl-6 pr-3 py-1.5 w-32 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-slate-900 font-bold"
                    />
                </div>
            </div>
            <button 
                onClick={openAddAssetModal}
                className="flex items-center gap-2 px-4 py-3 bg-primary text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-lg shadow-primary/20 font-bold"
            >
                <span className="material-icons-round">add</span> 新建资产
            </button>
        </div>
      </div>

      {/* Uncategorized Zone */}
      {uncategorizedAssets.length > 0 && (
        <div className="bg-white border border-orange-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-orange-50 px-6 py-4 border-b border-orange-100 flex justify-between items-center">
                <h3 className="font-bold text-orange-800 flex items-center gap-2">
                    <span className="material-icons-round">warning</span>
                    未分类资产
                </h3>
                <span className="bg-orange-200 text-orange-800 text-xs px-2 py-1 rounded-full font-bold">
                    {uncategorizedAssets.length} 项
                </span>
            </div>
            <div className="p-0">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-6 py-3">名称</th>
                            <th className="px-6 py-3">代码</th>
                            <th className="px-6 py-3">市值</th>
                            <th className="px-6 py-3">移动至</th>
                            <th className="px-6 py-3 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {uncategorizedAssets.map(asset => (
                            <tr key={asset.id} className="hover:bg-slate-50 group">
                                <td className="px-6 py-3 font-medium text-slate-800">{asset.name}</td>
                                <td className="px-6 py-3 font-mono text-xs text-slate-500">{asset.code || '-'}</td>
                                <td className="px-6 py-3 font-mono text-slate-800">¥{formatNum(asset.value)}</td>
                                <td className="px-6 py-3">
                                    <select 
                                        className="text-sm bg-white border border-slate-300 rounded-lg py-1 px-2 focus:ring-primary focus:border-primary"
                                        onChange={(e) => handleAssetMove(asset, e.target.value)}
                                        value="null"
                                    >
                                        <option value="null">选择...</option>
                                        {state.categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button 
                                            onClick={() => openEditAssetModal(asset)}
                                            className="text-slate-400 hover:text-secondary transition-colors"
                                            title="编辑"
                                        >
                                            <span className="material-icons-round text-lg">edit</span>
                                        </button>
                                        <button 
                                            onClick={() => deleteAsset(asset.id)}
                                            className="text-red-400 hover:text-red-600 transition-colors"
                                            title="删除"
                                        >
                                            <span className="material-icons-round text-lg">delete</span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {/* Categories List */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-700">资产类别</h3>
            <button 
                onClick={openAddCategoryModal}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors text-sm font-medium"
            >
                <span className="material-icons-round text-sm">add</span> 新建类别
            </button>
        </div>

        {/* Modal for Add/Edit Category */}
        {isCategoryModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-slide-up">
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800">
                            {editingCategory ? '编辑类别' : '新建类别'}
                        </h3>
                        <button onClick={closeCategoryModal} className="text-slate-400 hover:text-slate-600">
                            <span className="material-icons-round">close</span>
                        </button>
                    </div>
                    <form onSubmit={handleSaveCategory} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">类别名称</label>
                            <input 
                                name="name" 
                                defaultValue={editingCategory?.name} 
                                required 
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary" 
                                placeholder="例如：科技股、债券" 
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">目标类型</label>
                                <select 
                                    name="targetType" 
                                    defaultValue={editingCategory?.targetType || 'percent'}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                >
                                    <option value="percent">% 百分比</option>
                                    <option value="amount">¥ 固定金额</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">目标数值</label>
                                <input 
                                    name="targetValue" 
                                    type="number" 
                                    defaultValue={editingCategory?.targetValue}
                                    required 
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary" 
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">标签颜色</label>
                            <div className="flex items-center gap-2">
                                <input 
                                    name="color" 
                                    type="color" 
                                    defaultValue={editingCategory?.color || '#10b981'} 
                                    className="w-12 h-10 rounded-lg border border-slate-300 cursor-pointer p-1 bg-white" 
                                />
                                <span className="text-xs text-slate-400">点击选择颜色</span>
                            </div>
                        </div>
                        <div className="pt-4 flex justify-end gap-2">
                            <button type="button" onClick={closeCategoryModal} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200">
                                取消
                            </button>
                            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-emerald-600">
                                保存
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Modal for Add/Edit Asset */}
        {isAssetModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-slide-up">
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-800">
                            {editingAsset ? '编辑资产' : '新建资产'}
                        </h3>
                        <button onClick={closeAssetModal} className="text-slate-400 hover:text-slate-600">
                            <span className="material-icons-round">close</span>
                        </button>
                    </div>
                    <form onSubmit={handleSaveAsset} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">资产名称</label>
                                <input 
                                    name="name" 
                                    defaultValue={editingAsset?.name} 
                                    required 
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary" 
                                    placeholder="例如：腾讯控股" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">代码 (可选)</label>
                                <input 
                                    name="code" 
                                    defaultValue={editingAsset?.code} 
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary" 
                                    placeholder="00700" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">市值 (¥)</label>
                                <input 
                                    name="value" 
                                    type="number"
                                    step="0.01"
                                    defaultValue={editingAsset?.value}
                                    required 
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary" 
                                    placeholder="0.00" 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">所属类别</label>
                                <select 
                                    name="categoryId" 
                                    defaultValue={editingAsset?.categoryId || 'null'}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                >
                                    <option value="null">未分类</option>
                                    {state.categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="pt-4 flex justify-end gap-2">
                            <button type="button" onClick={closeAssetModal} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200">
                                取消
                            </button>
                            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-emerald-600">
                                保存
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 gap-6">
            {groupedAssets.map(({ category, assets }) => {
                // Calculate metrics for this category
                const catActualValue = assets.reduce((s, a) => s + a.value, 0);
                const catActualPercent = totalPortfolioValue > 0 ? (catActualValue / totalPortfolioValue) * 100 : 0;
                
                let targetDisplay = '';
                if (category.targetType === 'percent') {
                    const val = (state.totalTargetValue * category.targetValue) / 100;
                    targetDisplay = `${category.targetValue}% (¥${formatNum(val)})`;
                } else {
                    targetDisplay = `¥${formatNum(category.targetValue)}`;
                }

                return (
                    <div key={category.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group">
                            
                            {/* Left: Category Info */}
                            <div className="flex items-center gap-3">
                                <span className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: category.color }}></span>
                                <h4 className="font-bold text-slate-800 text-lg">{category.name}</h4>
                            </div>
                            
                            {/* Right: Metrics & Actions */}
                            <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                                {/* Metrics Block */}
                                <div className="flex items-center gap-4 md:gap-6 text-sm">
                                    <div className="text-right">
                                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">目标仓位</div>
                                        <div className="font-mono font-medium text-slate-600">{targetDisplay}</div>
                                    </div>
                                    
                                    <div className="hidden sm:block w-px h-8 bg-slate-200"></div>

                                    <div className="text-right">
                                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">实际仓位</div>
                                        <div className="font-mono font-bold text-slate-700">¥{formatNum(catActualValue)}</div>
                                    </div>

                                    <div className="hidden sm:block w-px h-8 bg-slate-200"></div>

                                    <div className="text-right">
                                        <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">实际占比</div>
                                        <div className={`font-mono font-medium ${catActualPercent > 0 ? 'text-secondary' : 'text-slate-600'}`}>
                                            {formatNum(catActualPercent)}%
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-all border-l border-slate-200 pl-4 ml-2">
                                    <button 
                                        onClick={() => openEditCategoryModal(category)}
                                        className="p-2 text-slate-400 hover:text-secondary hover:bg-blue-50 rounded-lg transition-colors"
                                        title="编辑类别"
                                    >
                                        <span className="material-icons-round text-lg">edit</span>
                                    </button>
                                    <button 
                                        onClick={() => deleteCategory(category.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="删除类别"
                                    >
                                        <span className="material-icons-round text-lg">delete_outline</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        {assets.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 text-sm italic">
                                此类别下暂无资产。
                            </div>
                        ) : (
                            <table className="w-full text-left">
                                <tbody className="divide-y divide-slate-50">
                                    {assets.map(asset => (
                                        <tr key={asset.id} className="hover:bg-slate-50 group">
                                            <td className="px-6 py-3 w-1/3">
                                                <div className="font-medium text-slate-800">{asset.name}</div>
                                            </td>
                                            <td className="px-6 py-3 w-1/4">
                                                <div className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded w-fit border border-slate-200">
                                                    {asset.code || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 w-1/4">
                                                <div className="font-mono text-slate-700">¥{formatNum(asset.value)}</div>
                                            </td>
                                            <td className="px-6 py-3 text-right">
                                                <div className="opacity-0 group-hover:opacity-100 flex justify-end gap-2">
                                                    <button 
                                                        onClick={() => openEditAssetModal(asset)}
                                                        className="text-slate-400 hover:text-secondary"
                                                        title="编辑资产"
                                                    >
                                                        <span className="material-icons-round text-lg">edit</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => updateAsset({...asset, categoryId: null})}
                                                        className="text-slate-400 hover:text-orange-500"
                                                        title="移出类别"
                                                    >
                                                        <span className="material-icons-round text-lg">remove_circle_outline</span>
                                                    </button>
                                                    <button 
                                                        onClick={() => deleteAsset(asset.id)}
                                                        className="text-slate-400 hover:text-red-500"
                                                        title="删除资产"
                                                    >
                                                        <span className="material-icons-round text-lg">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};