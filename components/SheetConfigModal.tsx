import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle, X, AlertTriangle, LogIn } from 'lucide-react';
import { initSheetService, initTokenClient, requestAccessToken } from '../services/sheetService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfigSave: (clientId: string, spreadsheetId: string, isConnected: boolean) => void;
  currentClientId: string;
  currentSpreadsheetId: string;
  isConnected: boolean;
}

const SheetConfigModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onConfigSave, 
  currentClientId, 
  currentSpreadsheetId,
  isConnected 
}) => {
  const [clientId, setClientId] = useState(currentClientId);
  const [spreadsheetId, setSpreadsheetId] = useState(currentSpreadsheetId);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isConnected) setStatus('connected');
  }, [isConnected]);

  const handleConnect = async () => {
    if (!clientId || !spreadsheetId) {
      setErrorMsg("Vui lòng nhập Client ID và Spreadsheet ID");
      return;
    }
    
    try {
      setStatus('connecting');
      await initSheetService();
      const tClient = initTokenClient(clientId, () => {});
      await requestAccessToken(tClient);
      setStatus('connected');
      onConfigSave(clientId, spreadsheetId, true);
      setErrorMsg('');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || "Không thể kết nối. Kiểm tra Client ID và cấu hình Console.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden transform transition-all animate-in slide-in-from-bottom-4">
        <div className="bg-slate-800 px-6 py-5 flex justify-between items-center">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" /> Cấu hình Google Sheets
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm text-blue-800">
            <p className="font-medium">Lưu ý cấu hình:</p>
            <p className="mt-1 text-blue-700/80">Nhập <strong>Client ID</strong> và <strong>Spreadsheet ID</strong> để cho phép ứng dụng ghi dữ liệu trực tiếp vào bảng tính của bạn.</p>
          </div>

          <div className="space-y-4">
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Google Client ID</label>
                <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-3 py-2.5 border"
                placeholder="...apps.googleusercontent.com"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Spreadsheet ID</label>
                <input
                type="text"
                value={spreadsheetId}
                onChange={(e) => setSpreadsheetId(e.target.value)}
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-3 py-2.5 border"
                placeholder="Ví dụ: 1BxiMVs0XRA5nFMdKvBdBZjgmUWq..."
                />
                <p className="mt-1.5 text-xs text-slate-400">ID nằm giữa /d/ và /edit trong đường dẫn URL của bảng tính.</p>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-4 h-4" /> {errorMsg}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              onClick={handleConnect}
              disabled={status === 'connecting'}
              className={`flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white rounded-lg shadow-md
                ${status === 'connected' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-primary hover:bg-blue-800'}
                disabled:opacity-70 disabled:cursor-not-allowed transition-all
              `}
            >
              {status === 'connecting' && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {status === 'connected' ? (
                <> <CheckCircle className="w-4 h-4" /> Đã kết nối </>
              ) : (
                <> <LogIn className="w-4 h-4" /> Kết nối ngay </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SheetConfigModal;