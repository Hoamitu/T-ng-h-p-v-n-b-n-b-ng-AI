import React, { useState, useEffect } from 'react';
import { Upload, Plus, FileUp, AlertCircle, CalendarClock, Building, User, Check, FileText, MessageSquarePlus } from 'lucide-react';
import Header from './components/Header';
import DocumentTable from './components/DocumentTable';
import EmptyState from './components/EmptyState';
import ProcessingModal from './components/ProcessingModal';
import SheetConfigModal from './components/SheetConfigModal';
import { analyzeDocumentWithGemini } from './services/geminiService';
import { appendRowToSheet } from './services/sheetService';
import { DocumentData, ProcessingStage } from './types';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>(ProcessingStage.IDLE);
  
  // Form State
  const [file, setFile] = useState<File | null>(null);
  const [advisoryUnit, setAdvisoryUnit] = useState(''); // Renamed from assignedUnit
  const [follower, setFollower] = useState('');
  const [manualDeadline, setManualDeadline] = useState('');
  const [manualDirective, setManualDirective] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sheets Config State
  const [showSettings, setShowSettings] = useState(false);
  const [sheetClientId, setSheetClientId] = useState('');
  const [sheetId, setSheetId] = useState('');
  const [isSheetConnected, setIsSheetConnected] = useState(false);

  useEffect(() => {
    const savedClientId = localStorage.getItem('google_client_id');
    const savedSheetId = localStorage.getItem('google_sheet_id');
    if (savedClientId && savedSheetId) {
        setSheetClientId(savedClientId);
        setSheetId(savedSheetId);
        setIsSheetConnected(true);
    }
  }, []);

  const handleConfigSave = (clientId: string, spreadsheetId: string, connected: boolean) => {
      setSheetClientId(clientId);
      setSheetId(spreadsheetId);
      setIsSheetConnected(connected);
      localStorage.setItem('google_client_id', clientId);
      localStorage.setItem('google_sheet_id', spreadsheetId);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg(null);
    }
  };

  const handleDelete = (id: string) => {
      setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation logic
    const missingFields = [];
    if (!file) missingFields.push("Tài liệu đính kèm");
    if (!advisoryUnit.trim()) missingFields.push("Đơn vị tham mưu");
    if (!follower.trim()) missingFields.push("Người theo dõi");

    if (missingFields.length > 0) {
        setErrorMsg(`Vui lòng bổ sung: ${missingFields.join(', ')}.`);
        return;
    }

    try {
      setProcessingStage(ProcessingStage.UPLOADING);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setProcessingStage(ProcessingStage.ANALYZING);
      
      // Pass the manual directive to Gemini so it can merge it intelligently
      const extractedData = await analyzeDocumentWithGemini(file!, manualDirective);

      const finalDeadline = manualDeadline || extractedData.deadline || "Không có";
      
      // Formatted according to requirements: "Symbol, Date" (e.g. "301-CV/BNCTU, 29/10/2025")
      const symbolAndDate = `${extractedData.symbolNumber}, ${extractedData.issueDate}`;
      
      // The 'directive' field from Gemini now contains the merged, logical sentence
      const finalDirective = extractedData.directive;

      const newDoc: DocumentData = {
        id: Date.now().toString(),
        fileName: file!.name,
        uploadDate: new Date().toLocaleDateString('vi-VN'),
        processingStatus: 'completed',
        advisoryUnit: advisoryUnit,
        follower,
        manualDeadline,
        manualDirective,
        docType: extractedData.docType,
        symbolNumber: extractedData.symbolNumber,
        issueDate: extractedData.issueDate,
        summary: extractedData.summary,
        directive: finalDirective,
        deadline: finalDeadline,
      };

      if (isSheetConnected && sheetId) {
          try {
             const rowData = [
                 (documents.length + 1).toString(),
                 newDoc.docType || '',
                 symbolAndDate,
                 newDoc.summary || '',
                 newDoc.directive || '',
                 newDoc.advisoryUnit,
                 newDoc.deadline || '',
                 newDoc.follower
             ];
             await appendRowToSheet(sheetId, rowData);
             newDoc.syncedToSheets = true;
          } catch (sheetErr) {
              console.error("Failed to sync to sheet", sheetErr);
              newDoc.syncedToSheets = false;
          }
      }

      setDocuments(prev => [newDoc, ...prev]);
      
      setProcessingStage(ProcessingStage.DONE);
      setTimeout(() => {
          setProcessingStage(ProcessingStage.IDLE);
          setFile(null);
          setAdvisoryUnit('');
          setFollower('');
          setManualDeadline('');
          setManualDirective('');
      }, 1500);

    } catch (error) {
      console.error(error);
      setErrorMsg("Có lỗi xảy ra khi phân tích tài liệu. Vui lòng thử lại.");
      setProcessingStage(ProcessingStage.IDLE);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 selection:bg-primary/20">
      <Header onOpenSettings={() => setShowSettings(true)} isConnected={isSheetConnected} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileUp className="w-5 h-5 text-primary" />
                    Xử lý Văn bản Mới
                </h2>
                <p className="text-sm text-slate-500 mt-1 ml-7">Tải lên và tự động trích xuất thông tin</p>
            </div>

            <div className="p-6">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left: File Upload */}
                    <div className="lg:col-span-4">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Tài liệu đính kèm <span className="text-red-500">*</span></label>
                        <div className={`
                            group relative h-64 rounded-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden
                            ${file 
                                ? 'border-primary bg-blue-50/50' 
                                : 'border-dashed border-slate-300 hover:border-primary hover:bg-slate-50'
                            }
                        `}>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                                {!file ? (
                                    <>
                                        <div className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <Upload className="w-7 h-7 text-primary" />
                                        </div>
                                        <label htmlFor="file-upload" className="relative cursor-pointer font-medium text-primary hover:text-blue-700 focus-within:outline-none">
                                            <span className="text-lg">Chọn tập tin</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.png,.jpeg" />
                                        </label>
                                        <p className="text-xs text-slate-400 mt-2">Hỗ trợ PDF, DOC, DOCX, Images</p>
                                        <p className="text-[10px] text-slate-300 mt-1">Tối đa 10MB</p>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                                         <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center mb-3">
                                            <FileText className="w-8 h-8 text-primary" />
                                         </div>
                                         <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{file.name}</p>
                                         <p className="text-xs text-slate-500 mb-3">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                         <button 
                                            type="button" 
                                            onClick={(e) => { e.preventDefault(); setFile(null); }} 
                                            className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-red-500 hover:bg-red-50 hover:border-red-200 transition-colors"
                                        >
                                            Thay đổi file
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Meta Form */}
                    <div className="lg:col-span-8 flex flex-col justify-between">
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label htmlFor="unit" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                        <div className="flex items-center gap-1.5"><Building className="w-4 h-4 text-slate-400" /> Đơn vị tham mưu <span className="text-red-500">*</span></div>
                                    </label>
                                    <input
                                        type="text"
                                        id="unit"
                                        value={advisoryUnit}
                                        onChange={(e) => setAdvisoryUnit(e.target.value)}
                                        className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-2.5 border transition-colors"
                                        placeholder="VD: Văn phòng Đảng ủy"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="follower" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                        <div className="flex items-center gap-1.5"><User className="w-4 h-4 text-slate-400" /> Người theo dõi <span className="text-red-500">*</span></div>
                                    </label>
                                    <input
                                        type="text"
                                        id="follower"
                                        value={follower}
                                        onChange={(e) => setFollower(e.target.value)}
                                        className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-2.5 border transition-colors"
                                        placeholder="VD: Minh Thử"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="manualDirective" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    <div className="flex items-center gap-1.5">
                                        <MessageSquarePlus className="w-4 h-4 text-slate-400" /> 
                                        Nội dung yêu cầu <span className="text-slate-400 font-normal text-xs ml-1">(Bổ sung thêm cho nội dung AI)</span>
                                    </div>
                                </label>
                                <textarea
                                    id="manualDirective"
                                    value={manualDirective}
                                    onChange={(e) => setManualDirective(e.target.value)}
                                    className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-2.5 border transition-colors h-20 resize-none"
                                    placeholder="Nhập nội dung chỉ đạo cụ thể (AI sẽ tự động kết hợp nội dung này với văn bản thành 1 câu hoàn chỉnh)..."
                                />
                            </div>
                            
                            <div>
                                <label htmlFor="deadline" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    <div className="flex items-center gap-1.5">
                                        <CalendarClock className="w-4 h-4 text-slate-400" /> 
                                        Thời hạn giao <span className="text-slate-400 font-normal text-xs ml-1">(Nếu văn bản không có)</span>
                                    </div>
                                </label>
                                <input
                                    type="text"
                                    id="deadline"
                                    value={manualDeadline}
                                    onChange={(e) => setManualDeadline(e.target.value)}
                                    className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-2.5 border transition-colors"
                                    placeholder="VD: 30/12/2025 (Để trống nếu muốn AI tự tìm)"
                                />
                            </div>
                        </div>
                        
                        {/* Footer Actions */}
                        <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-100">
                             <div className="flex items-center gap-2 text-sm text-slate-500">
                                {isSheetConnected ? (
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-700 border border-green-100">
                                        <span className="relative flex h-2 w-2">
                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                        </span>
                                        <span className="font-medium">Đã kết nối Google Sheet</span>
                                    </div>
                                ) : (
                                    <span className="text-xs italic text-slate-400">Chưa kết nối Google Sheets</span>
                                )}
                             </div>

                            <button
                                type="submit"
                                disabled={processingStage !== ProcessingStage.IDLE}
                                className={`
                                    relative inline-flex items-center px-8 py-3 border border-transparent text-sm font-bold rounded-xl text-white shadow-lg shadow-blue-900/20
                                    ${processingStage !== ProcessingStage.IDLE 
                                        ? 'bg-slate-400 cursor-not-allowed' 
                                        : 'bg-gradient-to-r from-primary to-blue-700 hover:from-blue-800 hover:to-primary hover:shadow-blue-900/30 hover:-translate-y-0.5'
                                    }
                                    transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary
                                `}
                            >
                                {processingStage === ProcessingStage.IDLE ? (
                                    <>
                                        <Plus className="w-5 h-5 mr-2" />
                                        Phân tích & Cập nhật
                                    </>
                                ) : (
                                    <div className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        {processingStage === ProcessingStage.UPLOADING ? 'Đang tải lên...' : 'Đang trích xuất...'}
                                    </div>
                                )}
                            </button>
                        </div>
                        
                        {errorMsg && (
                            <div className="mt-3 flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 animate-in fade-in slide-in-from-top-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {errorMsg}
                            </div>
                        )}
                    </div>
                </form>
            </div>
        </div>

        {/* Table Section */}
        <div className="pb-12">
             {documents.length > 0 ? (
                 <DocumentTable documents={documents} onDelete={handleDelete} />
             ) : (
                 <EmptyState />
             )}
        </div>

      </main>

      <ProcessingModal 
        isOpen={processingStage !== ProcessingStage.IDLE} 
        status={
            processingStage === ProcessingStage.UPLOADING ? 'uploading' : 
            processingStage === ProcessingStage.ANALYZING ? 'analyzing' : 
            processingStage === ProcessingStage.DONE ? 'completed' : 'error'
        } 
      />

      <SheetConfigModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onConfigSave={handleConfigSave}
        currentClientId={sheetClientId}
        currentSpreadsheetId={sheetId}
        isConnected={isSheetConnected}
      />
    </div>
  );
};

export default App;