import React, { useRef, useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

export const Settings = () => {
  const { state, importData, resetData } = usePortfolio();
  const fileRef = useRef<HTMLInputElement>(null);
  
  // UI State for Modal and Toast
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: 'import' | 'reset';
    importPayload?: any;
  }>({
    isOpen: false,
    title: '',
    message: '',
    actionType: 'reset'
  });

  const [toast, setToast] = useState<{show: boolean, message: string, type: 'success' | 'error'}>({
    show: false,
    message: '',
    type: 'success'
  });

  // Auto-hide toast
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast(prev => ({...prev, show: false})), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `investpro_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("导出成功");
  };

  const handleImportClick = () => {
    fileRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.assets && json.categories && typeof json.totalTargetValue === 'number') {
           // Open confirmation modal instead of window.confirm
           setModalConfig({
             isOpen: true,
             title: '确认导入数据',
             message: '这将覆盖您当前的投资组合数据，此操作无法撤销。确定要继续吗？',
             actionType: 'import',
             importPayload: json
           });
        } else {
            showToast("文件格式无效，请检查 JSON 内容。", 'error');
        }
      } catch (err) {
        showToast("JSON 解析失败。", 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset input
  };

  const handleResetClick = () => {
      setModalConfig({
        isOpen: true,
        title: '确认重置应用',
        message: '确定要删除所有数据并重置为默认状态吗？此操作无法撤销。',
        actionType: 'reset'
      });
  }

  const handleConfirmAction = () => {
    if (modalConfig.actionType === 'import' && modalConfig.importPayload) {
      importData(modalConfig.importPayload);
      showToast("数据恢复成功。");
    } else if (modalConfig.actionType === 'reset') {
      resetData();
      showToast("应用已重置。");
    }
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 relative">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 transition-all transform duration-300 ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
        }`}>
           <span className="material-icons-round">{toast.type === 'success' ? 'check_circle' : 'error'}</span>
           <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 space-y-4">
                <div className="flex items-center gap-3 text-slate-800">
                    <span className="material-icons-round text-amber-500 text-2xl">warning</span>
                    <h3 className="font-bold text-lg">{modalConfig.title}</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {modalConfig.message}
                </p>
                <div className="flex justify-end gap-3 pt-2">
                    <button 
                      onClick={() => setModalConfig(prev => ({...prev, isOpen: false}))}
                      className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
                    >
                      取消
                    </button>
                    <button 
                      onClick={handleConfirmAction}
                      className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-primary/20"
                    >
                      确认
                    </button>
                </div>
            </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-slate-800">数据与设置</h2>
        <p className="text-slate-500">管理您的本地数据。</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          
          <div className="p-6 flex items-center justify-between">
              <div>
                  <h3 className="font-bold text-slate-800">导出数据</h3>
                  <p className="text-sm text-slate-500">下载投资组合的 JSON 备份文件。</p>
              </div>
              <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors">
                  <span className="material-icons-round text-sm">download</span> 导出
              </button>
          </div>

          <div className="p-6 flex items-center justify-between">
              <div>
                  <h3 className="font-bold text-slate-800">导入数据</h3>
                  <p className="text-sm text-slate-500">从 JSON 备份文件恢复数据。</p>
              </div>
              <input type="file" ref={fileRef} className="hidden" accept=".json" onChange={handleFileChange} />
              <button onClick={handleImportClick} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors">
                  <span className="material-icons-round text-sm">upload</span> 导入
              </button>
          </div>

          <div className="p-6 flex items-center justify-between bg-red-50/50">
              <div>
                  <h3 className="font-bold text-red-700">重置应用</h3>
                  <p className="text-sm text-red-500">清空所有数据并恢复默认状态。</p>
              </div>
              <button onClick={handleResetClick} className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-medium rounded-lg transition-colors">
                  <span className="material-icons-round text-sm">delete_forever</span> 重置
              </button>
          </div>

      </div>

      <div className="text-center text-sm text-slate-400">
          <p>InvestPro 使用本地存储 (Local Storage)。除 AI 处理外，您的数据不会上传到任何服务器。</p>
      </div>
    </div>
  );
};