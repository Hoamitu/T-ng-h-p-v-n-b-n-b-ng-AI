import React from 'react';
import { CheckCircle, FileText, Sparkles, XCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  status: 'uploading' | 'analyzing' | 'completed' | 'error';
}

const ProcessingModal: React.FC<Props> = ({ isOpen, status }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 transition-all duration-300 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl shadow-blue-900/20 p-10 max-w-md w-full mx-4 transform transition-all scale-100 animate-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center text-center">
          
          {status === 'uploading' && (
            <>
              <div className="relative">
                <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
                <div className="relative w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                  <FileText className="w-10 h-10 text-blue-600 animate-pulse" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Đang tải tài liệu...</h3>
              <p className="text-slate-500">Hệ thống đang tiếp nhận tệp tin của bạn.</p>
            </>
          )}

          {status === 'analyzing' && (
            <>
              <div className="relative w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6">
                 <div className="absolute inset-0 border-4 border-amber-100 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                 <Sparkles className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Gemini đang xử lý...</h3>
              <p className="text-slate-500 mb-6">Đang đọc nội dung, trích xuất số hiệu và tóm tắt chỉ đạo quan trọng.</p>
              
              <div className="w-full space-y-2">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 animate-progress-indeterminate rounded-full"></div>
                  </div>
                  <p className="text-xs text-slate-400 font-medium">Công nghệ AI đang hoạt động</p>
              </div>
            </>
          )}

          {status === 'completed' && (
            <>
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-300">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Hoàn tất!</h3>
              <p className="text-slate-500">Dữ liệu đã được trích xuất và cập nhật thành công.</p>
            </>
          )}

           {status === 'error' && (
            <>
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Đã xảy ra lỗi</h3>
              <p className="text-slate-500">Không thể xử lý tài liệu. Vui lòng thử lại.</p>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default ProcessingModal;