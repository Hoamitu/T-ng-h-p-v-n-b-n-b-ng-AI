
export interface DocumentData {
  id: string;
  fileName: string;
  uploadDate: string;
  processingStatus: 'pending' | 'processing' | 'completed' | 'error';
  
  // Manual Inputs
  advisoryUnit: string; // Renamed from assignedUnit
  follower: string;
  manualDeadline?: string; // User overrides deadline
  manualDirective?: string; // User adds specific directive

  // AI Extracted Data
  docType?: string;
  symbolNumber?: string;
  issueDate?: string;
  summary?: string; // Trích yếu văn bản (V/v ...)
  directive?: string; // Nội dung chỉ đạo (Tóm tắt < 100 từ)
  deadline?: string;
  
  rawText?: string; // Debugging/Verification
  syncedToSheets?: boolean;
}

export interface ExtractedInfo {
  docType: string;
  symbolNumber: string;
  issueDate: string;
  summary: string;
  directive: string;
  deadline: string;
}

export enum ProcessingStage {
  IDLE,
  UPLOADING,
  ANALYZING,
  DONE
}
