import React, { useState, useRef } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { parseAssetsWithGemini } from '../services/geminiService';
import { StagedAsset, GeminiAssetResponse } from '../types';

export const Import = () => {
  const { state, addAsset, updateAsset } = usePortfolio();
  const [step, setStep] = useState<'input' | 'processing' | 'review'>('input');
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [stagedAssets, setStagedAssets] = useState<StagedAsset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (ev) => setFilePreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const processImport = async () => {
    if (!inputText && !selectedFile) return;
    
    // Check for API Key first
    // const hasKey = await window.aistudio.hasSelectedApiKey();
    // if(!hasKey) {
    //     try {
    //         await window.aistudio.openSelectKey();
    //     } catch(e) {
    //         console.error(e);
    //         return;
    //     }
    // }

    setStep('processing');
    setError(null);
    setSuccessMsg(null);

    try {
      let imageBase64: string | undefined;
      let mimeType: string | undefined;

      if (selectedFile) {
        const base64Str = filePreview?.split(',')[1]; // Remove data:image/png;base64, prefix
        imageBase64 = base64Str;
        mimeType = selectedFile.type;
      }

      const rawAssets = await parseAssetsWithGemini(
        { text: inputText, imageBase64, mimeType },
        state.categories
      );

      // Map raw assets to staged assets (checking for existing items)
      const staged: StagedAsset[] = rawAssets.map((raw: GeminiAssetResponse) => {
        // Try to find existing asset by Code
        const existing = raw.code 
          ? state.assets.find(a => a.code === raw.code) 
          : null;

        let categoryId = null;
        if (existing) {
          categoryId = existing.categoryId;
        } else if (raw.suggestedCategory) {
          // Try to match suggested category name to ID
          const matchedCat = state.categories.find(c => 
            c.name.toLowerCase() === raw.suggestedCategory?.toLowerCase()
          );
          if (matchedCat) categoryId = matchedCat.id;
        }

        return {
          code: raw.code || '',
          name: raw.name,
          value: raw.value,
          categoryId: categoryId,
          status: existing ? 'update' : 'new',
          originalAssetId: existing?.id
        };
      });

      setStagedAssets(staged);
      setStep('review');

    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found") || err.toString().includes("Requested entity was not found")) {
         try {
             await window.aistudio.openSelectKey();
             setError('API Key 无效或已过期。请重新点击按钮并选择正确的 Key。');
         } catch(e) {
             setError('选择 API Key 失败。');
         }
      } else {
         setError('无法处理资产。请检查输入内容或重试。');
      }
      setStep('input');
    }
  };

  const handleCommit = () => {
    stagedAssets.forEach(staged => {
      if (staged.status === 'update' && staged.originalAssetId) {
        updateAsset({
          id: staged.originalAssetId,
          code: staged.code,
          name: staged.name,
          value: staged.value,
          categoryId: staged.categoryId
        });
      } else {
        addAsset({
          code: staged.code,
          name: staged.name,
          value: staged.value,
          categoryId: staged.categoryId
        });
      }
    });
    // Reset
    setStep('input');
    setInputText('');
    setSelectedFile(null);
    setFilePreview(null);
    setStagedAssets([]);
    
    // Show success message
    setSuccessMsg("资产导入成功！");
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const removeStaged = (index: number) => {
    setStagedAssets(prev => prev.filter((_, i) => i !== index));
  };

  const updateStagedCategory = (index: number, catId: string) => {
    setStagedAssets(prev => prev.map((item, i) => 
      i === index ? { ...item, categoryId: catId === 'null' ? null : catId } : item
    ));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">智能导入</h2>
        <p className="text-slate-500">粘贴文本或上传持仓截图，AI 将自动识别整理。</p>
      </div>

      {step === 'input' && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
           {successMsg && (
             <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg text-sm font-medium flex items-center gap-2 animate-fade-in-up">
                 <span className="material-icons-round text-sm">check_circle</span>
                 {successMsg}
             </div>
           )}

           {error && (
             <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm font-medium flex items-center gap-2">
                 <span className="material-icons-round text-sm">error</span>
                 {error}
             </div>
           )}

           <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">粘贴文本 / CSV / JSON</label>
             <textarea 
               className="w-full h-32 rounded-xl border border-slate-300 bg-white focus:ring-primary focus:border-primary text-sm p-4"
               placeholder="例如：腾讯控股 500股 300元, 易方达蓝筹 1000份 2.5元..."
               value={inputText}
               onChange={e => setInputText(e.target.value)}
             />
           </div>

           <div className="flex items-center gap-4">
             <div className="h-px bg-slate-100 flex-1"></div>
             <span className="text-slate-400 text-xs uppercase font-medium">或上传图片</span>
             <div className="h-px bg-slate-100 flex-1"></div>
           </div>

           <div 
             className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 hover:border-primary/50 transition-all"
             onClick={() => fileInputRef.current?.click()}
           >
             <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
             {filePreview ? (
               <div className="relative">
                 <img src={filePreview} alt="Preview" className="h-48 object-contain rounded-lg shadow-sm" />
                 <button 
                   onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setFilePreview(null); }}
                   className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                 >
                   <span className="material-icons-round text-sm">close</span>
                 </button>
               </div>
             ) : (
               <>
                 <span className="material-icons-round text-4xl text-slate-300 mb-2">add_photo_alternate</span>
                 <p className="text-sm text-slate-500">点击上传截图</p>
               </>
             )}
           </div>

           <div className="pt-4 flex justify-end">
             <button 
               onClick={processImport}
               disabled={!inputText && !selectedFile}
               className="bg-primary hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all"
             >
               <span className="material-icons-round">auto_awesome</span>
               开始 AI 分析
             </button>
           </div>
        </div>
      )}

      {step === 'processing' && (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
            <h3 className="text-lg font-bold text-slate-800">正在分析资产...</h3>
            <p className="text-slate-500 max-w-sm">Gemini 正在提取数据并匹配分类，请稍候。</p>
        </div>
      )}

      {step === 'review' && (
        <div className="space-y-6 animate-fade-in-up">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-800">确认数据</h3>
                <div className="flex gap-3">
                    <button onClick={() => setStep('input')} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg font-medium">取消</button>
                    <button onClick={handleCommit} className="px-6 py-2 bg-primary text-white rounded-lg font-bold shadow-lg shadow-primary/20 hover:bg-emerald-600">
                        确认导入 ({stagedAssets.length} 项)
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-6 py-3">状态</th>
                            <th className="px-6 py-3">资产名称</th>
                            <th className="px-6 py-3">代码</th>
                            <th className="px-6 py-3">市值</th>
                            <th className="px-6 py-3">分类</th>
                            <th className="px-6 py-3">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {stagedAssets.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-6 py-3">
                                    {item.status === 'new' ? (
                                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">新增</span>
                                    ) : (
                                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">更新</span>
                                    )}
                                </td>
                                <td className="px-6 py-3 font-medium text-slate-800">{item.name}</td>
                                <td className="px-6 py-3 font-mono text-sm text-slate-500">{item.code || '-'}</td>
                                <td className="px-6 py-3 font-mono text-slate-800">¥{item.value.toFixed(2)}</td>
                                <td className="px-6 py-3">
                                    <select 
                                        className="text-sm border border-slate-300 bg-white rounded-lg py-1 px-2 focus:ring-primary focus:border-primary"
                                        value={item.categoryId || 'null'}
                                        onChange={(e) => updateStagedCategory(idx, e.target.value)}
                                    >
                                        <option value="null">未分类</option>
                                        {state.categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="px-6 py-3">
                                    <button onClick={() => removeStaged(idx)} className="text-slate-400 hover:text-red-500">
                                        <span className="material-icons-round text-lg">close</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}
    </div>
  );
};