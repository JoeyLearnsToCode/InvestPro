import React, { useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

// Helper for number formatting (No commas, 2 decimal places)
const formatNum = (num: number) => num.toFixed(2);

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white/95 backdrop-blur-sm p-3 border border-slate-200 shadow-xl rounded-xl text-sm space-y-1">
        <p className="font-bold text-slate-800 border-b border-slate-100 pb-1 mb-1">{data.name}</p>
        <div className="flex justify-between gap-4 text-slate-600">
            <span>金额:</span>
            <span className="font-mono font-bold text-slate-800">¥{formatNum(data.value)}</span>
        </div>
        <div className="flex justify-between gap-4 text-slate-600">
            <span>占比:</span>
            <span className="font-mono font-medium text-slate-800">{formatNum(data.percent)}%</span>
        </div>
      </div>
    );
  }
  return null;
};

export const Dashboard = () => {
  const { state } = usePortfolio();

  const metrics = useMemo(() => {
    const totalAssetValue = state.assets.reduce((sum, a) => sum + a.value, 0);
    
    const categoryData = state.categories.map(cat => {
      const catAssets = state.assets.filter(a => a.categoryId === cat.id);
      const actualValue = catAssets.reduce((sum, a) => sum + a.value, 0);
      
      let targetValue = 0;
      if (cat.targetType === 'amount') {
        targetValue = cat.targetValue;
      } else {
        targetValue = (state.totalTargetValue * cat.targetValue) / 100;
      }

      return {
        ...cat,
        actualValue,
        targetValue,
        percentOfPortfolio: totalAssetValue > 0 ? (actualValue / totalAssetValue) * 100 : 0
      };
    });

    const uncategorizedValue = state.assets
        .filter(a => !a.categoryId)
        .reduce((sum, a) => sum + a.value, 0);

    if (uncategorizedValue > 0) {
        categoryData.push({
            id: 'uncategorized',
            name: '未分类',
            targetType: 'amount',
            targetValue: 0,
            color: '#94a3b8',
            actualValue: uncategorizedValue,
            percentOfPortfolio: totalAssetValue > 0 ? (uncategorizedValue / totalAssetValue) * 100 : 0
        });
    }

    // Calculate total position percentage relative to target
    const totalPositionPercent = state.totalTargetValue > 0 
        ? (totalAssetValue / state.totalTargetValue) * 100 
        : 0;

    return { totalAssetValue, categoryData, totalPositionPercent };
  }, [state]);

  const chartData = metrics.categoryData.map(c => ({
    name: c.name,
    value: c.actualValue,
    color: c.color,
    percent: c.percentOfPortfolio
  }));

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">资产概览</h2>
                <p className="text-slate-500">您的投资组合表现总览</p>
            </div>
            <div className="text-right">
                <p className="text-sm text-slate-500 mb-1">总资产市值</p>
                <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-bold text-slate-900 tracking-tight">
                            ¥{formatNum(metrics.totalAssetValue)}
                        </span>
                        <span className="text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">
                            {formatNum(metrics.totalPositionPercent)}% 仓位
                        </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">目标总仓位: ¥{formatNum(state.totalTargetValue)}</p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Chart Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1 lg:col-span-1">
                <h3 className="font-semibold text-slate-700 mb-4">资产配置</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1 lg:col-span-2">
                <h3 className="font-semibold text-slate-700 mb-4">类别仓位</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-xs font-semibold text-slate-500 uppercase border-b border-slate-100">
                                <th className="py-3">类别</th>
                                <th className="py-3">实际金额</th>
                                <th className="py-3">目标金额</th>
                                <th className="py-3">状态</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {metrics.categoryData.map(cat => {
                                const diff = cat.actualValue - cat.targetValue;
                                const isOver = diff > 0;
                                return (
                                    <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-3">
                                            <div className="flex items-center gap-2">
                                                <span className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: cat.color }}></span>
                                                <span className="font-medium text-slate-700">{cat.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 font-mono">¥{formatNum(cat.actualValue)}</td>
                                        <td className="py-3 font-mono text-slate-500">
                                            {cat.id === 'uncategorized' ? '-' : `¥${formatNum(cat.targetValue)}`}
                                        </td>
                                        <td className="py-3">
                                            {cat.id === 'uncategorized' ? (
                                                <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium">需整理</span>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                                        <div 
                                                            className={`h-full rounded-full shadow-sm ${isOver ? 'bg-red-400' : 'bg-primary'}`} 
                                                            style={{ width: `${Math.min((cat.actualValue / cat.targetValue) * 100, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className={`text-xs font-medium ${isOver ? 'text-red-500' : 'text-primary'}`}>
                                                        {Math.round((cat.actualValue / cat.targetValue) * 100)}%
                                                    </span>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};