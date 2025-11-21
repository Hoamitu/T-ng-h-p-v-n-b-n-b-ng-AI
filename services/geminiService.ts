import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedInfo } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert file to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeDocumentWithGemini = async (
  file: File,
  manualDirective?: string
): Promise<ExtractedInfo> => {
  
  const modelId = "gemini-2.5-flash"; 
  const filePart = await fileToGenerativePart(file);

  const systemInstruction = `
    Bạn là một Chuyên viên Văn thư Tổng hợp chuyên nghiệp. Nhiệm vụ của bạn là trích xuất thông tin từ văn bản hành chính và biên tập nội dung chỉ đạo.

    NGUYÊN TẮC QUAN TRỌNG:
    1. Ngôn ngữ: Tiếng Việt hành chính, trang trọng, súc tích, chuẩn mực.
    2. CẤM TUYỆT ĐỐI: Không được sử dụng các cụm từ như "(AI Tóm tắt:)", "Theo tài liệu", "Dựa trên văn bản", "Kết hợp yêu cầu". Chỉ trả về nội dung thuần túy.
    3. Tính logic: Các câu văn phải liền mạch, đúng ngữ pháp.

    Hãy phân tích tài liệu và trả về JSON theo cấu trúc sau:

    1. docType: Loại văn bản (Công văn, Quyết định, Kế hoạch, Thông báo...).
    2. symbolNumber: Số ký hiệu. Bắt buộc định dạng: [Số]-[Viết tắt]/[Cơ quan] (VD: 95-CV/VPTU). Nếu văn bản thiếu dấu gạch ngang hoặc viết liền, hãy tự động sửa lại cho đúng chuẩn.
    3. issueDate: Ngày ban hành (DD/MM/YYYY).
    4. summary: Trích yếu văn bản.
       - Yêu cầu: Là nội dung cốt lõi, khái quát nhất của văn bản (thường là dòng trích yếu "V/v..." dưới số ký hiệu). 
       - Viết ngắn gọn, không đi sâu vào chi tiết triển khai.
    5. directive: Nội dung yêu cầu/chỉ đạo.
       - TRƯỜNG HỢP CÓ "Nội dung yêu cầu bổ sung" (người dùng nhập: "${manualDirective || ''}"):
         + Coi đây là mệnh lệnh chủ chốt.
         + Hãy hòa trộn nội dung này với bối cảnh cụ thể trong văn bản để tạo thành một câu chỉ đạo hoàn chỉnh, logic.
         + Ví dụ: Người dùng nhập "Đ/c Thử tham mưu", Văn bản về "Báo cáo tổng kết". -> Kết quả: "Đ/c Thử nghiên cứu, tham mưu xây dựng dự thảo Báo cáo tổng kết theo quy định."
       - TRƯỜNG HỢP KHÔNG CÓ nội dung bổ sung:
         + Tóm tắt chỉ đạo quan trọng nhất hoặc nhiệm vụ cụ thể được giao trong văn bản.
         + Giới hạn dưới 100 từ.
    6. deadline: Thời hạn hoàn thành (Trích xuất từ văn bản. Định dạng DD/MM/YYYY hoặc ghi cụ thể thời gian. Nếu không có, để trống hoặc ghi "Không có").

    Định dạng JSON đầu ra:
    {
      "docType": "string",
      "symbolNumber": "string",
      "issueDate": "string",
      "summary": "string",
      "directive": "string",
      "deadline": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            docType: { type: Type.STRING },
            symbolNumber: { type: Type.STRING },
            issueDate: { type: Type.STRING },
            summary: { type: Type.STRING },
            directive: { type: Type.STRING },
            deadline: { type: Type.STRING },
          },
          required: ["docType", "symbolNumber", "summary", "directive"],
        }
      },
      contents: {
        parts: [
            filePart,
            { text: `Phân tích văn bản này.${manualDirective ? ` KẾT HỢP VỚI YÊU CẦU CỤ THỂ TỪ NGƯỜI DÙNG LÀ: "${manualDirective}". Hãy viết lại trường 'directive' sao cho nội dung người dùng nhập hòa quyện vào nội dung văn bản một cách tự nhiên nhất.` : ''}` }
        ]
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const result = JSON.parse(text) as ExtractedInfo;

    // Post-processing: Force insert hyphen if missing in symbol number (e.g. 301CV/BNCTU -> 301-CV/BNCTU)
    if (result.symbolNumber) {
      // Check if format is like NumberLetters/Letters (missing hyphen)
      const missingHyphenRegex = /^(\d+)([a-zA-Z]+)(\/)/;
      if (missingHyphenRegex.test(result.symbolNumber)) {
          result.symbolNumber = result.symbolNumber.replace(missingHyphenRegex, '$1-$2$3');
      }
    }

    return result;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};