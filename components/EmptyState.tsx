import React from 'react';
import { FileStack, UploadCloud } from 'lucide-react';

const EmptyState: React.FC = () => {
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm flex flex-col items-center justify-center">
      <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-inner">
        <FileStack className="w-10 h-10 text-indigo-500" />
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-2">Chưa có dữ liệu văn bản</h3>
      <p className="text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
        Hệ thống chưa ghi nhận văn bản nào. Hãy tải lên tài liệu ở bảng điều khiển phía trên để bắt đầu trích xuất và tổng hợp.
      </p>
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full">
        <UploadCloud className="w-3 h-3" />
        Sẵn sàng xử lý PDF, DOCX, Images
      </div>
    </div>
  );
};

export default EmptyState;