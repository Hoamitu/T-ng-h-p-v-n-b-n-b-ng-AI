import React, { useState, useMemo } from 'react';
import { DocumentData } from '../types';
import { Download, ExternalLink, Trash2, Search, Calendar, X, Filter, FileText, Clock, User, Building2, AlignLeft, Zap } from 'lucide-react';

// Declare global XLSX
declare global {
  interface Window {
    XLSX: any;
  }
}

interface Props {
  documents: DocumentData[];
  onDelete: (id: string) => void;
}

const DocumentTable: React.FC<Props> = ({ documents, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Filter logic
  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        (doc.symbolNumber?.toLowerCase() || '').includes(term) ||
        (doc.summary?.toLowerCase() || '').includes(term) ||
        (doc.directive?.toLowerCase() || '').includes(term) ||
        (doc.advisoryUnit?.toLowerCase() || '').includes(term) ||
        (doc.follower?.toLowerCase() || '').includes(term) ||
        (doc.docType?.toLowerCase() || '').includes(term) ||
        (doc.deadline?.toLowerCase() || '').includes(term);

      let matchesDate = true;
      if (filterDate) {
        if (doc.issueDate && doc.issueDate.includes('/')) {
           const parts = doc.issueDate.split('/');
           if (parts.length === 3) {
             const formattedDocDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`; 
             matchesDate = formattedDocDate === filterDate;
           } else {
             matchesDate = false;
           }
        } else {
           matchesDate = false;
        }
      }

      return matchesSearch && matchesDate;
    });
  }, [documents, searchTerm, filterDate]);

  const handleExportExcel = () => {
    if (!window.XLSX) {
      alert("Thư viện Excel chưa tải xong, vui lòng thử lại sau giây lát.");
      return;
    }

    const headers = ["TT", "Loại văn bản", "Số VB/ Ngày ban hành", "Trích yếu văn bản", "Nội dung yêu cầu", "Đơn vị tham mưu", "Thời hạn hoàn thành", "Người theo dõi"];
    
    // Map data for Excel
    const data = filteredDocuments.map((doc, index) => [
        index + 1,
        doc.docType || '',
        `${doc.symbolNumber || ''}, ${doc.issueDate || ''}`,
        doc.summary || '',
        doc.directive || '',
        doc.advisoryUnit || '',
        doc.deadline || '',
        doc.follower || ''
    ]);

    // Combine headers and data
    const wsData = [headers, ...data];

    // Create workbook and worksheet
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.aoa_to_sheet(wsData);

    // Adjust column widths (Optional but nice)
    const wscols = [
      { wch: 5 },  // TT
      { wch: 15 }, // Loai VB
      { wch: 25 }, // So/Ngay
      { wch: 40 }, // Trich yeu
      { wch: 40 }, // Noi dung
      { wch: 20 }, // Don vi
      { wch: 15 }, // Han
      { wch: 15 }  // Theo doi
    ];
    ws['!cols'] = wscols;

    window.XLSX.utils.book_append_sheet(wb, ws, "Danh sách văn bản");

    // Generate and download
    window.XLSX.writeFile(wb, "tong_hop_van_ban.xlsx");
  };

  const copyToClipboard = () => {
     const headers = ["TT", "Loại văn bản", "Số VB/ Ngày ban hành", "Trích yếu văn bản", "Nội dung yêu cầu", "Đơn vị tham mưu", "Thời hạn hoàn thành", "Người theo dõi"];
     const tsvContent = [
        headers.join("\t"),
        ...filteredDocuments.map((doc, index) => [
          index + 1,
          doc.docType || '',
          `${doc.symbolNumber || ''}, ${doc.issueDate || ''}`,
          doc.summary || '',
          doc.directive || '',
          doc.advisoryUnit || '',
          doc.deadline || '',
          doc.follower || ''
        ].join("\t"))
      ].join("\n");
      
      navigator.clipboard.writeText(tsvContent).then(() => {
          alert(`Đã sao chép ${filteredDocuments.length} dòng dữ liệu! Bạn có thể dán (Ctrl+V) trực tiếp vào Google Sheets.`);
      });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 overflow-hidden flex flex-col h-full transition-all">
      
      {/* Toolbar */}
      <div className="p-5 border-b border-slate-100 bg-white space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Danh sách Văn bản
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">Quản lý và theo dõi các văn bản đã xử lý</p>
          </div>
          
          <div className="flex items-center gap-2">
             <button 
                onClick={copyToClipboard}
                className="inline-flex items-center px-3.5 py-2 border border-slate-200 shadow-sm text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 hover:text-primary hover:border-primary/30 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary"
            >
                <ExternalLink className="w-4 h-4 mr-2 text-emerald-600" />
                Sao chép
            </button>
            <button 
                onClick={handleExportExcel}
                className="inline-flex items-center px-3.5 py-2 border border-transparent shadow-md shadow-blue-900/10 text-sm font-medium rounded-lg text-white bg-primary hover:bg-blue-800 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary"
            >
                <Download className="w-4 h-4 mr-2" />
                Xuất Excel
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-center bg-slate-50 p-1 rounded-xl border border-slate-100">
            <div className="relative flex-1 w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-10 py-2 border-none rounded-lg leading-5 bg-white shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm text-slate-700"
                    placeholder="Tìm kiếm (Số hiệu, trích yếu, đơn vị...)"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button onClick={() => setSearchTerm('')} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                        <X className="h-3 w-3" />
                    </button>
                )}
            </div>
            
            <div className="relative w-full sm:w-auto">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-slate-400" />
                </div>
                <input 
                    type="date" 
                    className="block w-full pl-10 pr-8 py-2 border-none rounded-lg leading-5 bg-white shadow-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                />
                 {filterDate && (
                    <button onClick={() => setFilterDate('')} className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-slate-600 h-full">
                        <X className="h-3 w-3" />
                    </button>
                )}
            </div>

            {(searchTerm || filterDate) && (
              <div className="px-3 text-xs font-medium text-slate-500 whitespace-nowrap">
                 Kết quả: <span className="text-primary">{filteredDocuments.length}</span>
              </div>
            )}
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar flex-1">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 sticky top-0 z-10">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-12">TT</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-28">Loại văn bản</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-36">Số VB/ Ngày ban hành</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[200px]">
                <div className="flex items-center gap-1"><AlignLeft className="w-3 h-3" /> Trích yếu văn bản</div>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[200px]">
                <div className="flex items-center gap-1"><Zap className="w-3 h-3" /> Nội dung yêu cầu</div>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-32">
                <div className="flex items-center gap-1"><Building2 className="w-3 h-3" /> Đơn vị tham mưu</div>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-28">
                <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> Thời hạn hoàn thành</div>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-32">
                 <div className="flex items-center gap-1"><User className="w-3 h-3" /> Người theo dõi</div>
              </th>
              <th scope="col" className="relative px-4 py-3"><span className="sr-only">Xóa</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((doc, index) => (
                <tr key={doc.id} className="hover:bg-blue-50/50 transition-colors group">
                  <td className="px-4 py-4 whitespace-nowrap text-xs font-medium text-slate-400 text-center">{index + 1}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 inline-flex text-xs font-semibold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {doc.docType}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-slate-700">{doc.symbolNumber}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{doc.issueDate}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-slate-700 font-medium line-clamp-3 leading-relaxed" title={doc.summary}>
                      {doc.summary}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-slate-600 line-clamp-3 leading-relaxed bg-yellow-50/50 p-2 rounded-lg border border-yellow-100/50" title={doc.directive}>
                      {doc.directive}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-700 font-medium">
                     {doc.advisoryUnit}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                     <span className={`text-xs font-semibold px-2 py-1 rounded-full ${doc.deadline === 'Không có' ? 'bg-slate-100 text-slate-500' : 'bg-red-50 text-red-600'}`}>
                        {doc.deadline}
                     </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-700">
                      <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600 border border-white shadow-sm">
                              {(doc.follower || 'U').charAt(0).toUpperCase()}
                          </div>
                          <span className="truncate max-w-[100px]">{doc.follower}</span>
                      </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                        onClick={() => onDelete(doc.id)} 
                        className="text-slate-300 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Xóa văn bản"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-6 py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-3">
                        <div className="bg-slate-50 p-4 rounded-full">
                             <Filter className="w-8 h-8 text-slate-300" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-600">Không tìm thấy văn bản nào</p>
                            <p className="text-xs text-slate-400 mt-1">Thử thay đổi từ khóa hoặc bộ lọc ngày</p>
                        </div>
                        {(searchTerm || filterDate) && (
                            <button 
                                onClick={() => {setSearchTerm(''); setFilterDate('');}}
                                className="mt-2 text-primary font-medium hover:underline text-xs"
                            >
                                Xóa bộ lọc tìm kiếm
                            </button>
                        )}
                    </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DocumentTable;