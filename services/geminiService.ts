
import { GoogleGenAI, Type } from "@google/genai";
import { LessonPlanConfig, GameConfig, QuizQuestion, SlidePage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_TEXT = 'gemini-2.5-flash';
const MODEL_IMAGE = 'gemini-2.5-flash-image';

// 1. Soạn KHBD 5512
export const generate5512Lesson = async (config: LessonPlanConfig): Promise<string> => {
  const prompt = `
    Đóng vai một giáo viên giỏi. Hãy soạn Kế hoạch bài dạy (Giáo án) theo công văn 5512 của Bộ GD&ĐT Việt Nam.
    
    Thông tin bài học:
    - Chủ đề: ${config.topic}
    - Lớp: ${config.grade}
    - Thời lượng: ${config.duration}
    - Mục tiêu: ${config.objectives}

    Yêu cầu output Markdown chi tiết:
    # TÊN BÀI DẠY: ${config.topic}
    ## I. MỤC TIÊU
    1. Kiến thức
    2. Năng lực
    3. Phẩm chất
    ## II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
    ## III. TIẾN TRÌNH DẠY HỌC
    1. Hoạt động 1: Xác định vấn đề (Mở đầu)
    2. Hoạt động 2: Hình thành kiến thức mới
    3. Hoạt động 3: Luyện tập
    4. Hoạt động 4: Vận dụng
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
    });
    return response.text || "Lỗi tạo giáo án.";
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// 2. Tạo Slide Bài Giảng (Strictly CV 5512 structure)
export const generateSlides = async (config: LessonPlanConfig): Promise<SlidePage[]> => {
  const prompt = `
    Tạo nội dung bài giảng điện tử (PowerPoint) tuân thủ chặt chẽ cấu trúc Công văn 5512 (Phụ lục 4) cho bài: "${config.topic}" - Lớp ${config.grade}.
    
    Yêu cầu cấu trúc output JSON (Mảng các object):
    Phải chia thành 4 hoạt động chính:
    1. Hoạt động 1: Mở đầu (Khởi động)
    2. Hoạt động 2: Hình thành kiến thức mới (Chia nhỏ thành 2-3 slide)
    3. Hoạt động 3: Luyện tập (BẮT BUỘC có 1-2 slide dạng câu hỏi trắc nghiệm tương tác)
    4. Hoạt động 4: Vận dụng

    Mỗi slide gồm:
    - activity: Tên hoạt động (VD: "Hoạt động 1: Mở đầu")
    - type: 'content' hoặc 'interaction' (dùng cho câu hỏi trắc nghiệm)
    - title: Tiêu đề slide ngắn gọn
    - content: Mảng các ý chính (Array of strings)
    - imageKeyword: Từ khóa mô tả hình ảnh minh họa bằng Tiếng Việt (Ngắn gọn, rõ ràng)
    - interactionData: (Chỉ dùng khi type='interaction') Object gồm { question: string, options: string[], correctAnswer: string }
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              activity: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['content', 'interaction'] },
              title: { type: Type.STRING },
              content: { type: Type.ARRAY, items: { type: Type.STRING } },
              imageKeyword: { type: Type.STRING },
              interactionData: {
                  type: Type.OBJECT,
                  properties: {
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING }
                  }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error(error);
    return [];
  }
};

// 3. Ma trận đề kiểm tra (7991)
export const generateTestMatrix = async (config: LessonPlanConfig): Promise<string> => {
    const prompt = `
      Tạo ma trận đề kiểm tra đánh giá định kỳ theo thông tư 22 và công văn hướng dẫn.
      Chủ đề: ${config.topic}. Lớp: ${config.grade}.
      
      Hãy tạo bảng Markdown gồm các cột: Mức độ (Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao), Nội dung kiến thức, Số câu, Số điểm.
      Sau đó đề xuất 5 câu hỏi trắc nghiệm minh họa bên dưới.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
      });
      return response.text || "Lỗi tạo ma trận.";
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

// 4. Game Logic (Existing)
export const generateQuizQuestions = async (config: GameConfig): Promise<QuizQuestion[]> => {
  const prompt = `
    Tạo danh sách ${config.questionCount} câu hỏi trắc nghiệm.
    Chủ đề: ${config.topic}. Lớp: ${config.grade}. Độ khó: ${config.difficulty}.
    JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw error;
  }
};

// 5. Resources (Updated Prompt for Markdown Links)
export const generateEducationalResources = async (query: string): Promise<string> => {
    const prompt = `
      Gợi ý tài nguyên giáo dục cho chủ đề: "${query}". 
      Hãy cung cấp danh sách các trang web uy tín, video hoặc tài liệu tham khảo.
      
      QUAN TRỌNG: 
      1. Hãy định dạng tất cả các link dưới dạng Markdown [Tên link](url).
      2. Ưu tiên các nguồn tiếng Việt uy tín như Violet, Youtube, OLM, VietJack.
      3. Trình bày rõ ràng, gạch đầu dòng.
    `;
    const response = await ai.models.generateContent({ model: MODEL_TEXT, contents: prompt });
    return response.text || "";
};

// 6. Generate AI Image for Slide
export const generateImage = async (promptText: string): Promise<string> => {
    // Prompt changed to Vietnamese to ensure culturally appropriate output if handled by multilingual models
    const prompt = `Tranh minh họa cho slide giáo dục về chủ đề: ${promptText}. Phong cách vector, màu sắc tươi sáng, phù hợp học sinh, chất lượng cao.`;
    
    try {
        const response = await ai.models.generateContent({
            model: MODEL_IMAGE,
            contents: prompt,
            config: {
                responseMimeType: "image/png"
            }
        });
        
        // Find the image part in the response
        const candidates = response.candidates;
        if (candidates && candidates.length > 0) {
           const parts = candidates[0].content.parts;
           for (const part of parts) {
               if(part.inlineData && part.inlineData.data) {
                   return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
               }
           }
        }
        return '';
    } catch (e) {
        console.error("Image generation failed", e);
        return ''; 
    }
};

// 7. Generate Rubrics
export const generateRubric = async (topic: string, grade: string): Promise<string> => {
    const prompt = `
        Tạo bảng tiêu chí đánh giá (Rubrics) cho chủ đề: "${topic}" - Lớp ${grade}.
        Định dạng bảng Markdown.
        Các cột: Tiêu chí, Mức 1 (Cần cố gắng), Mức 2 (Đạt), Mức 3 (Khá), Mức 4 (Tốt).
        Mỗi ô chứa mô tả chi tiết các hành vi/kết quả cần đạt được.
    `;
    try {
        const response = await ai.models.generateContent({
            model: MODEL_TEXT,
            contents: prompt
        });
        return response.text || "Lỗi tạo Rubric.";
    } catch (e) {
        console.error(e);
        throw e;
    }
}

// 8. General Chat Assistant
export const chatWithAssistant = async (message: string): Promise<string> => {
    const prompt = `
        Bạn là TeacherMate AI, một trợ lý ảo thông minh dành riêng cho giáo viên.
        Nhiệm vụ của bạn: Trả lời các câu hỏi về phương pháp giảng dạy, kiến thức chuyên môn, mẹo quản lý lớp học, hoặc hướng dẫn sử dụng các tính năng của ứng dụng TeacherMate (Soạn giảng, tạo game, quản lý điểm).
        
        Câu hỏi của người dùng: "${message}"
        
        Trả lời ngắn gọn, thân thiện, và hữu ích.
    `;
    try {
        const response = await ai.models.generateContent({
            model: MODEL_TEXT,
            contents: prompt
        });
        return response.text || "Tôi chưa hiểu ý bạn, vui lòng thử lại.";
    } catch (e) {
        console.error(e);
        return "Hệ thống đang bận, vui lòng thử lại sau.";
    }
}
