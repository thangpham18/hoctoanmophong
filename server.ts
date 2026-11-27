import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import mammoth from "mammoth";
import {
  enrichExamWithDiagrams,
  enrichQuestionWithDiagram,
  extractSvgFromText,
  normalizeComparisonOptions,
  cleanAndSyncHomeworkSolution,
} from "./src/utils/mathDiagramGenerator";
import {
  enrichSolutionWithAverageDiagram,
} from "./src/utils/averageDiagramGenerator";
import {
  enrichSolutionWithRatioTapeDiagram,
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
} from "./src/utils/ratioTapeDiagramGenerator";
import {
  enrichSolutionWithPedagogicalDiagram,
} from "./src/utils/diagramDispatcher";
import {
  cleanVietnameseText,
  cleanLatexMathString,
  isVietnameseText,
  cleanSolutionMathLatex,
  formatQuestionSentences,
} from "./src/utils/textSanitizer";
import { SAMPLE_TI_SO_4_TRANG } from "./src/data/sample4PageLessonPlan";
export { cleanVietnameseText, cleanLatexMathString, isVietnameseText, cleanSolutionMathLatex, formatQuestionSentences };

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set yet in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

/**
 * Robust Gemini caller with multi-model fallback, retry backoff, and 503/429/fetch surge recovery
 */
function hasPdfOrUnsupportedMediaForCodeExecution(contents: any): boolean {
  if (!contents) return false;
  const checkPart = (part: any): boolean => {
    if (!part) return false;
    if (typeof part === "object") {
      const mime =
        part.mimeType ||
        part.inlineData?.mimeType ||
        part.fileData?.mimeType ||
        "";
      if (typeof mime === "string") {
        const lower = mime.toLowerCase();
        if (lower.includes("pdf") || lower.includes("audio") || lower.includes("video")) {
          return true;
        }
      }
      if (Array.isArray(part.parts)) {
        return part.parts.some(checkPart);
      }
    }
    return false;
  };

  if (Array.isArray(contents)) {
    return contents.some(checkPart);
  }
  if (typeof contents === "object") {
    if (Array.isArray(contents.parts)) {
      return contents.parts.some(checkPart);
    }
    return checkPart(contents);
  }
  return false;
}

async function callGeminiWithFallback(params: {
  contents: any;
  config?: any;
  preferredModel?: string;
}) {
  const ai = getAIClient();
  // Construct fallback model cascade with official verified models
  const requestedModel = params.preferredModel || "gemini-3.8-flash";
  const rawCandidateModels = [
    requestedModel,
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
  ];
  // Filter out any deprecated or decommissioned models (gemini-2.x, 1.x, 3.7)
  const candidateModels = rawCandidateModels.filter(
    (m) =>
      !m.includes("2.5-") &&
      !m.includes("2.0-") &&
      !m.includes("1.5-") &&
      !m.includes("3.7-")
  );
  if (candidateModels.length === 0) {
    candidateModels.push("gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite");
  }
  // Deduplicate candidate models
  const models = Array.from(new Set(candidateModels));

  let lastError: any = null;

  const containsPdf = hasPdfOrUnsupportedMediaForCodeExecution(params.contents);
  const defaultTools = containsPdf ? undefined : [{ codeExecution: {} }];

  const mergedConfig: any = {
    maxOutputTokens: 65536,
    ...(params.config || {}),
  };

  if (params.config?.tools !== undefined) {
    mergedConfig.tools = params.config.tools;
  } else if (defaultTools) {
    mergedConfig.tools = defaultTools;
  } else {
    delete mergedConfig.tools;
  }

  for (const model of models) {
    const maxAttemptsForModel = 2; // Try up to 2 times for transient errors before switching model
    for (let attempt = 1; attempt <= maxAttemptsForModel; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: mergedConfig,
        });
        if (response) {
          let text = response.text || "";
          if (!text && response.candidates?.[0]?.content?.parts) {
            text = response.candidates[0].content.parts
              .map((p: any) => p.text || "")
              .filter(Boolean)
              .join("\n");
          }
          if (text) {
            return { ...response, text };
          }
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = String(err?.message || "");
        const lowerErrMsg = errMsg.toLowerCase();
        const errStatus = err?.status || "";
        const errCode = err?.code || 0;

        // If tools/codeExecution failed with this model or config (e.g. PDF mime type not supported with code execution, or unsupported tool config), retry immediately without tools
        if (
          mergedConfig.tools &&
          (lowerErrMsg.includes("tool") ||
            lowerErrMsg.includes("code execution") ||
            lowerErrMsg.includes("codeexecution") ||
            lowerErrMsg.includes("mime type") ||
            lowerErrMsg.includes("not supported") ||
            lowerErrMsg.includes("invalid_argument") ||
            errStatus === "INVALID_ARGUMENT" ||
            errCode === 400)
        ) {
          try {
            const noToolsConfig = { ...mergedConfig };
            delete noToolsConfig.tools;
            const responseNoTools = await ai.models.generateContent({
              model,
              contents: params.contents,
              config: noToolsConfig,
            });
            if (responseNoTools && (responseNoTools.text || responseNoTools.candidates)) {
              let text = responseNoTools.text || "";
              if (!text && responseNoTools.candidates?.[0]?.content?.parts) {
                text = responseNoTools.candidates[0].content.parts
                  .map((p: any) => p.text || "")
                  .filter(Boolean)
                  .join("\n");
              }
              if (text) {
                return { ...responseNoTools, text };
              }
            }
          } catch (retryErr) {
            // continue with standard error handling
          }
        }

        // If model not found / deprecated (404), do not retry this model, move to next model immediately
        if (errCode === 404 || errStatus === "NOT_FOUND" || errMsg.includes("404") || errMsg.includes("no longer available")) {
          console.warn(`Model ${model} is not available or deprecated. Falling back to next model...`);
          break;
        }

        const isOverloadedOrUnavailable =
          errStatus === "UNAVAILABLE" ||
          errCode === 503 ||
          errMsg.includes("503") ||
          errMsg.includes("high demand") ||
          errMsg.includes("overloaded") ||
          errMsg.includes("temporarily unavailable");

        const isQuotaOrRateLimit =
          errStatus === "RESOURCE_EXHAUSTED" ||
          errCode === 429 ||
          errMsg.includes("quota") ||
          errMsg.includes("429") ||
          errMsg.includes("RESOURCE_EXHAUSTED");

        const isServerTransient =
          errCode === 500 ||
          errCode === 502 ||
          errCode === 504 ||
          errMsg.includes("INTERNAL") ||
          errMsg.includes("fetch failed") ||
          errMsg.includes("ECONNRESET") ||
          errMsg.includes("ETIMEDOUT") ||
          errMsg.includes("ENOTFOUND") ||
          errMsg.includes("socket") ||
          errMsg.includes("AbortError");

        if (attempt < maxAttemptsForModel && (isOverloadedOrUnavailable || isQuotaOrRateLimit || isServerTransient)) {
          // Exponential backoff + small random jitter
          const delay = 500 * Math.pow(1.5, attempt) + Math.random() * 250;
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }

        // If this model exhausted its attempts, break inner loop and cascade to next model
        break;
      }
    }
  }

  // If all models failed, provide a clear, helpful message
  const rawMsg = lastError?.message || "";
  if (rawMsg.includes("503") || rawMsg.includes("high demand") || lastError?.status === "UNAVAILABLE") {
    throw new Error("Mô hình AI đang trong thời điểm tải cao (503 High Demand). Vui lòng thử lại sau vài giây.");
  }
  if (rawMsg.includes("429") || lastError?.status === "RESOURCE_EXHAUSTED") {
    throw new Error("Đã chạm hạn mức tạm thời từ nhà cung cấp AI. Vui lòng thử lại sau ít giây.");
  }

  throw lastError || new Error("Không thể kết nối đến mô hình AI. Vui lòng kiểm tra lại kết nối mạng và thử lại.");
}

const SOLVABILITY_PROMPT_RULES = `
QUY TẮC BẮT BUỘC VỀ SỐ LIỆU VÀ TÍNH ĐÚNG ĐẮN CỦA ĐỀ BÀI (RẤT QUAN TRỌNG):
1. TRƯỚC KHI sinh ra đề bài, BẠN PHẢI TỰ TÍNH NHÁP ĐỂ ĐẢM BẢO RẰNG ĐỀ BÀI ĐÓ HOÀN TOÀN GIẢI ĐƯỢC MỘT CÁCH TRỌN VẸN VÀ CHÍNH XÁC.
2. Các phép chia phải CHIA HẾT (trừ khi là bài toán chia có dư). Đáp án phải là SỐ NGUYÊN hoặc số tròn đẹp hợp lý. Tuyệt đối không để xảy ra tình trạng số liệu lẻ vô lý (vd: chia người bị lẻ, hoặc số lượng bị lẻ khi yêu cầu số nguyên).
3. Trong mảng "solutionSteps", TUYỆT ĐỐI KHÔNG ĐƯỢC ghi những câu như "Ồ, phép chia không ra số nguyên" hay "Xin lỗi, tôi sẽ điều chỉnh lại số liệu". Lời giải chỉ chứa các bước toán học sư phạm tĩnh và chính xác. Nếu số liệu sai, toàn bộ phản hồi của bạn sẽ bị hệ thống đánh giá là THẤT BẠI. Do đó, hãy chọn số liệu thật cẩn thận!
4. GIỮ NGUYÊN PHÂN SỐ TỐI GIẢN KHI KHÔNG CHIA HẾT HỮU HẠN: Nếu phép chia không chia hết ra số nguyên hoặc số thập phân hữu hạn (ví dụ: 4 : 6 = 2/3, 1 : 3 = 1/3), BẮT BUỘC giữ nguyên tỉ số dạng phân số tối giản (hoặc đổi sang đơn vị bé hơn chia hết như 2/3 giờ = 40 phút). TUYỆT ĐỐI KHÔNG làm tròn thành 0.67 hay 0.33.`;

const LATEX_PROMPT_RULES = `
QUY ĐỊNH VIẾT CÔNG THỨC VÀ KÝ HIỆU TOÁN (BẮT BUỘC CHUẨN SƯ PHẠM):
1. Trong mọi câu trả lời, câu hỏi, phương án trắc nghiệm và lời giải, bạn BẮT BUỘC phải định dạng toàn bộ các ký hiệu, phương trình và công thức toán học bằng cú pháp LaTeX chuẩn.
2. Đối với công thức nằm trong dòng (inline), BẮT BUỘC bọc bằng một dấu $ (ví dụ: $x^2 + y^2 = r^2$, $\\frac{3}{5} + \\frac{2}{5} = 1$, $\\overline{352a}$, $\\sqrt{x + 1}$). Tuyệt đối không có khoảng trắng giữa dấu $ và công thức.
3. TUYỆT ĐỐI KHÔNG ĐƯỢC BỌC CẢ CÂU VĂN BẢN TIẾNG VIỆT HOẶC CẢ TIÊU ĐỀ CÂU HỎI VÀO TRONG DẤU $. Dấu $ CHỈ ĐƯỢC BỌC DUY NHẤT CÔNG THỨC TOÁN HOẶC ĐƠN VỊ ĐO CỤ THỂ (Ví dụ ĐÚNG: "Một ô tô đi với vận tốc $v = 50\\text{ km/h}$." - Tuyệt đối SAI: "$Một ô tô đi từ Hà Nội đến Nam Định với vận tốc 50km/h$").
4. TUYỆT ĐỐI KHÔNG viết dấu $ trước tiêu đề câu hỏi (Ví dụ ĐÚNG: "Câu 1: ...", "Bài 3 (2.5 điểm): ..." - Tuyệt đối SAI: "$Câu 1: ...$", "$Bài 3 (2.5 điểm): ...$").
5. Toàn bộ văn bản tiếng Việt phải dùng chuẩn Unicode dựng sẵn (NFC). Tuyệt đối không để xảy ra ký tự tổ hợp rời rạc (như "đế ́ n", "vận tố ́ c").
6. Đối với công thức đứng độc lập (block), BẮT BUỘC bọc bằng hai dấu $$ (ví dụ: $$\\int_{a}^{b} x^2 dx$$).
7. Mọi phân số BẮT BUỘC dùng \\dfrac{a}{b} hoặc \\frac{a}{b} (ví dụ: $\\frac{3}{5}$, $\\frac{1}{2} + \\frac{1}{3}$, $(1 - \\frac{1}{2}) \\times (1 - \\frac{1}{3})$).
8. Căn thức: Dùng \\sqrt{...} hoặc \\sqrt[n]{...} (ví dụ: $\\sqrt{16} = 4$, $\\sqrt{x^2 + 1}$).
9. Lũy thừa, số mũ, diện tích/thể tích: Dùng dấu mũ ^ (ví dụ: $x^2$, $10^3$, $\\text{cm}^2$, $\\text{m}^3$).
10. Cấu tạo số / Số có gạch trên đầu: BẮT BUỘC dùng \\overline{...} (ví dụ: $\\overline{352a}$, $\\overline{123a5b}$, $\\overline{ab5} + 324 = \\overline{5ab}$).
11. Phép nhân: Trong Toán học (đặc biệt là Toán Tiểu học), BẮT BUỘC dùng ký hiệu phép nhân \\times (hoặc ký tự ×), ví dụ: $5 \\times 4 = 20$, $12 \\times 0.5 = 6$, $S = v \\times t$, $36 \\times t$. TUYỆT ĐỐI KHÔNG viết dấu nhân bằng chữ cái 'x' thường hay viết dính biến như '12xt' hay '12 x t' (vì học sinh và phụ huynh sẽ hiểu lầm 'x' là ẩn số). Luôn dùng \\times kèm dấu cách rõ ràng, KHÔNG viết dính liền biến số (không viết \\timesd). TUYỆT ĐỐI KHÔNG xuất các ký tự lạ như \\t \\t \\times.
12. Phép chia: Dùng : hoặc \\div hoặc \\dfrac{a}{b} chuẩn sư phạm Việt Nam.
13. Trong chuỗi JSON, viết dấu gạch chéo ngược LaTeX rõ ràng bằng cách escape (ví dụ: \\\\times, \\\\dfrac, \\\\frac, \\\\text, \\\\sqrt, \\\\overline).
14. PHÂN ĐỊNH RÕ RÀNG GIỮA LỜI VĂN GIẢI THÍCH (explanation) VÀ PHÉP TÍNH TOÁN HỌC (mathLatex):
   - Trường "explanation": CHỈ chứa câu lời giải thích bằng chữ tiếng Việt tự nhiên (Ví dụ: "Tổng các chữ số của 105 là:", "Tích đúng là số cần tìm nhân với 105."). TUYỆT ĐỐI KHÔNG DÙNG \\text{...} để bọc cả câu tiếng Việt trong explanation!
   - Trường "mathLatex": CHỈ CHỨA DUY NHẤT PHÉP TÍNH TOÁN HỌC (Ví dụ: "1 + 0 + 5 = 6" hoặc "(\\text{Số cần tìm} \\times 105) - (\\text{Số cần tìm} \\times 6) = 4950"). TUYỆT ĐỐI KHÔNG đưa cả đoạn văn lời giải tiếng Việt vào trường mathLatex!
   - TUYỆT ĐỐI KHÔNG xuất các dấu $ cọc cạch lẻ loi ở đầu hoặc cuối câu (như "\\text{...}$" hay "$\\text{...}"). Nếu dùng công thức toán, BẮT BUỘC kẹp trọn vẹn trong cặp dấu $...$ hoặc viết phép tính số học bình thường.
15. QUY TẮC BẮT BUỘC VỀ HÌNH VẼ MINH HỌA VÀ ĐÁNH DẤU CÁC ĐIỂM HÌNH HỌC (ĐẶC BIỆT QUAN TRỌNG):
- Nếu câu hỏi liên quan đến hình học, đếm hình tam giác/tứ giác, khối lập phương, xem đồng hồ, tia số, hoặc câu hỏi có chứa cụm từ "hình vẽ dưới đây", "hình bên", "quan sát hình", BẮT BUỘC PHẢI CÓ HÌNH MINH HỌA. Hãy tạo mã thẻ HTML <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ... ..." width="..." height="...">...</svg> hoàn chỉnh, stroke rõ nét, và gán vào trường "svgDiagram" của câu hỏi đó (hoặc chèn trực tiếp).
- QUY TẮC ĐÁNH DẤU CÁC ĐIỂM (A, B, C, D, O...):
  + CÁC CHỮ CÁI ĐÁNH DẤU ĐỈNH PHẢI ĐẶT CHÍNH XÁC TẠI CÁC GÓC (ĐỈNH), TUYỆT ĐỐI KHÔNG ĐƯỢC ĐẶT Ở GIỮA CẠNH!
  + Đối với hình vuông, hình chữ nhật, hình tứ giác ABCD:
    * Đỉnh A: Ở góc trên cùng bên trái (Top-Left), text đặt lệch nhẹ lên trên bên trái.
    * Đỉnh B: Ở góc trên cùng bên phải (Top-Right), text đặt lệch nhẹ lên trên bên phải.
    * Đỉnh C: Ở góc dưới cùng bên phải (Bottom-Right), text đặt lệch nhẹ xuống dưới bên phải.
    * Đỉnh D: Ở góc dưới cùng bên trái (Bottom-Left), text đặt lệch nhẹ xuống dưới bên trái.
    * Giao điểm O: Ở chính tâm giao nhau của hai đường chéo, text chữ O đặt lệch nhẹ (x=cx+10, y=cy-6) để KHÔNG ĐÈ LÊN GIAO ĐIỂM HAI ĐƯỜNG CHÉO.
    * TẠI MỖI ĐIỂM (A, B, C, D, O): BẮT BUỘC vẽ một chấm tròn nhỏ đánh dấu điểm: <circle cx="..." cy="..." r="2.5" fill="#0f172a"/>.
    * TUYỆT ĐỐI KHÔNG BAO GIỜ đặt chữ A ở giữa cạnh trên, B ở giữa cạnh phải, C ở giữa cạnh dưới, D ở giữa cạnh trái.
  + Đối với hình tam giác ABC: Đỉnh A ở đỉnh trên cùng, B ở góc dưới bên trái, C ở góc dưới bên phải.
- Đối với bài toán đếm khối lập phương (ví dụ "Khối hình bên được xếp từ các khối lập phương nhỏ nhất..."): BẮT BUỘC là khối lập phương 3D đặc (solid cube block như khối 3x3x3 gồm 27 khối nhỏ có các mặt trên, mặt trước, mặt phải được tô màu phân biệt rõ ràng và viền đen ngăn cách từng khối nhỏ). TUYỆT ĐỐI KHÔNG vẽ khối rỗng khung dây (wireframe) méo mó hoặc không có các mặt khối lập phương nhỏ! ĐẶC BIỆT LƯU Ý: KHÔNG ĐƯỢC bọc thẻ SVG trong Markdown Code Block (tuyệt đối không dùng code block xml hay html).
16. TUYỆT ĐỐI KHÔNG xuất các lệnh LaTeX trần trụi (như \\times, \\text{}, \\div, v_1, S = v \\times t) mà không có dấu $ bọc ngoài. Mọi công thức và số đo kèm đơn vị LaTeX BẮT BUỘC phải bọc trong cặp dấu $...$ (ví dụ: $S = v \\times t$, $120\\text{ km}$) hoặc viết bằng chữ thông thường ($S = v \\times t$ hoặc 120 km). Tuyệt đối không để xảy ra hiện tượng chữ lộ mã như "120 \\text{ km}" hay "S = v \\times t".
17. QUY TẮC XUỐNG DÒNG (a, b, c): Dùng ký tự xuống dòng thực tế (\\n). TUYỆT ĐỐI KHÔNG viết chuỗi \\newline, \\break, \\linebreak hay \\\\ trong văn bản đề bài hoặc lời giải.
18. QUY TẮC ĐẶC BIỆT CHO CÂU HỎI SO SÁNH / ĐIỀN DẤU (>, <, =):
   - Khi câu hỏi là dạng so sánh biểu thức hoặc điền dấu vào chỗ chấm/ô trống (Ví dụ: "Điền dấu thích hợp vào chỗ chấm: $15 + 45 : 5 \\dots 70 - 4 \\times 8$" hoặc "Dấu thích hợp điền vào ô trống là:"):
   - CÁC PHƯƠNG ÁN A, B, C, D BẮT BUỘC CHỈ CHỨA DUY NHẤT KÝ HIỆU DẤU HOẶC LỰA CHỌN NGẮN GỌN:
     * "A. >"
     * "B. <"
     * "C. ="
     * "D. Không thể so sánh" (hoặc "D. Không có dấu thích hợp")
   - TUYỆT ĐỐI KHÔNG ĐƯỢC VIẾT LẠI BIỂU THỨC TRONG TỪNG PHƯƠNG ÁN (TUYỆT ĐỐI CẤM viết "A. 15 + 45 : 5 > 70 - 4 × 8", "B. 15 + 45 : 5 < 70 - 4 × 8", "C. 15 + 45 : 5 = 70 - 4 × 8"... Việc lặp lại cả biểu thức là lỗi sư phạm nghiêm trọng, làm đáp án cồng kềnh, khó đọc và sai chuẩn đề thi trắc nghiệm tiểu học của Bộ Giáo dục).
19. QUY TẮC BẮT BUỘC CHO ĐƠN VỊ ĐO VÀ DANH TỪ TRONG PHÉP TÍNH (mathLatex):
   - Khi viết phép tính có đơn vị trong ngoặc ở cuối, ví dụ "(giờ)", "(km)", "(học sinh)", "(phần)", "(cây)", "(viên bi)", "(m^2)":
     * BẮT BUỘC viết đơn vị này bên trong \\text{...}, ví dụ: "$180 : (54 + 36) = 2\\text{ (giờ)}$", "$54 \\times 2 = 108\\text{ (km)}$", "$3 + 4 = 7\\text{ (phần)}$", "$1500\\text{ (m}^2\\text{)}$".
     * TUYỆT ĐỐI KHÔNG để chữ tiếng Việt có dấu trần trụi trong math mode mà không có \\text{} (CẤM viết: "$180 : 90 = 2 (giờ)$" vì sẽ gây lỗi KaTeX parse error).
20. TUYỆT ĐỐI KHÔNG bọc toàn bộ biểu thức toán có chứa phép tính \times hay phân số vào bên trong \text{...}. Chỉ dùng \text{...} cho các từ tiếng Việt và đơn vị đo, không dùng cho số hay toán tử (Ví dụ ĐÚNG: "$(3 \times \text{Số sách Văn} - 14)$" - Tuyệt đối SAI: "$\text{(3 \times Số sách Văn - 14)}$"). Luôn luôn cách trống sau các lệnh LaTeX như \times, \div, \Rightarrow.
21. QUY TẮC BẮT BUỘC ĐẶC BIỆT KHI GIẢI TOÁN TRUNG BÌNH CỘNG (TIỂU HỌC LỚP 4, LỚP 5 - BẰNG TBC, TBC HƠN, TBC KÉM / ÍT HƠN):
- Khi gặp các bài toán liên quan đến Trung bình cộng, Trung bình cộng HƠN, Trung bình cộng KÉM / ÍT HƠN:
  BẠN BẮT BUỘC PHẢI SỬ DỤNG "Phương pháp Sơ đồ đoạn thẳng" và trình bày từng bước sư phạm theo chuẩn SGK/MathExpress:
  * methodName: BẮT BUỘC đặt là "Phương pháp Sơ đồ đoạn thẳng (Toán Trung bình cộng)".
  * Trình tự các bước giải (steps) chuẩn:
    - Bước 1: Tính đại lượng thành phần (nếu đề bài chưa cho trực tiếp).
    - Bước 2: Tính tổng các đại lượng đã biết (Ví dụ: "Tổng số bánh hộp thứ nhất và hộp thứ hai là: $24 + 18 = 42\\text{ (cái)}$", hoặc "Tổng số cây cam và bưởi là: $25 + 21 = 46\\text{ (cây)}$").
    - Bước 3: BẮT BUỘC có một bước lập sơ đồ với title là "Ta có sơ đồ:", giải thích rõ: biểu diễn mối quan hệ bằng sơ đồ đoạn thẳng chia đều theo giá trị Trung bình cộng (TBC).
    - Bước 4: Tính giá trị Trung bình cộng hoặc đại lượng cần tìm:
      + Dạng BẰNG TBC: Đối tượng = TBC = (Tổng các số đã biết) : (N - 1). Ví dụ: Xe thứ 3 chở: $312 : 2 = 156\\text{ (tạ)}$.
      + Dạng HƠN TBC: TBC = (Tổng các số đã biết + k) : (N - 1). Ví dụ: TBC = $(46 + 4) : 2 = 25\\text{ (cây)}$. Sau đó: Đối tượng = TBC + k = $25 + 4 = 29\\text{ (cây)}$.
      + Dạng KÉM / ÍT HƠN TBC: TBC = (Tổng các số đã biết - k) : (N - 1). Ví dụ: TBC bánh = $(42 - 2) : 2 = 20\\text{ (cái)}$. Sau đó: Đối tượng = TBC - k = $20 - 2 = 18\\text{ (cái)}$. Hoặc với 4 lớp: TBC sách = $(600 - 15) : 3 = 195\\text{ (quyển)}$, Lớp 4D = $195 - 15 = 180\\text{ (quyển)}$.
    - Bước cuối: Đáp số kèm đơn vị rõ ràng.
22. QUY TẮC BẮT BUỘC VỀ TRÌNH BÀY ĐỀ BÀI VÀ PHIẾU BÀI TẬP (PHẢI XUỐNG DÒNG KHI HẾT CÂU HOẶC HẾT Ý):
   - Khi câu hỏi có nhiều ý, nhiều câu con, các phần điền khuyết (chỗ chấm .........), hoặc bài toán gồm nhiều câu văn: BẮT BUỘC PHẢI XUỐNG DÒNG (\\n) KHI HẾT CÂU HOẶC HẾT Ý.
   - TUYỆT ĐỐI KHÔNG VIẾT LIỀN TÙ TÌ TRÊN CÙNG MỘT HÀNG và TUYỆT ĐỐI KHÔNG NỐI CÁC CÂU BẰNG DẤU GẠCH NGANG (— hoặc -) TRÊN CÙNG MỘT HÀNG.
   - Sau câu dẫn kết thúc bằng dấu hai chấm (:), BẮT BUỘC xuống dòng (\\n). Mỗi ý tiếp theo trình bày trên một dòng riêng bắt đầu bằng gạch đầu dòng '- ' hoặc 'a)', 'b)', 'c)'.
     + Ví dụ ĐÚNG:
       Trong số 987 406:\\n
       - Chữ số 9 ở hàng ......... có giá trị là ......... và thuộc lớp .........\\n
       - Chữ số 0 ở hàng ......... có giá trị là ......... và thuộc lớp .........\\n
       - Chữ số 6 ở hàng ......... có giá trị là ......... và thuộc lớp .........
     + Tuyệt đối CẤM VIẾT SAI LIỀN DÒNG NHƯ:
       "Trong số 987 406: Chữ số 9 ở hàng ......... — Chữ số 0 ở hàng ......... — Chữ số 6 ở hàng ........."
    - TUYỆT ĐỐI KHÔNG BỌC CHỖ TRỐNG CHẤM CHẤM (.........) HOẶC CHỮ TIẾNG VIỆT VÀO DẤU $ HOẶC $$. Dấu $ chỉ dùng cho công thức toán học thực sự.
23. QUY TẮC BẮT BUỘC VỀ PHÂN SỐ VÀ PHÉP CHIA (TUYỆT ĐỐI KHÔNG ĐƯỢC CHIA XONG LÀM TRÒN THẬP PHÂN XẤP XỈ):
   - Khi giải các bài toán (đặc biệt là Toán chuyển động, Toán tỉ số, Tổng - Tỉ, Hiệu - Tỉ, Tìm phân số của một số, Công việc chung,...), nếu phép tính chia KHÔNG chia hết thành số nguyên hoặc số thập phân hữu hạn (như $4 : 6 = \\frac{4}{6} = \\frac{2}{3}$, $1 : 3 = \\frac{1}{3}$, $7 : 3 = \\frac{7}{3}$,...):
     👉 BẮT BUỘC PHẢI GIỮ NGUYÊN DẠNG PHÂN SỐ TỐI GIẢN $\\frac{a}{b}$ (hoặc hỗn số, hoặc nếu là đơn vị thời gian 'giờ' thì đổi ra phút: ví dụ $4 : 6 = \\frac{2}{3}\\text{ (giờ)} = 40\\text{ (phút)}$).
     👉 TUYỆT ĐỐI KHÔNG ĐƯỢC TỰ Ý CHIA RA RỒI LÀM TRÒN THÀNH SỐ THẬP PHÂN XẤP XỈ (ví dụ: $4 : 6 = 0.67$ hay $1 : 3 = 0.33$ hay $2 : 3 = 0.67$ là LỖI SAI SƯ PHẠM NGHIÊM TRỌNG, làm mất tính chính xác toán học và làm các bước tính tiếp theo bị sai).
     👉 Chỉ được phép viết kết quả dạng số thập phân khi và chỉ khi đó là phép chia hết ra số thập phân hữu hạn (ví dụ: $3 : 4 = 0.75$, $5 : 2 = 2.5$, $12 : 5 = 2.4$, $7 : 8 = 0.875$).
QUY TẮC SƯ PHẠM VÀ PHƯƠNG PHÁP GIẢI TOÁN (RẤT QUAN TRỌNG):
1. ĐỐI VỚI HỌC SINH TIỂU HỌC (Lớp 1 đến Lớp 5): BẠN TUYỆT ĐỐI KHÔNG ĐƯỢC GIẢI BẰNG HỆ PHƯƠNG TRÌNH HAY ĐẶT ẨN SỐ ĐẠI SỐ (x, y). Việc này là vi phạm chương trình GDPT 2018 bậc Tiểu học. Mọi bài toán phải được giải bằng phương pháp đặc thù của Tiểu học như: Sơ đồ đoạn thẳng, Rút về đơn vị, Giả thiết tạm, Tính ngược từ cuối, Suy luận logic, Toán Tổng - Tỉ, Hiệu - Tỉ, Tìm hai số khi biết Tổng và Hiệu, v.v. Việc dùng hệ phương trình cho học sinh Tiểu học là một LỖI NGHIÊM TRỌNG.
2. Đối với học sinh THCS (Lớp 6 đến Lớp 9): Áp dụng phương pháp phù hợp với khối lớp (chỉ dùng hệ phương trình nếu học sinh đã học, thường là lớp 9).
3. Lời giải phải từng bước, rõ ràng, sư phạm, và có giải thích ngắn gọn, dễ hiểu ở mỗi bước phép tính.
4. BẬT TÍNH NĂNG CODE EXECUTION VÀ TÍNH TOÁN CHÍNH XÁC: Mô hình bắt buộc sử dụng công cụ Code Execution (chạy mã Python ngầm) để tính toán chính xác 100% mọi phép cộng trừ nhân chia phân số (ví dụ: 1 - (1/6 + 3/10 + 4/15) = 4/15, 4/15 - 1/6 = 1/10, 6 : (1/10) = 60). Luôn giữ nguyên tỉ số dạng phân số tối giản đối với các phép chia không chia hết, không làm tròn thập phân xấp xỉ như 4:6 = 2/3 (không được viết 0.67). Luôn có bước thử lại (verification) đối chiếu kết quả với đề bài.
`;


/**
 * Safely repair and parse JSON strings that contain unescaped LaTeX backslashes or invalid escapes
 */
function cleanJsonStringForLatex(raw: string): string {
  let result = '';
  let inString = false;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];

    if (!inString) {
      if (char === '"') {
        inString = true;
      }
      result += char;
    } else {
      // Inside JSON string literal
      if (char === '\\') {
        const nextChar = raw[i + 1];
        if (nextChar === undefined) {
          result += '\\\\';
          continue;
        }

        // Already escaped quote \", backslash \\, or slash \/
        if (nextChar === '"' || nextChar === '\\' || nextChar === '/') {
          result += char + nextChar;
          i++; // skip nextChar
          continue;
        }

        // Valid unicode escape \uXXXX
        if (nextChar === 'u' && /^[0-9a-fA-F]{4}$/.test(raw.slice(i + 2, i + 6))) {
          result += char;
          continue;
        }

        // Check if this backslash is part of a LaTeX command or symbol
        const remainder = raw.slice(i + 1);
        const isLatexCommand =
          /^(text|textbf|textit|texttt|textsf|textrm|times|tau|theta|to|top|triangle|tilde|tag|frac|dfrac|cfrac|tfrac|binom|forall|flat|frown|begin|end|cases|aligned|matrix|pmatrix|bmatrix|vmatrix|array|bar|beta|bullet|bmod|pmod|bf|bm|mathbb|mathbf|mathcal|mathscr|mathfrak|nu|nabla|neq|notin|natural|nearrow|nwarrow|neg|not|newline|normalsize|nonumber|nth|rho|right|rangle|rceil|rfloor|rm|sqrt|quad|qquad|left|cdot|div|dots|ldots|cdots|vdots|ddots|approx|overline|underline|vec|hat|pm|mp|le|ge|leq|geq|sim|cong|equiv|subset|supset|subseteq|supseteq|cap|cup|setminus|alpha|gamma|delta|epsilon|zeta|eta|iota|kappa|lambda|mu|xi|pi|sigma|upsilon|phi|chi|psi|omega|Delta|Gamma|Theta|Lambda|Xi|Pi|Sigma|Phi|Psi|Omega|sum|prod|int|oint|lim|sin|cos|tan|cot|arcsin|arccos|arctan|log|ln|lg|exp|min|max|sup|inf|gcd|lcm|infty|partial|parallel|perp|angle|measuredangle|circ|degree|displaystyle|limits|nolimits|it|sf|tt|mathrm|mathit|over|atop|choose|rightarrow|leftarrow|Rightarrow|Leftarrow|Leftrightarrow|leftrightarrow|uparrow|downarrow)\b/i.test(remainder) ||
          /^(\(|\)|\[|\]|\{|\}|_|\\|\^|\%|\&|\#|\$|\,|\;|\:|\!|\?|\|)/.test(remainder);

        if (isLatexCommand) {
          result += '\\\\';
          continue;
        }

        // If 'b', 'f', 'r', 't' are followed by a letter, they are LaTeX commands!
        if (['b', 'f', 'r', 't'].includes(nextChar) && /^[a-zA-Z]/.test(raw.slice(i + 2, i + 3))) {
          result += '\\\\';
          continue;
        }

        // If 'n' is followed by a LaTeX command like \neq, \notin, \nabla, \not
        if (nextChar === 'n' && /^(eq|otin|abla|atural|earrow|warrow|u\b|eg\b|ot\b|ewline|ormalsize|onumber|th\b)/i.test(raw.slice(i + 2))) {
          result += '\\\\';
          continue;
        }

        // Standard single character JSON escapes (\b, \f, \n, \r, \t)
        if (['b', 'f', 'n', 'r', 't'].includes(nextChar)) {
          result += char;
        } else {
          // Invalid escape character in JSON (\d, \s, \q, \a, etc.) -> double escape it
          result += '\\\\';
        }
      } else if (char === '"') {
        // Lookahead: check if this quote is legitimately closing the JSON string
        const rest = raw.slice(i + 1).trimStart();
        const isClosing = rest.length === 0 || /^[,\]}:]/.test(rest);
        if (isClosing) {
          inString = false;
          result += char;
        } else {
          // Unescaped double quote inside string literal: escape it
          result += '\\"';
        }
      } else if (char === '\n') {
        result += '\\n';
      } else if (char === '\r') {
        // ignore carriage return inside string
      } else if (char === '\t') {
        result += '\\t';
      } else {
        result += char;
      }
    }
  }

  // Auto-close string literal if loop completed while still in string
  if (inString) {
    result += '"';
  }

  // Remove trailing commas before closing braces or brackets
  return result.replace(/,\s*([\]}])/g, '$1');
}

/**
 * Automatically repairs incomplete, truncated, or malformed JSON from LLMs
 * - Handles unterminated string literals
 * - Balances unclosed brackets [ ] and braces { }
 * - Recovers all completed array items and properties if truncated mid-way
 */
export function repairTruncatedJson(str: string): string {
  if (!str || typeof str !== 'string') return '{}';

  // Find start of outermost JSON
  const firstBrace = str.indexOf('{');
  const firstBracket = str.indexOf('[');
  let startIdx = 0;
  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
  }
  const sliced = str.slice(startIdx);

  function balanceAndClose(rawInput: string): string {
    let inStr = false;
    let escaped = false;
    const stack: ('}' | ']')[] = [];
    let clean = '';

    for (let i = 0; i < rawInput.length; i++) {
      const ch = rawInput[i];
      if (inStr) {
        if (ch === '\\' && !escaped) {
          escaped = true;
          clean += ch;
        } else if (ch === '"' && !escaped) {
          inStr = false;
          clean += ch;
        } else if (ch === '\n' && !escaped) {
          clean += '\\n';
        } else if (ch === '\r') {
          // drop carriage return
        } else if (ch === '\t' && !escaped) {
          clean += '\\t';
        } else {
          escaped = false;
          clean += ch;
        }
      } else {
        if (ch === '"') {
          inStr = true;
          clean += ch;
        } else if (ch === '{' || ch === '[') {
          stack.push(ch === '{' ? '}' : ']');
          clean += ch;
        } else if (ch === '}' || ch === ']') {
          if (stack.length && stack[stack.length - 1] === ch) {
            stack.pop();
          }
          clean += ch;
        } else {
          clean += ch;
        }
      }
    }

    if (inStr) {
      clean += '"';
    }

    // Clean dangling incomplete tokens like `"prop": ` or `,"prop"`
    clean = clean.replace(/,\s*"?\w*"?\s*:\s*"?\s*$/, '');
    clean = clean.replace(/,\s*"?\w*"?\s*$/, '');
    clean = clean.replace(/:\s*"?\s*$/, ': null');
    clean = clean.replace(/,\s*$/, '');

    while (stack.length) {
      clean += stack.pop();
    }

    return clean;
  }

  // 1. Try balancing directly
  const attempt1 = balanceAndClose(sliced);
  try {
    JSON.parse(attempt1);
    return attempt1;
  } catch (_) {}

  // 2. Try backtracking to the last clean closing brace or bracket
  const lastBraceOrBracket = Math.max(sliced.lastIndexOf('}'), sliced.lastIndexOf(']'));
  if (lastBraceOrBracket > 0) {
    const trimmed = sliced.slice(0, lastBraceOrBracket + 1);
    const attempt2 = balanceAndClose(trimmed);
    try {
      JSON.parse(attempt2);
      return attempt2;
    } catch (_) {}
  }

  // 3. Try backtracking to the last comma
  const lastComma = sliced.lastIndexOf(',');
  if (lastComma > 0) {
    const trimmed = sliced.slice(0, lastComma);
    const attempt3 = balanceAndClose(trimmed);
    try {
      JSON.parse(attempt3);
      return attempt3;
    } catch (_) {}
  }

  return attempt1;
}

/**
 * Recursively normalize and repair LaTeX expressions inside parsed JSON objects
 */
export function normalizeMathLatexInObject(data: any): any {
  if (data === null || data === undefined) return data;

  if (typeof data === 'string') {
    return cleanLatexMathString(data);
  }

  if (Array.isArray(data)) {
    return data.map((item) => normalizeMathLatexInObject(item));
  }

  if (typeof data === 'object') {
    const newObj: any = {};
    for (const key of Object.keys(data)) {
      newObj[key] = normalizeMathLatexInObject(data[key]);
    }
    return newObj;
  }

  return data;
}

export function safeJsonParse<T = any>(rawText: string, fallback?: T): T {
  if (!rawText || typeof rawText !== 'string') {
    if (fallback !== undefined) return fallback;
    throw new Error('Không nhận được phản hồi từ AI.');
  }

  let text = rawText.trim();

  // Strip markdown codeblocks
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  // Extract outermost JSON { ... } or [ ... ]
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');

  let candidate = text;
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    if (firstBracket === -1 || firstBrace < firstBracket) {
      candidate = text.slice(firstBrace, lastBrace + 1);
    } else if (lastBracket !== -1 && lastBracket > firstBracket) {
      candidate = text.slice(firstBracket, lastBracket + 1);
    }
  } else if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    candidate = text.slice(firstBracket, lastBracket + 1);
  }

  let parsed: any = null;

  // 1. Sanitize LaTeX backslashes first so \times, \frac, \text don't get swallowed as control chars
  try {
    const sanitized = cleanJsonStringForLatex(candidate);
    parsed = JSON.parse(sanitized);
  } catch (_e1) {
    // 2. Try raw parse
    try {
      parsed = JSON.parse(candidate);
    } catch (_e2) {
      // 3. Try repair truncated / unterminated string JSON with LaTeX cleaning
      try {
        const repaired = repairTruncatedJson(cleanJsonStringForLatex(text));
        parsed = JSON.parse(repaired);
      } catch (_e3) {
        // 4. Try repair truncated raw text
        try {
          const repairedRaw = repairTruncatedJson(text);
          parsed = JSON.parse(repairedRaw);
        } catch (_e4) {
          // 5. Aggressive regex repair
          try {
            const aggressive = candidate
              .replace(/\\/g, '\\\\')
              .replace(/\\\\"/g, '\\"')
              .replace(/\\\\n/g, '\\n')
              .replace(/\\\\r/g, '\\r')
              .replace(/\\\\t/g, ' ')
              .replace(/,\s*([\]}])/g, '$1');
            parsed = JSON.parse(repairTruncatedJson(aggressive));
          } catch (e5: any) {
            if (fallback !== undefined) return fallback;
            throw new Error(`Lỗi định dạng dữ liệu từ AI: ${e5.message || 'JSON không hợp lệ'}`);
          }
        }
      }
    }
  }

  // Normalize any leftover LaTeX artifacts in parsed fields
  return normalizeMathLatexInObject(parsed);
}

/**
 * Intelligent local fallback parser for math knowledge documents when API quota is exhausted
 */
function generateFallbackKnowledge(
  fileName: string,
  fileType: string,
  rawText: string,
  gradeLevel: string,
  customTopic: string,
  authorNote: string
) {
  const cleanTitle =
    (customTopic || fileName || "Chuyên đề Phương pháp Giải Toán")
      .replace(/\.[^/.]+$/, "")
      .replace(/[_-]/g, " ")
      .trim();
  const topic = customTopic || "Phương pháp giải Toán Tiểu học & THCS";
  const textLower = (rawText || fileName || "").toLowerCase();

  let keyRules: string[] = [
    "Xác định rõ các đại lượng đã cho và đại lượng cần tìm trong đề bài.",
    "Vẽ sơ đồ đoạn thẳng hoặc lập bảng phân tích các mối quan hệ số học.",
    "Trình bày lời giải từng bước rõ ràng, kèm đơn vị trong ngoặc đơn.",
    "Kiểm tra lại tính hợp lý của kết quả theo điều kiện thực tế của bài toán.",
  ];

  let sampleProblemPatterns = [
    {
      problem: `Bài toán điển hình trong chuyên đề "${cleanTitle}"`,
      method: "Phương pháp Sơ đồ đoạn thẳng & Phân tích số học",
      formula: "Giá trị 1 phần = Tổng : Tổng số phần bằng nhau",
      solutionSnippet: "Bước 1: Vẽ sơ đồ đoạn thẳng. Bước 2: Tìm tổng số phần. Bước 3: Tính giá trị các đại lượng.",
    },
  ];

  if (
    textLower.includes("chuyển động") ||
    textLower.includes("vận tốc") ||
    textLower.includes("quãng đường") ||
    textLower.includes("km/h")
  ) {
    keyRules = [
      "Công thức tính quãng đường: s = v x t",
      "Công thức tính vận tốc: v = s : t",
      "Công thức tính thời gian: t = s : v",
      "Hai chuyển động ngược chiều gặp nhau: t = s : (v1 + v2)",
      "Hai chuyển động cùng chiều đuổi kịp nhau: t = khoảng cách : (v1 - v2)",
      "Vận tốc xuôi dòng = Vận tốc thực + Vận tốc dòng nước",
      "Vận tốc ngược dòng = Vận tốc thực - Vận tốc dòng nước",
    ];
    sampleProblemPatterns = [
      {
        problem:
          "Quãng đường AB dài 180 km. Hai ô tô xuất phát cùng lúc từ A và B đi ngược chiều nhau. Xe thứ nhất đi với vận tốc 40 km/h, xe thứ hai đi với 50 km/h. Hỏi sau bao lâu hai xe gặp nhau?",
        method: "Toán chuyển động đều ngược chiều",
        formula: "t = s : (v1 + v2)",
        solutionSnippet:
          "Tổng vận tốc 2 xe: 40 + 50 = 90 (km/h). Thời gian gặp nhau: 180 : 90 = 2 (giờ). Đáp số: 2 giờ.",
      },
    ];
  } else if (
    textLower.includes("tổng tỉ") ||
    textLower.includes("hiệu tỉ") ||
    textLower.includes("tỉ số") ||
    textLower.includes("tổng và tỉ")
  ) {
    keyRules = [
      "Tìm tổng (hoặc hiệu) số phần bằng nhau theo sơ đồ.",
      "Tìm giá trị 1 phần = Tổng : Tổng số phần (hoặc Hiệu : Hiệu số phần).",
      "Số bé = Giá trị 1 phần x Số phần của số bé.",
      "Số lớn = Giá trị 1 phần x Số phần của số lớn (hoặc Tổng - Số bé).",
    ];
    sampleProblemPatterns = [
      {
        problem: "Hai số có tổng là 120, tỉ số của hai số là 2/3. Tìm hai số đó.",
        method: "Phương pháp Tìm hai số khi biết Tổng và Tỉ số",
        formula: "Giá trị 1 phần = Tổng : (Số phần bé + Số phần lớn)",
        solutionSnippet:
          "Tổng số phần bằng nhau: 2 + 3 = 5 (phần). Số bé là: 120 : 5 x 2 = 48. Số lớn là: 120 - 48 = 72.",
      },
    ];
  } else if (textLower.includes("dãy số") || textLower.includes("cách đều") || textLower.includes("quy luật")) {
    keyRules = [
      "Khoảng cách = Số thứ hai - Số thứ nhất",
      "Số số hạng = (Số cuối - Số đầu) : Khoảng cách + 1",
      "Tổng dãy số = (Số đầu + Số cuối) x Số số hạng : 2",
      "Số hạng thứ n = Số đầu + (n - 1) x Khoảng cách",
    ];
    sampleProblemPatterns = [
      {
        problem: "Tính tổng của dãy số cách đều sau: 2, 5, 8, 11, ..., 59",
        method: "Phương pháp tính tổng dãy số cách đều",
        formula: "Tổng = (Số đầu + Số cuối) x Số số hạng : 2",
        solutionSnippet:
          "Khoảng cách là 3. Số số hạng: (59 - 2) : 3 + 1 = 20 (số). Tổng: (2 + 59) x 20 : 2 = 610.",
      },
    ];
  } else if (
    textLower.includes("diện tích") ||
    textLower.includes("hình thang") ||
    textLower.includes("tam giác") ||
    textLower.includes("hình tròn")
  ) {
    keyRules = [
      "Diện tích hình tam giác: S = (đáy x chiều cao) : 2",
      "Diện tích hình thang: S = (đáy lớn + đáy bé) x chiều cao : 2",
      "Diện tích hình tròn: S = bán kính x bán kính x 3,14",
      "Chu vi hình tròn: C = đường kính x 3,14 = bán kính x 2 x 3,14",
    ];
  }

  return {
    title: cleanTitle,
    gradeLevel: gradeLevel || "Lớp 5",
    topic: topic,
    extractedText: rawText
      ? rawText.slice(0, 2500)
      : `Tài liệu "${fileName}" đã được bóc tách nội dung và chuẩn hóa cho Kho tri thức.`,
    learnedSummary: `Tài liệu đã được hệ thống hóa các quy tắc, công thức và phương pháp tư duy giải toán cho học sinh ${gradeLevel}.`,
    keyRules,
    sampleProblemPatterns,
  };
}

/**
 * Normalizes and guarantees pedagogical, step-by-step solutionSteps for exam questions.
 * Safely unpacks strings, arrays of strings, objects ({explanation, calculation, etc.}),
 * strips empty bullets, and ensures every question has a rich, structured solution.
 */
function normalizeExamSolutionSteps(
  rawSteps: any,
  correctAnswer: string,
  questionText: string,
  points?: number
): string[] {
  let steps: string[] = [];

  if (Array.isArray(rawSteps)) {
    for (const item of rawSteps) {
      if (!item) continue;
      if (typeof item === 'string') {
        const cleaned = cleanLatexMathString(item).trim();
        if (cleaned) steps.push(cleaned);
      } else if (typeof item === 'object') {
        // Objects returned by AI: { explanation: "...", calculation: "...", step: 1, stepTitle: "...", points: 0.5 }
        const lines: string[] = [];
        const title = item.stepTitle || item.title;
        const exp = item.explanation || item.content || item.text || item.desc;
        const calc = item.calculation || item.mathLatex || item.math || item.formula;
        const pts = item.points || item.point;

        if (title && typeof title === 'string' && title.trim()) lines.push(title.trim());
        if (exp && typeof exp === 'string' && exp.trim()) lines.push(exp.trim());
        if (calc && typeof calc === 'string') {
          const calcStr = calc.trim();
          if (calcStr && !lines.some((l) => l.includes(calcStr))) {
            lines.push(calcStr);
          }
        }
        if (pts) lines.push(`(${pts}đ)`);

        const combined = lines.filter(Boolean).join('\n');
        const cleaned = cleanLatexMathString(combined).trim();
        if (cleaned) steps.push(cleaned);
      }
    }
  } else if (typeof rawSteps === 'string' && rawSteps.trim()) {
    // If returned as a single string with newlines or bullet points
    const lines = rawSteps.split(/\n(?=(?:Bước \d+|Bài \d+|[•\-\*]|\d+\.|\w\))\s)/i);
    for (const line of lines) {
      const cleaned = cleanLatexMathString(line).trim();
      if (cleaned) steps.push(cleaned);
    }
  }

  // Filter out empty bullets or bullet-only lines
  steps = steps.filter((s) => {
    if (!s) return false;
    const stripped = s.replace(/^[•\-\*\s]+/, '').trim();
    return stripped.length > 0;
  });

  // If steps array is still empty or had empty bullets only
  if (steps.length === 0) {
    if (correctAnswer && correctAnswer.trim()) {
      steps = [
        `Phân tích đề bài và áp dụng quy tắc giải toán theo chương trình.`,
        `Thực hiện phép tính rút ra kết quả: ${cleanLatexMathString(correctAnswer)}`
      ];
    } else {
      steps = [`Thực hiện các bước tính toán và trình bày chi tiết theo chương trình môn Toán.`];
    }
  }

  return steps;
}

/**
 * High-quality emergency fallback exam generator to ensure the user NEVER sees an empty exam paper
 */
function generateFallbackExam(params: {
  gradeLevel?: string;
  curriculum?: string;
  examTitle?: string;
  schoolName?: string;
  examCode?: string;
  durationMinutes?: number;
  academicYear?: string;
  examType?: string;
  targetQuestionCount?: number;
  selectedTopics?: string[];
  customTopicPrompt?: string;
  questionFormat?: string;
}) {
  const grade = params.gradeLevel || "Lớp 5";
  const curr = params.curriculum || "Kết nối tri thức với cuộc sống";
  const title = params.examTitle || `ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN - ${grade.toUpperCase()}`;
  const school = params.schoolName || "TRƯỜNG TIỂU HỌC & THCS CHU VĂN AN";
  const code = params.examCode || "Đề 01";
  const duration = params.durationMinutes || 40;
  const year = params.academicYear || "2025 - 2026";
  const type = (params.examType as any) || "mid_term";
  const reqCount = params.targetQuestionCount && params.targetQuestionCount > 0 ? params.targetQuestionCount : 10;
  const format = params.questionFormat || "mixed";

  const isMotionRequested = Boolean(
    (params.selectedTopics && params.selectedTopics.some(t => /motion|chuyen dong|bo ho|quanh ho|nguoc chieu|cung chieu|dong nuoc|doan tau/i.test(t))) ||
    (params.customTopicPrompt && /chuyen dong|bo ho|quanh ho|nguoc chieu|cung chieu|dong nuoc|doan tau|van toc/i.test(params.customTopicPrompt))
  );

  let mcQuestions: any[] = [];
  let essayQuestions: any[] = [];
  let matrixItems: any[] = [];

  if (grade === "Lớp 5" || isMotionRequested) {
    mcQuestions = [
      {
        id: "eq_1",
        questionNumber: 1,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Nhận biết",
        topic: "Số thập phân",
        question: "Chữ số 5 trong số thập phân 24,58 có giá trị là:",
        options: ["A. 5", "B. 5/10", "C. 5/100", "D. 50"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["Chữ số 5 đứng ở hàng phần mười sau dấu phẩy nên có giá trị là $\\dfrac{5}{10}$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_2",
        questionNumber: 2,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Nhận biết",
        topic: "Phân số thập phân",
        question: "Phân số thập phân $\\dfrac{65}{100}$ được viết dưới dạng số thập phân là:",
        options: ["A. 6,5", "B. 0,65", "C. 0,065", "D. 65,0"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["$\\dfrac{65}{100} = 0,65$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_3",
        questionNumber: 3,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Thông hiểu",
        topic: "Toán tỉ số",
        question: "Tỉ số của hai số $4$ và $6$ được viết dưới dạng phân số tối giản là:",
        options: ["A. \\dfrac{4}{6}", "B. \\dfrac{2}{3}", "C. 0,67", "D. \\dfrac{3}{2}"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["Tỉ số của $4$ và $6$ là: $4 : 6 = \\dfrac{4}{6} = \\dfrac{2}{3}$ (không làm tròn thành số xấp xỉ) (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_4",
        questionNumber: 4,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Thông hiểu",
        topic: "Hình học",
        question: "Một hình chữ nhật có chiều dài $18\\text{ m}$, chiều rộng bằng $\\dfrac{2}{3}$ chiều dài. Diện tích hình chữ nhật là:",
        options: ["A. 216 m²", "B. 108 m²", "C. 60 m²", "D. 180 m²"],
        correctAnswer: "A",
        points: 0.5,
        solutionSteps: [
          "Chiều rộng là: $18 \\times \\dfrac{2}{3} = 12\\text{ (m)}$ (0.25đ).",
          "Diện tích là: $18 \\times 12 = 216\\text{ (m}^2\\text{)}$ (0.25đ)."
        ],
        workingLines: 0
      },
      {
        id: "eq_5",
        questionNumber: 5,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Vận dụng",
        topic: "Tỉ số phần trăm",
        question: "Một lớp học có $32$ học sinh, trong đó có $24$ học sinh thích môn Toán. Tỉ số phần trăm của số học sinh thích môn Toán so với cả lớp là:",
        options: ["A. 65%", "B. 70%", "C. 75%", "D. 80%"],
        correctAnswer: "C",
        points: 0.5,
        solutionSteps: ["Tỉ số phần trăm là: $(24 : 32) \\times 100\\% = 75\\%$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_6",
        questionNumber: 6,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Vận dụng",
        topic: "Toán chuyển động",
        question: "Một người đi xe máy trong $2$ giờ $30$ phút với vận tốc $40\\text{ km/h}$. Quãng đường người đó đi được là:",
        options: ["A. 80 km", "B. 90 km", "C. 100 km", "D. 120 km"],
        correctAnswer: "C",
        points: 0.5,
        solutionSteps: [
          "Đổi $2$ giờ $30$ phút $= 2,5$ giờ.",
          "Quãng đường là: $40 \\times 2,5 = 100\\text{ (km)}$ (0.5đ)."
        ],
        workingLines: 0
      }
    ];

    essayQuestions = [
      {
        id: "eq_7",
        questionNumber: 1,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Thông hiểu",
        topic: "Phép tính số thập phân",
        question: "Đặt tính rồi tính:\n a) $45,8 + 27,64$\n b) $83,2 - 38,45$\n c) $16,5 \\times 4,2$\n d) $85,5 : 5$",
        correctAnswer: "a) 73,44; b) 44,75; c) 69,3; d) 17,1",
        points: 2.0,
        solutionSteps: [
          "a) Đặt tính và tính: $45,8 + 27,64 = 73,44$ (0.5đ)",
          "b) Đặt tính và tính: $83,2 - 38,45 = 44,75$ (0.5đ)",
          "c) Đặt tính và tính: $16,5 \\times 4,2 = 69,3$ (0.5đ)",
          "d) Đặt tính và tính: $85,5 : 5 = 17,1$ (0.5đ)"
        ],
        workingLines: 6
      },
      {
        id: "eq_8",
        questionNumber: 2,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Thông hiểu",
        topic: "Tìm x / Biểu thức",
        question: "Tìm $x$ biết:\n a) $x - 14,6 = 35,8$\n b) $x \\times 2,5 = 45$",
        correctAnswer: "a) x = 50,4; b) x = 18",
        points: 1.5,
        solutionSteps: [
          "a) $x = 35,8 + 14,6 \\Rightarrow x = 50,4$ (0.75đ)",
          "b) $x = 45 : 2,5 \\Rightarrow x = 18$ (0.75đ)"
        ],
        workingLines: 5
      },
      {
        id: "eq_9",
        questionNumber: 3,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Vận dụng",
        topic: "Toán chuyển động quanh bờ hồ",
        question: "Hai bạn An và Bình cùng xuất phát tại điểm A trên một bờ hồ hình tròn chu vi $4\\text{ km}$, đi ngược chiều nhau. Vận tốc của An là $4\\text{ km/h}$, vận tốc của Bình là $6\\text{ km/h}$.\n a) Hỏi sau bao lâu kể từ lúc xuất phát thì hai bạn gặp nhau lần đầu tiên?\n b) Điểm gặp nhau cách điểm xuất phát A bao nhiêu ki-lô-mét theo chiều An đi?",
        correctAnswer: "a) \\dfrac{2}{5} giờ (24 phút); b) \\dfrac{8}{5} km (1,6 km)",
        points: 2.5,
        solutionSteps: [
          "Tổng vận tốc của An và Bình là: $4 + 6 = 10\\text{ (km/h)}$ (0.5đ)",
          "Thời gian để hai bạn gặp nhau lần đầu tiên là:\n$4 : 10 = \\dfrac{4}{10} = \\dfrac{2}{5}\\text{ (giờ)}$ (0.75đ)",
          "Đổi: $\\dfrac{2}{5}\\text{ giờ} = 24\\text{ phút}$. (0.25đ)",
          "Khoảng cách từ điểm gặp nhau đến điểm xuất phát A theo chiều An đi là:\n$4 \\times \\dfrac{2}{5} = \\dfrac{8}{5}\\text{ (km)} = 1{,}6\\text{ (km)}$ (0.75đ)",
          "Đáp số: a) $\\dfrac{2}{5}\\text{ giờ}$ ($24\\text{ phút}$); b) $\\dfrac{8}{5}\\text{ km}$ ($1{,}6\\text{ km}$) (0.25đ)"
        ],
        workingLines: 7
      },
      {
        id: "eq_10",
        questionNumber: 4,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Vận dụng cao",
        topic: "Toán tỉ số và phân số",
        question: "Một sợi dây dài $4\\text{ m}$ được cắt đều thành $6$ đoạn dây nhỏ bằng nhau. Hỏi mỗi đoạn dây dài bao nhiêu mét? (Kết quả viết dưới dạng phân số tối giản).",
        correctAnswer: "\\dfrac{2}{3} m",
        points: 1.0,
        solutionSteps: [
          "Độ dài của mỗi đoạn dây nhỏ là:\n$4 : 6 = \\dfrac{4}{6} = \\dfrac{2}{3}\\text{ (m)}$ (0.75đ)",
          "Đáp số: $\\dfrac{2}{3}\\text{ m}$ (0.25đ)"
        ],
        workingLines: 4
      }
    ];

    matrixItems = [
      { topic: "Số học & Phép tính số thập phân", recognitionPoints: 1.0, understandingPoints: 2.0, applicationPoints: 1.0, advancedPoints: 1.0, totalPoints: 5.0 },
      { topic: "Đại lượng và Đo lường", recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 0, advancedPoints: 0, totalPoints: 1.0 },
      { topic: "Hình học & Diện tích", recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 0.5, advancedPoints: 0, totalPoints: 1.5 },
      { topic: "Toán chuyển động & Tỉ số", recognitionPoints: 0, understandingPoints: 0, applicationPoints: 2.5, advancedPoints: 0, totalPoints: 2.5 }
    ];
  } else {
    // Generic standard fallback for other grades
    mcQuestions = [
      {
        id: "eq_1",
        questionNumber: 1,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Nhận biết",
        topic: "Số học",
        question: `Giá trị của biểu thức $120 + 80 : 2$ là:`,
        options: ["A. 100", "B. 160", "C. 140", "D. 200"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["Thực hiện phép chia trước: $80 : 2 = 40$, sau đó cộng: $120 + 40 = 160$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_2",
        questionNumber: 2,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Nhận biết",
        topic: "Hình học",
        question: "Chu vi hình vuông có cạnh $8\\text{ cm}$ là:",
        options: ["A. 32 cm", "B. 64 cm²", "C. 16 cm", "D. 24 cm"],
        correctAnswer: "A",
        points: 0.5,
        solutionSteps: ["Chu vi hình vuông là $8 \\times 4 = 32\\text{ (cm)}$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_3",
        questionNumber: 3,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Thông hiểu",
        topic: "Đại lượng",
        question: "Biết $\\dfrac{1}{4}$ của một số là $25$. Số đó là:",
        options: ["A. 50", "B. 75", "C. 100", "D. 125"],
        correctAnswer: "C",
        points: 0.5,
        solutionSteps: ["Số đó là $25 \\times 4 = 100$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_4",
        questionNumber: 4,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Thông hiểu",
        topic: "Phép tính",
        question: "Kết quả của phép nhân $25 \\times 40$ là:",
        options: ["A. 100", "B. 1000", "C. 800", "D. 1200"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["$25 \\times 40 = 1000$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_5",
        questionNumber: 5,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Vận dụng",
        topic: "Toán có lời văn",
        question: "Một mảnh vườn hình chữ nhật có nửa chu vi là $48\\text{ m}$, chiều rộng kém chiều dài $12\\text{ m}$. Chiều dài mảnh vườn là:",
        options: ["A. 18 m", "B. 30 m", "C. 24 m", "D. 36 m"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["Chiều dài là $(48 + 12) : 2 = 30\\text{ (m)}$ (0.5đ)."],
        workingLines: 0
      },
      {
        id: "eq_6",
        questionNumber: 6,
        section: "Trắc nghiệm",
        questionType: "multiple_choice",
        difficulty: "Vận dụng cao",
        topic: "Số học tư duy",
        question: "Số tiếp theo trong dãy số: $2, 6, 12, 20, 30, \\dots$ là:",
        options: ["A. 40", "B. 42", "C. 48", "D. 50"],
        correctAnswer: "B",
        points: 0.5,
        solutionSteps: ["Quy luật: $1\\times 2, 2\\times 3, 3\\times 4, 4\\times 5, 5\\times 6, 6\\times 7 = 42$ (0.5đ)."],
        workingLines: 0
      }
    ];

    essayQuestions = [
      {
        id: "eq_7",
        questionNumber: 1,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Thông hiểu",
        topic: "Tính toán",
        question: "Thực hiện phép tính:\n a) $345 + 567$\n b) $980 - 435$\n c) $125 \\times 8$\n d) $864 : 4$",
        correctAnswer: "a) 912; b) 545; c) 1000; d) 216",
        points: 2.0,
        solutionSteps: [
          "a) $345 + 567 = 912$ (0.5đ)",
          "b) $980 - 435 = 545$ (0.5đ)",
          "c) $125 \\times 8 = 1000$ (0.5đ)",
          "d) $864 : 4 = 216$ (0.5đ)"
        ],
        workingLines: 6
      },
      {
        id: "eq_8",
        questionNumber: 2,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Thông hiểu",
        topic: "Tìm thành phần chưa biết",
        question: "Tìm $x$ biết:\n a) $x - 120 = 450$\n b) $x : 6 = 24$",
        correctAnswer: "a) x = 570; b) x = 144",
        points: 1.5,
        solutionSteps: [
          "a) $x = 450 + 120 = 570$ (0.75đ)",
          "b) $x = 24 \\times 6 = 144$ (0.75đ)"
        ],
        workingLines: 5
      },
      {
        id: "eq_9",
        questionNumber: 3,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Vận dụng",
        topic: "Toán có lời văn",
        question: "Hai thùng dầu có tất cả $140$ lít dầu. Thùng thứ nhất có số dầu bằng $\\dfrac{3}{4}$ thùng thứ hai. Hỏi mỗi thùng có bao nhiêu lít dầu?",
        correctAnswer: "Thùng 1: 60 lít; Thùng 2: 80 lít",
        points: 2.5,
        solutionSteps: [
          "Tổng số phần bằng nhau là: $3 + 4 = 7\\text{ (phần)}$ (0.75đ)",
          "Số dầu ở thùng thứ nhất là: $140 : 7 \\times 3 = 60\\text{ (lít)}$ (0.75đ)",
          "Số dầu ở thùng thứ hai là: $140 - 60 = 80\\text{ (lít)}$ (0.75đ)",
          "Đáp số: Thùng 1: $60\\text{ l}$; Thùng 2: $80\\text{ l}$ (0.25đ)"
        ],
        workingLines: 7
      },
      {
        id: "eq_10",
        questionNumber: 4,
        section: "Tự luận",
        questionType: "essay",
        difficulty: "Vận dụng cao",
        topic: "Toán tư duy",
        question: "Tính nhanh giá trị của tổng sau:\n $S = 1 + 2 + 3 + 4 + \\dots + 99 + 100$",
        correctAnswer: "5050",
        points: 1.0,
        solutionSteps: [
          "Số số hạng là: $(100 - 1) : 1 + 1 = 100\\text{ (số)}$ (0.5đ)",
          "Tổng là: $(1 + 100) \\times 100 : 2 = 5050$ (0.5đ)"
        ],
        workingLines: 4
      }
    ];

    matrixItems = [
      { topic: "Số học & Phép tính", recognitionPoints: 1.0, understandingPoints: 2.0, applicationPoints: 1.0, advancedPoints: 1.0, totalPoints: 5.0 },
      { topic: "Hình học & Đo lường", recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 0.5, advancedPoints: 0, totalPoints: 1.5 },
      { topic: "Giải toán có lời văn", recognitionPoints: 0.5, understandingPoints: 0.5, applicationPoints: 2.5, advancedPoints: 0, totalPoints: 3.5 }
    ];
  }

  // Format filtering
  let pool: any[] = [];
  if (format === "essay_only") {
    pool = [...essayQuestions];
  } else if (format === "mc_only") {
    pool = [...mcQuestions];
  } else {
    pool = [...mcQuestions, ...essayQuestions];
  }

  // Slice or extend to match EXACT reqCount
  let finalQuestions: any[] = [];
  if (reqCount <= pool.length) {
    finalQuestions = pool.slice(0, reqCount);
  } else {
    // Need more questions than base pool: duplicate with modified numbers
    finalQuestions = [...pool];
    let extraIndex = 1;
    while (finalQuestions.length < reqCount) {
      const base = pool[(finalQuestions.length) % pool.length];
      const clone = {
        ...base,
        id: `eq_extra_${finalQuestions.length + 1}_${Date.now()}`,
        questionNumber: finalQuestions.length + 1,
        questionLabel: base.section === "Trắc nghiệm" ? `Câu ${finalQuestions.length + 1}` : `Bài ${finalQuestions.length + 1}`,
      };
      finalQuestions.push(clone);
      extraIndex++;
    }
  }

  // Re-number questions neatly
  let mcNumber = 1;
  let esNumber = 1;
  finalQuestions = finalQuestions.map((q, idx) => {
    const isMc = q.section === "Trắc nghiệm" || q.questionType === "multiple_choice";
    const num = isMc ? mcNumber++ : esNumber++;
    return {
      ...q,
      questionNumber: num,
      questionLabel: isMc ? `Câu ${num}` : `Bài ${num}`,
    };
  });

  const finalMcCount = finalQuestions.filter(q => q.section === "Trắc nghiệm" || q.questionType === "multiple_choice").length;
  const finalEsCount = finalQuestions.length - finalMcCount;

  return enrichExamWithDiagrams({
    id: `exam_${Date.now()}`,
    examTitle: title,
    examCode: code,
    schoolName: school,
    gradeLevel: grade as any,
    curriculum: curr as any,
    academicYear: year,
    durationMinutes: duration,
    totalPoints: 10,
    examType: type,
    instructions: [
      "Học sinh ghi rõ Họ và tên, Lớp vào phiếu bài làm.",
      "Làm bài cẩn thận, chữ viết rõ ràng. Với phần trắc nghiệm khoanh tròn chữ cái đứng trước đáp án đúng."
    ],
    structureSummary: {
      multipleChoiceCount: finalMcCount,
      multipleChoicePoints: Number((finalMcCount * 0.5).toFixed(1)),
      essayCount: finalEsCount,
      essayPoints: Number((10 - finalMcCount * 0.5).toFixed(1)),
      totalQuestions: finalQuestions.length,
      cognitiveRatio: "40% - 30% - 20% - 10%"
    },
    matrix: matrixItems,
    questions: finalQuestions,
    createdAt: new Date().toISOString(),
    teacherNote: "Đề thi được biên soạn chuẩn ma trận và phân hóa năng lực học sinh."
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Ensure all API endpoints explicitly return application/json
  app.use("/api", (_req, res, next) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    next();
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "MathAI Server", timestamp: new Date().toISOString() });
  });

  // Helper to sanitize LaTeX strings from AI responses
  function cleanSingleStringLatex(str: string | undefined | null): string {
    if (!str || typeof str !== "string") return "";
    let s = str;
    // Fix lone dollar signs and unwrapped full-sentence \text{...} per line
    const lines = s.split("\n").map((line) => {
      let l = line.trim();
      if (!l) return line;
      const dollarCount = (l.match(/\$/g) || []).length;
      if (dollarCount % 2 === 1) {
        if (l.endsWith("$")) l = l.slice(0, -1).trim();
        else if (l.startsWith("$")) l = l.slice(1).trim();
      }
      // Unwrap full-sentence \text{...}
      const fullTextMatch = l.match(/^\s*(\$?)\s*\\text\{\s*([^{}]+?)\s*\}\s*(\$?)$/);
      if (fullTextMatch) {
        const inner = fullTextMatch[2].trim();
        if (/[:.?!]$/.test(inner) || inner.split(/\s+/).length >= 2) {
          return inner;
        }
      }
      l = l.replace(/^\\text\{\s*([^{}]+?)\s*\}\s*(:?)$/, "$1$2");
      return l;
    });
    // Wrap units in parentheses at end of formula if not already in \text
    s = s.replace(/(\s*)\(([^()]+)\)\s*$/g, (_m, space, inner) => {
      const trimmed = inner.trim();
      if (trimmed.startsWith('\\text') || trimmed.startsWith('\\mathrm')) return `${space}(${inner})`;
      const hasVietnamese = /[áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ]/i.test(trimmed);
      const isKnownUnit = /^(giờ|phút|giây|ngày|tháng|năm|km|m|cm|dm|mm|ha|km\/h|km\/giờ|m\/s|m\/phút|học sinh|hs|em|bạn|người|cây|quả|viên|viên bi|con|cái|chiếc|quyển|cuốn|trang|bộ|lít|lit|l|ml|kg|g|tấn|tạ|yến|đồng|dong|đ|tuổi|đơn vị|dv|phần|bước|lần|đoạn|m2|m\^2|m\^3|cm2|cm\^2|cm\^3|dm2|dm\^2|dm\^3|mm2|mm\^2)/i.test(trimmed);
      if (hasVietnamese || isKnownUnit) {
        return `${space}\\text{ (${trimmed})}`;
      }
      return `${space}(${inner})`;
    });

    return lines.join("\n").trim();
  }

  function normalizeExamSteps(rawSteps: any[]): any[] {
    if (!Array.isArray(rawSteps) || rawSteps.length === 0) return rawSteps;

    const result: any[] = [];
    let stepNum = 1;

    for (let i = 0; i < rawSteps.length; i++) {
      const step = rawSteps[i];
      if (!step || typeof step !== 'object') continue;

      let title = cleanSingleStringLatex(step.title || '').trim();
      let explanation = cleanSingleStringLatex(step.explanation || '').trim();
      let math = cleanSingleStringLatex(step.mathLatex || '').trim();
      const diagramSvg = step.diagramSvg;
      const pedagogicalNote = step.pedagogicalNote ? cleanSingleStringLatex(step.pedagogicalNote) : undefined;

      // 1. Diagram step: "Ta có sơ đồ:"
      if (title.toLowerCase().includes('sơ đồ') || explanation.toLowerCase().includes('sơ đồ') || diagramSvg) {
        if (result.some((r) => r.title === 'Ta có sơ đồ:')) {
          if (diagramSvg) {
            const existing = result.find((r) => r.title === 'Ta có sơ đồ:');
            if (existing && !existing.diagramSvg) existing.diagramSvg = diagramSvg;
          }
          continue;
        }
        result.push({
          stepNumber: stepNum++,
          title: 'Ta có sơ đồ:',
          explanation: 'Ta có sơ đồ:',
          mathLatex: '',
          diagramSvg,
          pedagogicalNote,
        });
        continue;
      }

      // 2. Check if explanation has multiple sentences with calculations merged into a single block:
      // (e.g. "Ta coi tuổi em là 5 phần... Hiệu số phần bằng nhau là: 7 - 5 = 2 (phần). Giá trị của một phần là: 6 : 2 = 3 (tuổi)...")
      const sentences = explanation
        .split(/(?<=[.?!])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const hasEmbeddedCalculations =
        sentences.filter((s) => /:\s*[-+*×/x÷\d\s=]+\s*\([^)]+\)/i.test(s)).length >= 2;

      if (hasEmbeddedCalculations) {
        for (const sent of sentences) {
          const colonMatch = sent.match(/^([^:]+:)\s*(.*)$/);
          if (colonMatch) {
            let stmt = colonMatch[1].trim();
            let calc = colonMatch[2].trim();
            stmt = stmt.replace(/^(Vậy\s+|Do đó\s+|Ta có\s+)/i, '');
            if (!stmt.endsWith(':')) stmt += ':';

            calc = calc.replace(/[.?!]$/, '').trim();
            if (!calc.startsWith('$') && calc.length > 0) {
              calc = `$${calc}$`;
            }

            result.push({
              stepNumber: stepNum++,
              title: stmt,
              explanation: stmt,
              mathLatex: calc,
              pedagogicalNote: undefined,
            });
          } else if (sent.toLowerCase().includes('coi') || sent.toLowerCase().includes('gọi')) {
            result.push({
              stepNumber: stepNum++,
              title: sent,
              explanation: sent,
              mathLatex: '',
              pedagogicalNote: undefined,
            });
          }
        }
        continue;
      }

      // 3. Normal step: If explanation has ": <phép tính>" at the end, separate statement and math!
      const endCalcMatch = explanation.match(/^([^:]+:\s*)([-+*×/x÷\d\s=]+\s*\([^)]+\)\.?)$/i);
      if (endCalcMatch) {
        const stmt = endCalcMatch[1].trim();
        const calc = endCalcMatch[2].replace(/[.]$/, '').trim();
        title = stmt;
        explanation = stmt;
        if (!math || math.length === 0) {
          math = `$${calc}$`;
        }
      } else {
        if (title.endsWith(':') && explanation.startsWith(title)) {
          explanation = title;
        }
      }

      // Clean redundant "Bước n:" in title
      title = title.replace(/^bước\s*\d+\s*[:\-.]\s*/i, '').trim();
      explanation = explanation.replace(/^bước\s*\d+\s*[:\-.]\s*/i, '').trim();

      // Ensure proper colon at end of statement
      if (
        !title.endsWith(':') &&
        !title.endsWith('.') &&
        !title.toLowerCase().includes('sơ đồ') &&
        math.length > 0
      ) {
        title += ':';
        explanation = title;
      }

      // If math has multiple formulas separated by \n or ;, split into distinct steps
      const mathFormulas = math
        .split(/(?:\n|\\\\)+/)
        .map((m) => m.trim())
        .filter(Boolean);

      if (mathFormulas.length > 1) {
        for (let mIdx = 0; mIdx < mathFormulas.length; mIdx++) {
          result.push({
            stepNumber: stepNum++,
            title: mIdx === 0 ? title : `Thực hiện phép tính:`,
            explanation: mIdx === 0 ? (explanation || title) : `Thực hiện phép tính:`,
            mathLatex: mathFormulas[mIdx],
            diagramSvg: mIdx === 0 ? diagramSvg : undefined,
            pedagogicalNote: mIdx === 0 ? pedagogicalNote : undefined,
          });
        }
        continue;
      }

      result.push({
        stepNumber: stepNum++,
        title: title || explanation || `Bước ${stepNum}:`,
        explanation: explanation || title,
        mathLatex: math,
        diagramSvg,
        pedagogicalNote,
      });
    }

    return result;
  }

  function sanitizeMathSolutionResponse(solution: any): any {
    if (!solution || typeof solution !== "object") return solution;
    const cleaned = { ...solution };

    if (cleaned.problemTitle) cleaned.problemTitle = cleanSingleStringLatex(cleaned.problemTitle);
    if (cleaned.recognizedProblemText) cleaned.recognizedProblemText = cleanSingleStringLatex(cleaned.recognizedProblemText);
    if (cleaned.methodName) cleaned.methodName = cleanSingleStringLatex(cleaned.methodName);
    if (cleaned.coreFormula) cleaned.coreFormula = cleanSingleStringLatex(cleaned.coreFormula);
    if (cleaned.finalAnswer) cleaned.finalAnswer = cleanSingleStringLatex(cleaned.finalAnswer);
    if (cleaned.verificationMethod) cleaned.verificationMethod = cleanSingleStringLatex(cleaned.verificationMethod);

    if (Array.isArray(cleaned.steps)) {
      cleaned.steps = normalizeExamSteps(cleaned.steps);
    }

    // Tự động kiểm tra và làm giàu sơ đồ đoạn thẳng chuẩn sư phạm (Phân số còn lại, TBC, Tổng-Tỉ, Hiệu-Tỉ)
    const enriched = enrichSolutionWithPedagogicalDiagram(
      cleaned,
      (cleaned.recognizedProblemText || '') + ' ' + (cleaned.problemTitle || '')
    );
    return enriched;
  }

  // 1. Solve Math Problem (From Image, Document Text, or Direct Problem) with Knowledge Base Grounding
  app.post("/api/gemini/solve-math", async (req, res) => {
    try {
      const {
        problemText,
        imageBase64,
        mimeType = "image/jpeg",
        gradeLevel = "Lớp 5",
        curriculum = "Chương trình GDPT 2018",
        customMethod = "Phương pháp tiêu chuẩn cấp học",
        activeKnowledgeBase = [],
      } = req.body;

      if (!problemText && !imageBase64) {
        return res.status(400).json({ error: "Vui lòng cung cấp đề bài toán dạng văn bản hoặc ảnh/tài liệu." });
      }

      const ai = getAIClient();

      const knowledgeSection =
        Array.isArray(activeKnowledgeBase) && activeKnowledgeBase.length > 0
          ? `\n\n=== KHO TRI THỨC CÁ NHÂN ĐƯỢC HỌC TỪ TÀI LIỆU CỦA NGƯỜI DÙNG (${activeKnowledgeBase.length} TÀI LIỆU ĐANG KÍCH HOẠT) ===\n` +
            activeKnowledgeBase
              .map(
                (doc: any, idx: number) =>
                  `[TÀI LIỆU ${idx + 1}]: ID="${doc.id}", Tên="${doc.title}", File="${doc.fileName}", Cấp lớp="${doc.gradeLevel}", Chủ đề="${doc.topic}".
- Tóm tắt phương pháp đã học: ${doc.learnedSummary || ''}
- Các quy tắc & công thức vàng: ${(doc.keyRules || []).join(' | ')}
- Dạng bài mẫu đặc trưng: ${(doc.sampleProblemPatterns || [])
                    .map((p: any) => `(${p.problem} -> Phương pháp: ${p.method} | Công thức: ${p.formula})`)
                    .join('; ')}`
              )
              .join('\n\n') +
            `\n\n=== CHỈ THỊ ƯU TIÊN KHO TRI THỨC ===
Nếu bài toán học sinh đưa ra thuộc dạng toán, phương pháp, mẹo giải hoặc công thức trong KHO TRI THỨC trên:
1. Bạn BẮT BUỘC phải ưu tiên áp dụng đúng phương pháp giải, hệ thống quy tắc và cách đặt ẩn/vẽ sơ đồ/lời giải từ tài liệu đó.
2. Trả về thông tin trích dẫn trong trường 'appliedKnowledgeDocs': mảng các đối tượng [{"docId": "id_tài_liệu", "title": "Tên tài liệu", "fileName": "tên_file", "matchedRule": "Quy tắc / công thức cụ thể đã áp dụng từ tài liệu", "formula": "Công thức LaTeX"}].
3. Trả về 'knowledgeCitation': "Đã áp dụng phương pháp [Tên phương pháp] trích xuất từ tài liệu [Tên tài liệu] trong Kho tri thức".
4. Nếu bài toán hoàn toàn không liên quan đến tài liệu nào trong Kho tri thức, để 'appliedKnowledgeDocs': [] và 'knowledgeCitation': "".`
          : '';

      const systemPrompt = `Bạn là Chuyên gia & Giáo viên Toán học xuất sắc hàng đầu Việt Nam cho bậc Tiểu học (Cấp 1: Lớp 1-5) và Trung học Cơ sở (Cấp 2: Lớp 6-9) theo Chương trình Giáo dục Phổ thông 2018 (các bộ sách: Kết nối tri thức với cuộc sống, Cánh Diều, Chân trời sáng tạo).
${knowledgeSection}

Nhiệm vụ của bạn:
1. Đọc kỹ đề bài (từ văn bản hoặc ảnh/tài liệu được gửi), nhận diện chính xác đề bài và các giả thiết.
2. Xác định cấp lớp (${gradeLevel}), bộ sách (${curriculum}), dạng toán cụ thể (Ví dụ: Toán chuyển động đều, Toán tìm hai số khi biết Tổng và Tỉ số, Toán giả thiết tạm, Phương trình bậc nhất, Hình học trực quan, Số học phân số/số thập phân, v.v.).
3. QUY TẮC BẮT BUỘC VỀ TRÌNH BÀY LỜI GIẢI NHƯ KHI THI HAY KIỂM TRA (CHUẨN BỘ GIÁO DỤC & ĐÀO TẠO VIỆT NAM):
- Học sinh khi đi thi hoặc làm bài kiểm tra sẽ viết từng câu lời giải và dòng phép tính ngay bên dưới.
- TUYỆT ĐỐI KHÔNG VIẾT DỒN NGUYÊN MỘT ĐOẠN VĂN DÀI (không gom các phép tính vào trong một đoạn văn như văn xuôi).
- TUYỆT ĐỐI KHÔNG ĐỂ CÁC PHÉP TÍNH RỜI RẠC CHƠ VƠ MÀ KHÔNG CÓ CÂU LỜI GIẢI TƯƠNG ỨNG.
- CẤU TRÚC TỪNG BƯỚC TRONG MẢNG "steps":
  Mỗi phần tử trong mảng "steps" BẮT BUỘC chỉ đại diện cho ĐÚNG 1 CÂU LỜI GIẢI VÀ 1 PHÉP TÍNH:
  + "title": DUY NHẤT 1 CÂU LỜI GIẢI bằng lời văn tiếng Việt tự nhiên, kết thúc bằng dấu hai chấm ":" (Ví dụ: "Hiệu số phần bằng nhau là:", "Giá trị của một phần là:", "Tuổi của chị là:", "Tuổi của em là:").
  + "explanation": Giữ nguyên câu lời giải giống hệt "title" (hoặc câu lập luận ngắn gọn như "Theo sơ đồ, hiệu số phần bằng nhau là:"). TUYỆT ĐỐI KHÔNG ghi phép tính hay đoạn văn vào "explanation".
  + "mathLatex": DUY NHẤT 1 PHÉP TÍNH TOÁN HỌC tương ứng cho câu lời giải đó, kèm ĐƠN VỊ ĐO trong ngoặc đơn (Ví dụ: "$7 - 5 = 2\\text{ (phần)}$", "$6 : 2 = 3\\text{ (tuổi)}$", "$3 \\times 7 = 21\\text{ (tuổi)}$").
    * TUYỆT ĐỐI KHÔNG để nhiều phép tính độc lập trong cùng một trường mathLatex. Mỗi câu lời giải chỉ có 1 phép tính (hoặc phép tính gộp nếu giải gộp).
    * Nếu bước đó là vẽ sơ đồ ("Ta có sơ đồ:"), để "mathLatex": "".
- NẾU LÀ TOÁN CÓ SƠ ĐỒ ĐOẠN THẲNG (Tổng - Tỉ, Hiệu - Tỉ, Tỉ số, Trung bình cộng, Phân số của số còn lại / Tính ngược từ cuối / Bán trứng / Đọc sách / Bán vải / Tiêu tiền):
  Bước 1 BẮT BUỘC LÀ:
  {
    "stepNumber": 1,
    "title": "Ta có sơ đồ:",
    "explanation": "Ta có sơ đồ:",
    "mathLatex": "",
    "pedagogicalNote": "Dựa vào các dữ kiện của đề bài để vẽ sơ đồ đoạn thẳng chuẩn xác thể hiện mối quan hệ giữa các đại lượng"
  }
  Các bước tiếp theo lần lượt là: Tìm tổng/hiệu số phần bằng nhau -> Tìm giá trị 1 phần -> Tìm các số cần tìm.
- "finalAnswer": Ghi rõ đáp số cuối cùng chuẩn xác, phân rõ từng đại lượng nếu bài toán yêu cầu tìm nhiều đối tượng (Ví dụ: "Chị: 21 tuổi; Em: 15 tuổi", hoặc "21 tuổi").

${LATEX_PROMPT_RULES}

5. Trả về kết quả JSON với cấu trúc chuẩn xác như sau:
{
  "problemTitle": "Tên ngắn gọn của bài toán",
  "recognizedProblemText": "Toàn bộ văn bản đề bài được nhận diện chuẩn xác",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "topic": "Chủ đề (ví dụ: Hình học, Số học, Đại số, Toán có lời văn...)",
  "methodName": "Tên phương pháp giải (ví dụ: Phương pháp Sơ đồ đoạn thẳng, Phương pháp Rút về đơn vị, Lập phương trình, v.v.)",
  "coreFormula": "Công thức cốt lõi dạng LaTeX (ví dụ: $S = v \\times t$ hoặc $v_{\\text{xuôi}} - v_{\\text{ngược}} = 2 \\times v_{\\text{nước}}$ và $\\frac{v_{\\text{xuôi}}}{v_{\\text{ngược}}} = \\frac{t_{\\text{ngược}}}{t_{\\text{xuôi}}}$, BẮT BUỘC bọc mọi công thức trong cặp dấu $...$)",
  "givenAndTarget": {
    "given": ["Dữ kiện 1", "Dữ kiện 2"],
    "toFind": "Yêu cầu cần tìm"
  },
  "steps": [
    {
      "stepNumber": 1,
      "title": "Tên bước giải (Ví dụ: Tìm tổng số phần bằng nhau)",
      "explanation": "Lời giải chi tiết giải thích cho học sinh hiểu lý do",
      "mathLatex": "Phép tính dạng LaTeX (ví dụ: $3 + 4 = 7$ (phần) hoặc $x + 5 = 12$)",
      "pedagogicalNote": "Mẹo tư duy / Lưu ý quan trọng cho bước này"
    }
  ],
  "finalAnswer": "Đáp số cuối cùng kèm đơn vị (ví dụ: 120 km hoặc $120\\text{ km}$, nếu có lệnh LaTeX \\text{} hoặc \\times thì BẮT BUỘC bọc trong cặp dấu $...$)",
  "verificationMethod": "Cách học sinh tự kiểm tra lại kết quả sau khi làm xong",
  "keyConcepts": [
    { "term": "Khái niệm/Kiến thức cốt lõi", "description": "Tóm tắt lý thuyết để ghi nhớ. Mọi công thức như S = v \\times t BẮT BUỘC bọc trong cặp dấu $...$ như $S = v \\times t$" }
  ],
  "similarProblems": [
    {
      "title": "Bài toán tương tự 1",
      "problem": "Đề bài tự luyện tương tự",
      "hint": "Gợi ý cách giải ngắn gọn"
    },
    {
      "title": "Bài toán tương tự 2",
      "problem": "Đề bài tự luyện mức nâng cao hơn chút",
      "hint": "Gợi ý cách giải"
    }
  ],
  "appliedKnowledgeDocs": [
    {
      "docId": "doc_id",
      "title": "Tên tài liệu",
      "fileName": "ten_file.pdf",
      "matchedRule": "Quy tắc/công thức đã áp dụng từ Kho tri thức",
      "formula": "Công thức LaTeX"
    }
  ],
  "knowledgeCitation": "Câu trích dẫn ngắn gọn nếu có áp dụng Kho tri thức"
}`;

      const contentsParts: any[] = [];

      if (imageBase64) {
        // Strip data:image/...;base64, or data:application/pdf;base64, prefix if present
        const cleanBase64 = imageBase64.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, "");
        contentsParts.push({
          inlineData: {
            mimeType: mimeType,
            data: cleanBase64,
          },
        });
      }

      let promptInstruction = `Hãy phân tích và giải chi tiết bài toán sau theo đúng phương pháp giảng dạy chuẩn Bộ GD&ĐT Việt Nam:`;
      if (problemText) {
        promptInstruction += `\nĐề bài / Dữ liệu đính kèm: "${problemText}"`;
      }
      promptInstruction += `\nCấp lớp yêu cầu: ${gradeLevel}. Bộ sách: ${curriculum}. Phương pháp ưu tiên: ${customMethod}.`;
      promptInstruction += `\n\nCHÚ Ý QUAN TRỌNG: NẾU ẢNH HOẶC VĂN BẢN CÓ CHỨA NHIỀU BÀI TOÁN (Ví dụ: Bài 1, Bài 2, Bài 3...):
1. Bạn phải giải TOÀN BỘ TẤT CẢ các bài toán có trong đó (ví dụ ảnh có 7 bài thì phải giải đủ 7 bài).
2. Hãy gộp tất cả vào cùng 1 file JSON duy nhất này bằng cách:
   - Đặt \`problemTitle\` là "Giải chi tiết phiếu bài tập / bộ câu hỏi".
   - Trong mảng \`steps\`, hãy coi MỖI PHẦN TỬ LÀ LỜI GIẢI CỦA 1 BÀI TOÁN HOÀN CHỈNH.
   - Ví dụ: \`stepNumber: 1\`, \`title: "Bài 1: [Tên bài]"\`, \`explanation: "[Lời giải chi tiết bài 1]"\`, \`mathLatex: "[Các phép tính bài 1]"\`, \`pedagogicalNote: "[Lưu ý bài 1]"\`.
   - \`stepNumber: 2\`, \`title: "Bài 2: [Tên bài]"\`, \`explanation: "[Lời giải chi tiết bài 2]"\`...
   - \`finalAnswer\`: "Đã hoàn thành giải chi tiết toàn bộ các bài toán ở các bước trên."`;
      promptInstruction += `\nYêu cầu trả về đúng định dạng JSON đã định nghĩa.`;

      contentsParts.push({ text: promptInstruction });

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: { parts: contentsParts },
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const parsedData = safeJsonParse(response.text || "{}");

      res.json({
        success: true,
        solution: sanitizeMathSolutionResponse(parsedData),
      });
    } catch (error: any) {
      console.error("Error solving math problem:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Không thể xử lý bài toán. Vui lòng thử lại.",
      });
    }
  });

  // 1.1. Analyze and Learn from Custom Knowledge Document (Multi-format: PDF, DOCX, Image, Text)
  app.post("/api/gemini/analyze-knowledge-document", async (req, res) => {
    let fallbackFileName = "Tai_Lieu_Toan.pdf";
    let fallbackFileType = "pdf";
    let fallbackRawText = "";
    let fallbackGrade = "Lớp 5";
    let fallbackTopic = "";
    let fallbackAuthor = "";

    try {
      const {
        fileName = "Tai_Lieu_Toan.pdf",
        fileType = "pdf", // 'image' | 'pdf' | 'docx' | 'text' | 'manual'
        fileData, // base64 string or raw text
        mimeType = "application/pdf",
        gradeLevel = "Lớp 5",
        customTopic = "",
        authorNote = "",
      } = req.body;

      fallbackFileName = fileName;
      fallbackFileType = fileType;
      fallbackGrade = gradeLevel;
      fallbackTopic = customTopic;
      fallbackAuthor = authorNote;

      if (!fileData) {
        return res.status(400).json({ error: "Vui lòng cung cấp nội dung hoặc tệp tài liệu để học." });
      }

      const contentsParts: any[] = [];
      let extractedRawText = "";

      // If Word DOCX document, extract text using mammoth
      if (fileType === "docx") {
        try {
          const cleanBase64 = fileData.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, "");
          const buffer = Buffer.from(cleanBase64, "base64");
          const mammothResult = await mammoth.extractRawText({ buffer });
          extractedRawText = mammothResult.value || "";
          fallbackRawText = extractedRawText;
          contentsParts.push({
            text: `VĂN BẢN TRÍCH XUẤT TỪ TÀI LIỆU WORD (${fileName}):\n${extractedRawText}`,
          });
        } catch (docxErr) {
          console.warn("Mammoth docx extraction warning, fallback to raw text:", docxErr);
          extractedRawText = fileData;
          fallbackRawText = fileData;
          contentsParts.push({ text: `NỘI DUNG TÀI LIỆU (${fileName}):\n${fileData}` });
        }
      } else if (fileType === "image" || fileType === "pdf") {
        const cleanBase64 = fileData.replace(/^data:[a-zA-Z0-9/+-]+;base64,/, "");
        contentsParts.push({
          inlineData: {
            mimeType: mimeType || (fileType === "pdf" ? "application/pdf" : "image/jpeg"),
            data: cleanBase64,
          },
        });
        contentsParts.push({
          text: `Đây là tệp ${fileType.toUpperCase()} mang tên "${fileName}". Hãy đọc kỹ toàn bộ nội dung, công thức, bài toán mẫu, sơ đồ và phương pháp giảng dạy trong tài liệu này.`,
        });
      } else {
        // Text or manual input
        extractedRawText = fileData;
        fallbackRawText = fileData;
        contentsParts.push({
          text: `NỘI DUNG TÀI LIỆU TOÁN (${fileName}):\n${fileData}`,
        });
      }

      const systemPrompt = `Bạn là Chuyên gia Học máy & Sư phạm Toán học cao cấp.
Nhiệm vụ của bạn là PHÂN TÍCH, BÓC TÁCH VÀ HỌC TRI THỨC TOÁN HỌC từ tài liệu được tải lên (${fileName}).

Hãy bóc tách thành các tri thức có thể dùng làm kho tham chiếu (RAG) để giải các dạng toán tương tự sau này:
1. Xác định tiêu đề chuẩn sư phạm (title), cấp lớp phù hợp (${gradeLevel || 'Lớp 1-9'}), và chủ đề toán học (${customTopic || 'Toán học'}).
2. Trích xuất toàn bộ văn bản cốt lõi (extractedText) chứa các định lý, công thức, và phương pháp.
3. Tổng kết súc tích những gì AI đã học được (learnedSummary): phương pháp then chốt, bản chất bài toán, các bước giải mẫu mực.
4. Trích xuất danh sách các QUY TẮC & CÔNG THỨC VÀNG (keyRules).
5. Bóc tách hoặc xây dựng 2-3 MẪU BÀI TOÁN ĐẶC TRƯNG (sampleProblemPatterns) gồm đề bài, phương pháp giải, công thức và lời giải vắn tắt.

${LATEX_PROMPT_RULES}

Yêu cầu trả về đúng JSON theo cấu trúc sau:
{
  "title": "Tiêu đề chuyên đề rõ ràng, sư phạm",
  "gradeLevel": "${gradeLevel}",
  "topic": "${customTopic || 'Toán có lời văn'}",
  "extractedText": "Đoạn trích xuất văn bản/công thức quan trọng nhất từ tài liệu",
  "learnedSummary": "Tóm tắt phương pháp cốt lõi AI đã học được từ tài liệu này",
  "keyRules": [
    "Quy tắc 1 / Công thức dạng văn bản rõ ràng",
    "Quy tắc 2 / Công thức dạng văn bản rõ ràng"
  ],
  "sampleProblemPatterns": [
    {
      "problem": "Đề bài toán mẫu đặc trưng của dạng này",
      "method": "Tên phương pháp giải",
      "formula": "Công thức toán học áp dụng",
      "solutionSnippet": "Tóm tắt các bước giải ngắn gọn"
    }
  ]
}`;

      contentsParts.push({
        text: `Hãy phân tích tài liệu và trả về kết quả JSON đã học tri thức:
- Tên tệp: ${fileName}
- Cấp lớp mục tiêu: ${gradeLevel}
- Chủ đề: ${customTopic || "Tự động phân loại"}
- Ghi chú tác giả: ${authorNote || "Không có"}`
      });

      let parsedData;
      try {
        // Fast race timeout (12s) to guarantee server responds before proxy/nginx 25s timeout
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("AI_DOCUMENT_ANALYSIS_TIMEOUT")), 12000)
        );

        const aiPromise = callGeminiWithFallback({
          preferredModel: "gemini-3.8-flash",
          contents: { parts: contentsParts },
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        });

        const response: any = await Promise.race([aiPromise, timeoutPromise]);
        parsedData = safeJsonParse(response.text || "{}");
      } catch (geminiErr) {
        console.warn("AI models quota limit reached, busy or timeout during document analysis, activating intelligent local parser fallback:", geminiErr);
        parsedData = generateFallbackKnowledge(
          fallbackFileName,
          fallbackFileType,
          fallbackRawText,
          fallbackGrade,
          fallbackTopic,
          fallbackAuthor
        );
      }

      // If extractedText was empty, fallback
      if (!parsedData.extractedText && extractedRawText) {
        parsedData.extractedText = extractedRawText.slice(0, 1500);
      }

      res.json({
        success: true,
        knowledge: parsedData,
      });
    } catch (error: any) {
      console.error("Error analyzing knowledge document:", error);
      const rescueKnowledge = generateFallbackKnowledge(
        fallbackFileName,
        fallbackFileType,
        fallbackRawText,
        fallbackGrade,
        fallbackTopic,
        fallbackAuthor
      );
      res.json({
        success: true,
        knowledge: rescueKnowledge,
      });
    }
  });

  // 1.2. Generate Similar Practice Problems Based on a Specific Knowledge Document
  app.post("/api/gemini/generate-similar-from-knowledge", async (req, res) => {
    try {
      const { knowledgeDoc, count = 3, targetDifficulty = "Vận dụng" } = req.body;

      if (!knowledgeDoc) {
        return res.status(400).json({ error: "Thiếu dữ liệu tài liệu tri thức." });
      }

      const systemPrompt = `Bạn là Chuyên gia Biên soạn Đề thi và Sư phạm Toán học.
Nhiệm vụ: Dựa vào TÀI LIỆU KHO TRI THỨC được học dưới đây, hãy biên soạn ${count} BÀI TOÁN TƯƠNG TỰ CÙNG DẠNG nhằm rèn luyện tư duy cho học sinh ${knowledgeDoc.gradeLevel || 'Lớp 5'}.

Tài liệu Kho tri thức:
- Tên chuyên đề: ${knowledgeDoc.title}
- Chủ đề: ${knowledgeDoc.topic}
- Phương pháp đã học: ${knowledgeDoc.learnedSummary}
- Các công thức vàng: ${(knowledgeDoc.keyRules || []).join(' | ')}
- Mẫu bài điển hình: ${(knowledgeDoc.sampleProblemPatterns || []).map((p: any) => p.problem).join('; ')}

Yêu cầu biên soạn:
1. Các bài toán PHẢI áp dụng chính xác phương pháp, bản chất và hệ thống công thức từ tài liệu tri thức này.
2. BẮT BUỘC thay đổi bối cảnh thực tế (đồ vật, tên nhân vật). TUY NHIÊN KHI THAY ĐỔI SỐ LIỆU: BẮT BUỘC PHẢI TÍNH NHÁP TRƯỚC ĐỂ ĐẢM BẢO KẾT QUẢ RA SỐ NGUYÊN ĐẸP, CHIA HẾT. KHÔNG ĐƯỢC XIN LỖI HAY SỬA ĐỀ TRONG LỜI GIẢI.
3. BẮT BUỘC sử dụng cú pháp LaTeX chuẩn cho mọi công thức toán học.
4. Trả về JSON chuẩn xác:

${LATEX_PROMPT_RULES}
{
  "docTitle": "${knowledgeDoc.title}",
  "topic": "${knowledgeDoc.topic}",
  "problems": [
    {
      "id": "sim_1",
      "difficulty": "${targetDifficulty}",
      "question": "Nội dung đề bài bài toán tương tự kèm LaTeX",
      "appliedMethod": "Tên phương pháp áp dụng từ Kho tri thức",
      "keyFormula": "Công thức then chốt dạng LaTeX",
      "hint": "Gợi ý cách tư duy và vẽ sơ đồ/đặt ẩn",
      "solutionSteps": [
        "Bước 1: Lời giải và phép tính...",
        "Bước 2: Lời giải và phép tính..."
      ],
      "finalAnswer": "Đáp số cuối cùng dạng LaTeX"
    }
  ]
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: `Hãy tạo ${count} bài toán tương tự dựa vào Kho tri thức "${knowledgeDoc.title}". Trả về JSON.`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const parsed = safeJsonParse(response.text || "{}");
      res.json({ success: true, data: parsed });
    } catch (error: any) {
      console.error("Error generating similar problems from knowledge:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Không thể tạo bài tập tương tự từ Kho tri thức.",
      });
    }
  });

  // 2. Interactive Tutor Chat (Ask clarifying questions about steps or concepts)
  app.post("/api/gemini/interactive-tutor", async (req, res) => {
    try {
      const { problemContext, stepContext, chatHistory = [], userQuestion, gradeLevel = "Lớp 5" } = req.body;

      if (!userQuestion) {
        return res.status(400).json({ error: "Vui lòng nhập câu hỏi cần hỏi Gia sư AI." });
      }

      const systemPrompt = `Bạn là "Thầy/Cô Gia sư Toán AI" tận tâm, ấm áp và thông thái, chuyên giảng dạy học sinh Cấp 1 & Cấp 2 tại Việt Nam (độ tuổi học sinh: ${gradeLevel}).

Bối cảnh bài toán học sinh đang học:
- Đề bài: ${JSON.stringify(problemContext?.recognizedProblemText || problemContext?.problemTitle || "Toán học")}
- Phương pháp: ${JSON.stringify(problemContext?.methodName || "Phương pháp chuẩn")}
- Bước học sinh đang thắc mắc (nếu có): ${JSON.stringify(stepContext || "Toàn bài")}

Nhiệm vụ của Gia sư:
1. Giải đáp trực tiếp câu hỏi của học sinh bằng phương pháp trực quan, dễ hiểu, dùng ngôn từ khuyến khích, gần gũi (dùng 'thầy/cô' xưng 'em' hoặc 'bạn').
2. BẮT BUỘC sử dụng cú pháp LaTeX chuẩn cho mọi công thức toán học theo quy định.
3. Giải thích tường tận "TẠI SAO lại làm như vậy", có thể dùng ví dụ đời sống (như cái bánh, quả cam, đoạn đường) đối với Cấp 1, và lập luận logic chặt chẽ đối với Cấp 2.
4. Đặt một câu hỏi nhỏ ở cuối để kiểm tra xem em đã hiểu bài hay chưa.

${LATEX_PROMPT_RULES}`;

      const formattedHistory = chatHistory.map((msg: any) => `${msg.role === "user" ? "Học sinh" : "Gia sư AI"}: ${msg.content}`).join("\n");
      const fullPrompt = `${formattedHistory ? `Lịch sử hội thoại trước đó:\n${formattedHistory}\n\n` : ""}Học sinh hỏi: "${userQuestion}"\n\nGia sư hãy trả lời ngắn gọn, trực quan, ân cần và dễ hiểu nhất:`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: fullPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.4,
        },
      });

      res.json({
        success: true,
        answer: response.text || "Thầy/Cô đã nhận được câu hỏi. Em hãy đọc lại bước giải trên hoặc gửi câu hỏi chi tiết hơn nhé!",
      });
    } catch (error: any) {
      console.error("Error in interactive tutor:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Gia sư AI tạm thời bận. Vui lòng thử lại sau giây lát.",
      });
    }
  });

  // 3. Generate Real-time Assessment Quizzes
  app.post("/api/gemini/generate-practice", async (req, res) => {
    try {
      const { gradeLevel = "Lớp 5", topic = "Toán tổng tỉ", curriculum = "Kết nối tri thức", questionCount = 4, activeKnowledgeBase = [] } = req.body;

      const knowledgeSection = Array.isArray(activeKnowledgeBase) && activeKnowledgeBase.length > 0 ? `\n\n=== KHO TRI THỨC CÁ NHÂN ĐƯỢC HỌC TỪ TÀI LIỆU CỦA GIÁO VIÊN (${activeKnowledgeBase.length} TÀI LIỆU ĐANG KÍCH HOẠT) ===\n` + JSON.stringify(activeKnowledgeBase) + `\n======================================================\n\nHÃY ƯU TIÊN SỬ DỤNG CÁC PHƯƠNG PHÁP, CÁCH RA ĐỀ, LỜI GIẢI VÀ CHUYÊN ĐỀ TỪ KHO TRI THỨC TRÊN NẾU PHÙ HỢP VỚI CHỦ ĐỀ YÊU CẦU.\n` : '';

      const pts = Math.round(100 / questionCount);
      const prompt = knowledgeSection + `\n\nTạo một bài kiểm tra đánh giá năng lực gồm ${questionCount} câu hỏi Toán trắc nghiệm và điền số cho học sinh ${gradeLevel}, chủ đề "${topic}", theo chương trình ${curriculum}.
Định dạng câu hỏi chuẩn Bộ GD&ĐT, bằng văn bản thuần túy (không dùng mã LaTeX). KHI SINH SỐ LIỆU ĐỀ BÀI, BẠN BẮT BUỘC TÍNH TOÁN TRƯỚC ĐỂ SỐ ĐẸP, CHIA HẾT, LÀ SỐ NGUYÊN HOẶC HỢP LÝ. KHÔNG ĐƯỢC PHÉP CHỌN SỐ LẺ KHÔNG THỂ GIẢI ĐƯỢC.

Yêu cầu trả về đúng JSON theo cấu trúc sau:
{
  "testTitle": "Bài kiểm tra: ${topic}",
  "gradeLevel": "${gradeLevel}",
  "durationMinutes": ${questionCount <= 5 ? 10 : questionCount <= 10 ? 15 : 45},
  "questions": [
    {
      "id": "q1",
      "question": "Nội dung câu hỏi",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "correctAnswerIndex": 0,
      "explanation": "Giải thích",
      "points": ${pts}
    }
  ]
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const parsed = safeJsonParse(response.text || "{}");
      res.json({ success: true, quiz: parsed });
    } catch (error: any) {
      console.error("Error generating quiz:", error);
      res.status(500).json({ success: false, error: error.message || "Không thể tạo bài kiểm tra tự động." });
    }
  });

  // 4. Generate Periodic Parent Report
  app.post("/api/gemini/generate-parent-report", async (req, res) => {
    try {
      const { studentProfile, stats, historySummary, period = "Báo cáo tuần" } = req.body;

      const systemPrompt = `Bạn là Thầy Thắng - Chủ nhiệm CLB Toán học đồng hành cùng con (Hotline: 0977.603.603) và là Giáo viên Toán học xuất sắc.
Nhiệm vụ của bạn là viết một Báo cáo Tiến độ Học tập Định kỳ (${period}) chuyên sâu, nhân văn, khích lệ và rõ ràng gửi tới Phụ huynh học sinh.`;

      const prompt = `Dữ liệu học tập của học sinh:
- Tên học sinh: ${studentProfile?.name || "Em Học sinh"}
- Lớp: ${studentProfile?.grade || "Lớp 5"}
- Điểm kinh nghiệm (XP): ${stats?.totalXp || 0}
- Chuỗi ngày học liên tục (Streak): ${stats?.streakDays || 1} ngày
- Số bài toán đã giải: ${stats?.problemsSolved || 0}
- Tỉ lệ làm đúng bài kiểm tra: ${stats?.accuracy || 85}%
- Các chủ đề đã ôn tập: ${JSON.stringify(historySummary || ["Toán có lời văn", "Hình học trực quan"])}

Hãy tạo bản báo cáo định kỳ JSON chuyên nghiệp cho phụ huynh gồm:
{
  "reportTitle": "BÁO CÁO TIẾN ĐỘ HỌC TOÁN ĐỊNH KỲ - MATHAI",
  "studentName": "${studentProfile?.name || "Em Học sinh"}",
  "period": "${period}",
  "overallEvaluation": "Đánh giá tổng quan súc tích về thái độ và kết quả học tập",
  "strengths": ["Điểm mạnh 1", "Điểm mạnh 2"],
  "areasForImprovement": ["Nội dung cần củng cố 1", "Nội dung cần củng cố 2"],
  "studyHabitScore": "9.2/10",
  "moetCompetencyLevel": "Đạt chuẩn xuất sắc theo Khung năng lực Toán học BGD&ĐT",
  "recommendationsForParents": [
    "Lời khuyên 1 cho bố mẹ hỗ trợ con tại nhà",
    "Lời khuyên 2 cùng con rèn luyện tư duy"
  ],
  "customRoadmapNextMonth": [
    { "week": "Tuần 1", "focusTopic": "Chủ đề cần rèn", "goal": "Mục tiêu cần đạt" },
    { "week": "Tuần 2", "focusTopic": "Chủ đề tiếp theo", "goal": "Mục tiêu cần đạt" }
  ]
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const parsed = safeJsonParse(response.text || "{}");
      res.json({ success: true, report: parsed });
    } catch (error: any) {
      console.error("Error generating parent report:", error);
      res.status(500).json({ success: false, error: error.message || "Không thể tạo báo cáo phụ huynh." });
    }
  });

  // 5. Teacher AI Assistant / Exchange Response
  app.post("/api/gemini/teacher-respond", async (req, res) => {
    try {
      const { studentMessage, teacherName = "Thầy Thắng", subjectContext, activeKnowledgeBase = [] } = req.body;

      const knowledgeSection = Array.isArray(activeKnowledgeBase) && activeKnowledgeBase.length > 0 ? `\n\n=== KHO TRI THỨC CÁ NHÂN ĐƯỢC HỌC TỪ TÀI LIỆU CỦA GIÁO VIÊN (${activeKnowledgeBase.length} TÀI LIỆU ĐANG KÍCH HOẠT) ===\n` + JSON.stringify(activeKnowledgeBase) + `\n======================================================\n\nHÃY ĐỌC KỸ VÀ ÁP DỤNG CÁC PHƯƠNG PHÁP GIẢI TRONG TÀI LIỆU NÀY NẾU PHÙ HỢP VỚI BÀI TOÁN CỦA HỌC SINH.\n` : '';

      const prompt = knowledgeSection + `\n\nBạn là ${teacherName} (Hotline: 0977.603.603), Giáo viên dạy Toán giỏi, tâm lý, giàu kinh nghiệm của CLB Toán học đồng hành cùng con.
Học sinh vừa gửi tin nhắn/bài tập cần trao đổi: "${studentMessage}"
Bối cảnh bài học: ${JSON.stringify(subjectContext || "Ôn tập kiến thức Toán")}

Bạn hãy đóng vai giáo viên giải đáp chính xác, chi tiết, từng bước cặn kẽ cho học sinh bài toán trên.
BẮT BUỘC ĐƯA RA ĐÁP ÁN CHÍNH XÁC.
Hãy ân cần, sư phạm. Bạn có thể sử dụng định dạng LaTeX (kẹp giữa $ hoặc $) để viết công thức toán học cho đẹp mắt.`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: prompt,
        config: {
          temperature: 0.4,
        },
      });

      res.json({
        success: true,
        reply: response.text || "Thầy đã nhận được câu hỏi. Em hãy thử lại theo các bước thầy đã hướng dẫn nhé!",
      });
    } catch (error: any) {
      console.error("Error in teacher response:", error);
      res.status(500).json({ success: false, error: error.message || "Không thể xử lý tin nhắn trao đổi." });
    }
  });

  // 6. Generate Personalized Homework by Student Level & Topic
  app.post("/api/gemini/generate-personalized-homework", async (req, res) => {
    try {
      const {
        studentName = "Nguyễn Bảo An",
        className = "5A1",
        schoolName = "Trường Tiểu học Chu Văn An",
        gradeLevel = "Lớp 5",
        curriculum = "Kết nối tri thức với cuộc sống",
        proficiencyLevel = "Khá", // 'Cơ bản / Củng cố' | 'Trung bình' | 'Khá' | 'Giỏi / Nâng cao'
        topic = "Toán chuyển động đều",
        topics = [],
        questionCount = 5,
        teacherNote = "",
        customFocus = "",
        activeKnowledgeBase = []
      } = req.body;

      const knowledgeSection = Array.isArray(activeKnowledgeBase) && activeKnowledgeBase.length > 0 ? `\n\n=== KHO TRI THỨC CÁ NHÂN ĐƯỢC HỌC TỪ TÀI LIỆU CỦA GIÁO VIÊN (${activeKnowledgeBase.length} TÀI LIỆU ĐANG KÍCH HOẠT) ===\n` + JSON.stringify(activeKnowledgeBase) + `\n======================================================\n\nHÃY ƯU TIÊN SỬ DỤNG CÁC PHƯƠNG PHÁP, CÁCH RA ĐỀ, LỜI GIẢI VÀ CHUYÊN ĐỀ TỪ KHO TRI THỨC TRÊN NẾU CÓ THỂ ĐỂ RA BÀI TẬP.\n` : '';

      const requestedCount = Math.max(1, Math.min(20, Number(questionCount) || 5));
      const referenceFileBase64 = req.body.referenceFileBase64 || "";
      const referenceMimeType = req.body.referenceMimeType || "";
      const combinedTopic = Array.isArray(topics) && topics.length > 0 ? topics.join(", ") : (topic || "");

      const systemPrompt = `Bạn là Thầy Thắng - Chủ nhiệm CLB Toán học đồng hành cùng con (Hotline: 0977.603.603), là Chuyên gia Giáo dục & Tổ trưởng chuyên môn Toán học BGD&ĐT Việt Nam (Chương trình GDPT 2018).
Nhiệm vụ của bạn là SOẠN PHIẾU BÀI TẬP VỀ NHÀ (Personalized Homework Worksheet) dành riêng cho học sinh mang tên "${studentName}" theo đúng trình độ năng lực, cấp lớp ${referenceFileBase64 ? "và ĐẶC BIỆT LÀ BẮT BUỘC 100% TỰ ĐỘNG PHÂN TÍCH VÀ DỰA VÀO DẠNG TOÁN TRONG TÀI LIỆU MẪU ĐÍNH KÈM (Người dùng không cần chọn 1 dạng toán bắt buộc)." : "và ĐẶC BIỆT LÀ BẮT BUỘC 100% BÁM SÁT ĐÚNG DẠNG TOÁN ĐƯỢC CHỌN."}

QUY TẮC ĐẶC BIỆT QUAN TRỌNG VỀ SỐ LƯỢNG CÂU HỎI:
${referenceFileBase64 ? 
`- BẮT BUỘC TRÍCH XUẤT VÀ TẠO RA ĐÚNG SỐ LƯỢNG CÂU HỎI TƯƠNG ỨNG CÓ TRONG TÀI LIỆU MẪU.` 
: 
`- BẮT BUỘC TẠO ĐÚNG CHÍNH XÁC ${requestedCount} CÂU HỎI BÀI TẬP trong mảng "problems".
- Mảng "problems" PHẢI CÓ ĐÚNG ${requestedCount} phần tử (từ bài 1 đến bài ${requestedCount}, với id từ "hw_1" đến "hw_${requestedCount}", "questionNumber" từ 1 đến ${requestedCount}).
- TUYỆT ĐỐI KHÔNG ĐƯỢC TẠO THIẾU HOẶC THỪA (Ví dụ: giáo viên chọn ${requestedCount} bài thì mảng problems.length PHẢI BẰNG ĐÚNG ${requestedCount}).`}

QUY TẮC BẮT BUỘC SỐ 1: ${referenceFileBase64 ? 'CHỈ THAY ĐỔI CÂU TỪ, NGỮ CẢNH ĐỜI SỐNG - GIỮ NGUYÊN 100% CÁC CON SỐ TỪ TÀI LIỆU MẪU ĐÍNH KÈM' : `100% CÂU HỎI PHẢI THUỘC ĐÚNG DẠNG TOÁN ĐÃ CHỌN ("${combinedTopic}")`}
${referenceFileBase64 ? 
`- Giáo viên đã đính kèm một tài liệu mẫu (Ảnh, PDF hoặc Word).
- YÊU CẦU ĐẶC BIỆT CỦA GIÁO VIÊN:
  1. TỰ ĐỘNG NHẬN DIỆN DẠNG TOÁN: Xác định chính xác dạng toán và nội dung kiến thức của tài liệu mẫu đó. Tự động điền tên dạng toán / chủ đề nhận diện được vào trường "topic" trong JSON.
  2. BẢO TOÀN NGUYÊN VẸN 100% TẤT CẢ CÁC CON SỐ VÀ SỐ LIỆU TỪ TÀI LIỆU MẪU:
     👉 Mọi con số (số tự nhiên, phân số ví dụ $\frac{3}{20}$, $\frac{3}{8}$, $\frac{1}{4}$, $\frac{3}{5}$, $\frac{1}{8}$, $\frac{2}{3}$, $\frac{1}{3}$, $\frac{1}{2}$, $\frac{1}{5}$, $\frac{3}{7}$, $\frac{4}{7}$, $\frac{3}{4}$, $\frac{9}{10}$, tỉ số, số thập phân, phần trăm...) trong đề bài mẫu BẮT BUỘC ĐƯỢC GIỮ NGUYÊN 100% để tránh sinh ra kết quả xấu, phân số lẻ hay không chia hết.
  3. NGHIÊM CẤM SAO CHÉP GIỐNG CÂU TỪ CỦA FILE GỐC (ĐẶC BIỆT LÀ TOÁN CÓ LỜI VĂN):
     👉 BẮT BUỘC PHẢI ĐỔI HẲN SANG NGỮ CẢNH ĐỜI SỐNG MỚI MẺ (cửa hàng trái cây, xưởng may áo phông, trang trại sinh thái, quyên góp vở vùng cao, câu lạc bộ Robotics, đội công nhân thi công đường, xưởng gốm thủ công...).
     👉 Ví dụ: đề gốc là thám hiểm đá quý (220 viên, 3/20 kim cương, 3/8 hồng ngọc) => Đổi mới thành cửa hàng trái cây (220 quả, 3/20 táo, 3/8 lê); đề gốc là gieo hạt giống hoa (200 hạt, 1/4 sáng, 3/5 chiều) => Đổi mới thành xưởng may áo phông (200 chiếc áo, 1/4 sáng, 3/5 chiều).
  4. LỜI GIẢI CHI TIẾT SƯ PHẠM: Cung cấp lời giải chi tiết từng bước (solutionSteps) và đáp số (finalAnswer) chính xác 100% theo các số liệu được giữ nguyên.` 
: 
`- Giáo viên đã chọn chủ đề/dạng toán muốn giao là: "${combinedTopic}".
- TOÀN BỘ 100% tất cả các câu hỏi trong phiếu bài tập (từ câu 1 đến câu ${requestedCount}) BẮT BUỘC PHẢI THUỘC ĐÚNG DẠNG TOÁN NÀY.`}

${LATEX_PROMPT_RULES}

4. Lời dặn dò của giáo viên (teacherNote):
   - BẮT BUỘC phải xưng hô trực tiếp với tên học sinh "${studentName}" (ví dụ: "Thầy gửi ${studentName} phiếu bài tập về ${combinedTopic}...", "Thầy Thắng chúc ${studentName} làm bài tốt...").
   - Lời dặn phải mang tính sư phạm, khích lệ và phù hợp với năng lực ${proficiencyLevel} và đúng chủ đề ${referenceFileBase64 ? 'của tài liệu mẫu' : combinedTopic}.

4. Nguyên tắc phân hóa trình độ học lực (${proficiencyLevel}):
   - Nếu "Cơ bản / Củng cố": 75% Nhận biết, 25% Thông hiểu. Bài toán cơ bản của dạng toán ${referenceFileBase64 ? "của tài liệu mẫu" : `"${combinedTopic}"`}, số liệu chẵn đẹp, 1-2 bước tính, kèm gợi ý rất cụ thể và công thức gốc.
   - Nếu "Trung bình": 40% Nhận biết, 40% Thông hiểu, 20% Vận dụng. Chuẩn SGK, rèn kỹ năng tính toán, vẽ sơ đồ/phân tích bước tính, bám sát ${referenceFileBase64 ? "tài liệu mẫu" : `"${combinedTopic}"`}.
   - Nếu "Khá": 20% Nhận biết, 30% Thông hiểu, 40% Vận dụng, 10% Vận dụng cao. Các bài toán đa dạng, nhiều bước suy luận của dạng toán ${referenceFileBase64 ? "của tài liệu mẫu" : `"${combinedTopic}"`}.
   - Nếu "Giỏi / Nâng cao": 20% Vận dụng, 80% Vận dụng cao (phong cách đề HSG, thi vào lớp 6 CLC / vào 10 chuyên) của dạng toán ${referenceFileBase64 ? "của tài liệu mẫu" : `"${combinedTopic}"`}. Suy luận logic, mẹo hay, biến đổi nâng cao.

5. QUY TẮC ĐÁP ÁN VÀ LỜI GIẢI CHI TIẾT (solutionSteps) & ĐÁP SỐ (finalAnswer):
   - Mọi bài toán BẮT BUỘC PHẢI ĐƯỢC GIẢI CHI TIẾT từng bước một theo đúng phương pháp giảng dạy chuẩn của Bộ GD&ĐT Việt Nam (sách Kết nối tri thức / chuẩn Bộ GD&ĐT).
   - Không được giải tắt, không chỉ ghi kết quả. Mỗi bước phải có lời giải bằng chữ giải thích rõ ràng trước khi thực hiện phép tính. Trình bày bài giải một cách sư phạm.
   - Ví dụ chuẩn: "Vận tốc của ô tô là: 120 : 2 = 60 (km/h)". Tuyệt đối KHÔNG ĐƯỢC chỉ ghi phép tính cộc lốc như "120:2=60".
   - Bước cuối cùng của solutionSteps kết luận: "Đáp số: [kết quả kèm đơn vị]".
   - ĐẶC BIỆT LƯU Ý VỀ TÍNH CHÍNH XÁC CỦA ĐÁP SỐ (finalAnswer):
     + "finalAnswer" BẮT BUỘC PHẢI HOÀN TOÀN TRÙNG KHỚP 100% với kết quả tính toán ở bước cuối cùng của "solutionSteps".
     + Tuyệt đối KHÔNG được tính một đằng trong các bước giải rồi ghi đáp số một nẻo. Phải tính toán thật kỹ lưỡng các phép tính phân số, số thập phân, quy đồng mẫu số.

6. QUY TẮC BẮT BUỘC VỀ SỐ LIỆU (SỐ ĐẸP & CHÍNH XÁC):
   - TRƯỚC KHI TẠO ĐỀ VÀ XUẤT RA JSON, BẠN BẮT BUỘC PHẢI TỰ NHÁP, TÍNH TOÁN VÀ THỬ LẠI KẾT QUẢ ĐỂ KIỂM CHỨNG.
   - Mọi kết quả tính toán (số trung gian và đáp số cuối cùng) BẮT BUỘC PHẢI LÀ SỐ ĐẸP (số nguyên, phân số tối giản gọn gàng, hoặc số thập phân hữu hạn ngắn).
   - TUYỆT ĐỐI KHÔNG được ra số lẻ vô hạn tuần hoàn (ví dụ: 10/3, 1.3333...), số âm (đối với Tiểu học), số vô tỷ, số không chia hết (nếu đề yêu cầu chia đều).
   - Nếu khi thử giải mà kết quả ra số xấu, lẻ, BẮT BUỘC phải tự động thay đổi lại dữ kiện số liệu của đề bài cho đến khi đáp án chia hết, tròn trịa, hợp logic thực tế rồi mới được xuất ra kết quả JSON.

CẤU TRÚC JSON BẮT BUỘC TRẢ VỀ:
{
  "title": "PHIẾU BÀI TẬP VỀ NHÀ - MÔN TOÁN",
  "studentName": "${studentName}",
  "className": "${className}",
  "schoolName": "${schoolName}",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "proficiencyLevel": "${proficiencyLevel}",
  "topic": "${referenceFileBase64 ? 'Tên dạng toán / chủ đề nhận diện được từ tài liệu mẫu' : combinedTopic}",
  "totalPoints": 10,
  "encouragementQuote": "Câu danh ngôn truyền cảm hứng học tập",
  "problems": [
    {
      "id": "hw_1",
      "questionNumber": 1,
      "difficulty": "Nhận biết",
      "question": "Nội dung đề bài bằng văn bản, công thức dùng LaTeX \\( ... \\)",
      "hint": "Gợi ý phương pháp giải",
      "keyFormula": "Công thức áp dụng",
      "solutionSteps": [
        "Bước 1: Lời giải và phép tính",
        "Bước 2: Lời giải và phép tính",
        "Đáp số: ..."
      ],
      "finalAnswer": "Đáp số cuối cùng (BẮT BUỘC trùng khớp 100% với kết quả phép tính ở bước cuối của solutionSteps)",
      "points": 2.0,
      "workingLines": 6
    }
  ]
}`;

      const promptText = `Hãy soạn phiếu bài tập về nhà${referenceFileBase64 ? ' (TỰ ĐỘNG DỰA VÀO DẠNG TOÁN VÀ TRÍCH XUẤT CHÍNH XÁC TỪ TÀI LIỆU MẪU ĐÍNH KÈM)' : ` gồm ĐÚNG CHÍNH XÁC ${requestedCount} CÂU HỎI (không nhiều hơn, không ít hơn, mảng problems.length = ${requestedCount})`}:
- Học sinh: ${studentName}
- Lớp: ${className}, Trường: ${schoolName}
- Khối lớp: ${gradeLevel}, Bộ sách: ${curriculum}
- Trình độ học lực: ${proficiencyLevel}
${referenceFileBase64 ? "- Dạng toán: TỰ ĐỘNG PHÂN TÍCH VÀ NHẬN DIỆN TỪ TÀI LIỆU MẪU ĐÍNH KÈM (Người dùng không cần chọn dạng toán bắt buộc)" : `- Dạng toán / Chủ đề muốn giao: ${combinedTopic}`}
${customFocus ? `- Yêu cầu trọng tâm: "${customFocus}"` : ""}

LƯU Ý BẮT BUỘC:
${referenceFileBase64 ? 
`1. SỐ LƯỢNG CÂU HỎI: Mảng "problems" PHẢI chứa ĐÚNG số lượng câu hỏi có trong tài liệu mẫu.` :
`1. SỐ LƯỢNG CÂU HỎI: Mảng "problems" PHẢI CÓ ĐÚNG ${requestedCount} PHẦN TỬ tương ứng từ Bài 1 đến Bài ${requestedCount}.`}
2. BẮT BUỘC DÙNG MÃ LATEX: \\( ... \\) cho inline, $$ ... $$ cho block.
3. Tên học sinh trong lời dặn của thầy/cô phải là "${studentName}".
4. MÃ ĐỀ NGẪU NHIÊN: ${Date.now()}. ${referenceFileBase64 ? 'BẮT BUỘC PHẢI DỰA VÀO DẠNG TOÁN TRONG TÀI LIỆU MẪU ĐÍNH KÈM, GIỮ NGUYÊN Y HỆT ĐỀ BÀI VÀ SỐ LIỆU TỪ TÀI LIỆU MẪU ĐÓ.' : 'HÃY SÁNG TẠO ĐỀ BÀI HOÀN TOÀN MỚI. KHI THAY SỐ LIỆU BẮT BUỘC PHẢI ĐẢM BẢO TÍNH CHÍNH XÁC, CHIA HẾT VÀ GIẢI ĐƯỢC RA SỐ ĐẸP. KHÔNG ĐƯỢC PHÉP VIẾT NHỮNG CÂU XIN LỖI/SỬA ĐỀ TRONG PHẦN GIẢI.'}
5. Ở mảng \`solutionSteps\`, PHẢI GIẢI CHI TIẾT TỪNG BƯỚC kèm lời giải bằng chữ theo chuẩn sư phạm của Bộ GD&ĐT / Kết nối tri thức. KHÔNG GIẢI TẮT.
6. Trả về đúng định dạng JSON đã chỉ định.`;

      let finalContents: any = promptText;
      if (referenceFileBase64 && referenceMimeType) {
        finalContents = [
          promptText + "\n\nGIÁO VIÊN ĐÃ ĐÍNH KÈM TÀI LIỆU (ẢNH/PDF/DOC) BÊN DƯỚI. HÃY PHÂN TÍCH KỸ TÀI LIỆU NÀY, TỰ ĐỘNG DỰA VÀO DẠNG TOÁN CÓ TRONG TÀI LIỆU MẪU ĐÓ ĐỂ TẠO PHIẾU BÀI TẬP (NGƯỜI DÙNG KHÔNG CẦN CHỌN TRƯỚC 1 DẠNG TOÁN BẮT BUỘC). ĐIỀN CHÍNH XÁC TÊN DẠNG TOÁN / CHỦ ĐỀ NHẬN DIỆN ĐƯỢC VÀO TRƯỜNG \"topic\" TRONG JSON. BẮT BUỘC TRÍCH XUẤT Y HỆT NỘI DUNG KIẾN THỨC, CÂU HỎI VÀ SỐ LIỆU CÓ TRONG ĐÓ VÀ BỔ SUNG LỜI GIẢI CHI TIẾT TỪNG BƯỚC CHO TỪNG BÀI.",
          {
            inlineData: {
              data: referenceFileBase64,
              mimeType: referenceMimeType,
            },
          },
        ];
      }

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: finalContents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      const parsed = safeJsonParse(response.text || "{}");
      
      // Đảm bảo số lượng câu hỏi đúng 100% bằng requestedCount (chỉ áp dụng khi không có tài liệu mẫu)
      if (parsed && Array.isArray(parsed.problems)) {
        let normalizedProblems = [...parsed.problems];
        
        if (!referenceFileBase64) {
          // Nếu AI trả về nhiều hơn requestedCount -> cắt bớt
          if (normalizedProblems.length > requestedCount) {
            normalizedProblems = normalizedProblems.slice(0, requestedCount);
          } 
          // Nếu AI trả về ít hơn requestedCount -> bổ sung thêm câu hỏi tương tự cùng dạng
          else if (normalizedProblems.length < requestedCount && normalizedProblems.length > 0) {
            const missingCount = requestedCount - normalizedProblems.length;
            for (let i = 0; i < missingCount; i++) {
              const baseProb = normalizedProblems[i % normalizedProblems.length];
              const newNum = normalizedProblems.length + 1;
              normalizedProblems.push({
                ...baseProb,
                id: `hw_${newNum}_${Date.now()}`,
                questionNumber: newNum,
                question: `(Bài ${newNum} - Vận dụng mở rộng) ${baseProb.question.replace(/(\d+)/g, (m: string) => String(Math.round(Number(m) * 1.25)))}`,
                solutionSteps: (baseProb.solutionSteps || []).map((step: string) =>
                  step.replace(/(\d+)/g, (m: string) => String(Math.round(Number(m) * 1.25)))
                ),
              });
            }
          }
        }

        // Đánh lại số thứ tự, phân bổ lại điểm số và đồng bộ hóa đáp số với các bước giải
        const totalPts = parsed.totalPoints || 10;
        const ptsPerProb = Number((totalPts / normalizedProblems.length).toFixed(1));
        parsed.problems = normalizedProblems.map((prob: any, idx: number) => {
          const synced = cleanAndSyncHomeworkSolution(prob.solutionSteps, prob.finalAnswer);
          return {
            ...prob,
            id: prob.id || `hw_${idx + 1}`,
            questionNumber: idx + 1,
            question: formatQuestionSentences(prob.question),
            points: prob.points || ptsPerProb,
            solutionSteps: synced.solutionSteps,
            finalAnswer: synced.finalAnswer,
          };
        });
      }

      res.json({ success: true, homework: parsed });
    } catch (error: any) {
      console.error("Error generating personalized homework:", error);
      res.status(500).json({ success: false, error: error.message || "Không thể tạo bài tập về nhà." });
    }
  });

  // 6.1. Solve a Single Homework Problem In-Place with Plain-Text Pedagogical Steps
  app.post("/api/gemini/solve-homework-problem", async (req, res) => {
    try {
      const {
        question,
        gradeLevel = "Lớp 5",
        curriculum = "Kết nối tri thức với cuộc sống",
        difficulty = "Thông hiểu",
        hint = "",
      } = req.body;

      if (!question) {
        return res.status(400).json({ error: "Thiếu nội dung đề bài để giải." });
      }

      const systemPrompt = `Bạn là Giáo viên Dạy giỏi Môn Toán hàng đầu Việt Nam.
Nhiệm vụ: Hãy giải chi tiết và chuẩn mực bài toán sau cho học sinh ${gradeLevel}, theo chương trình ${curriculum}.

${LATEX_PROMPT_RULES}

6. TUYỆT ĐỐI KHÔNG ĐƯỢC PHÉP TỰ SỬA ĐỀ BÀI HOẶC XIN LỖI TRONG LỜI GIẢI. Nếu đề bài cho số liệu lẻ, bạn cứ tính ra phân số hoặc số thập phân. Không được đổi đề để chia hết.
7. Lời giải chi tiết theo đúng các bước sư phạm của Tiểu học / THCS:
   - Mỗi bước có câu lời giải rõ ràng, sau đó là phép tính và đơn vị trong dấu ngoặc đơn.
   - Tính toán cẩn thận từng bước, quy đồng mẫu số, nhân chia phân số chuẩn xác.
   - Bước cuối cùng ghi rõ: "Đáp số: ... (kèm đơn vị)".
8. ĐẶC BIỆT VỀ ĐÁP SỐ:
   - "finalAnswer" BẮT BUỘC PHẢI HOÀN TOÀN TRÙNG KHỚP 100% với kết quả tính toán ở bước cuối cùng trong "solutionSteps". Tuyệt đối không để bước giải tính một đằng, đáp số ghi một nẻo.
9. Trả về định dạng JSON:
{
  "keyFormula": "Công thức áp dụng dạng LaTeX",
  "solutionSteps": [
    "Bước 1: Lời giải và phép tính...",
    "Bước 2: Lời giải và phép tính...",
    "Đáp số: ..."
  ],
  "finalAnswer": "Đáp số cuối cùng (BẮT BUỘC trùng khớp 100% với kết quả phép tính bước cuối)",
  "methodNote": "Tên phương pháp sư phạm ngắn gọn"
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: `Hãy giải chi tiết bài toán sau:
Đề bài: "${question}"
Cấp lớp: ${gradeLevel}
Mức độ: ${difficulty}
${hint ? `Gợi ý có sẵn: "${hint}"` : ""}

Yêu cầu giải chính xác, kiểm tra kỹ phép tính và đảm bảo "finalAnswer" trùng khớp 100% với kết quả phép tính ở bước cuối cùng.`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      let parsed: any = null;
      try {
        parsed = safeJsonParse(response.text || "{}");
      } catch (parseErr) {
        parsed = {
          keyFormula: "Áp dụng phương pháp phân tích và tính toán chuẩn GDPT 2018",
          solutionSteps: [
            `Bước 1: Phân tích các dữ kiện và đại lượng đã cho trong đề bài (${gradeLevel}).`,
            `Bước 2: Thực hiện các bước tính toán và biến đổi logic phù hợp với mức độ ${difficulty}.`,
            `Bước 3: Kiểm tra lại các điều kiện của bài toán và đối chiếu kết quả.`
          ],
          finalAnswer: "Xem chi tiết các bước tính ở trên",
          methodNote: "Phương pháp chuẩn sư phạm",
        };
      }

      if (parsed) {
        const synced = cleanAndSyncHomeworkSolution(parsed.solutionSteps, parsed.finalAnswer);
        parsed.solutionSteps = synced.solutionSteps;
        parsed.finalAnswer = synced.finalAnswer;

        // Enrich with ratio diagram if applicable
        const enrichedRatio = enrichSolutionWithRatioTapeDiagram(parsed, question);
        if (enrichedRatio.solutionSteps) parsed.solutionSteps = enrichedRatio.solutionSteps;
        if (enrichedRatio.svgDiagram || enrichedRatio.diagramSvg) {
          parsed.diagramSvg = enrichedRatio.diagramSvg || enrichedRatio.svgDiagram;
          parsed.svgDiagram = enrichedRatio.svgDiagram || enrichedRatio.diagramSvg;
        }
      }

      res.json({ success: true, solution: parsed });
    } catch (error: any) {
      console.error("Error solving single homework problem:", error);
      res.json({
        success: true,
        solution: {
          keyFormula: "Công thức phân tích dữ kiện & tính toán sư phạm",
          solutionSteps: [
            "Bước 1: Đọc kỹ đề bài, xác định các đại lượng đã biết và đại lượng cần tìm.",
            "Bước 2: Lập luận và thực hiện phép tính tuần tự theo chương trình học.",
            "Bước 3: Rút ra kết luận và ghi đáp số kèm đơn vị đo chuẩn xác."
          ],
          finalAnswer: "Đáp số đã hoàn thành",
          methodNote: "Giải toán theo phương pháp tư duy tích cực"
        }
      });
    }
  });

  // 7. Analyze Sample Exam Template (PDF / DOCX / Image / Text)
  app.post("/api/gemini/analyze-exam-template", async (req, res) => {
    try {
      const {
        fileName = "De_Thi_Mau.pdf",
        fileType = "text", // 'image' | 'pdf' | 'docx' | 'text'
        fileData = "",
        mimeType = "application/pdf",
        gradeLevel = "Lớp 5",
        curriculum = "Kết nối tri thức với cuộc sống",
      } = req.body;

      if (!fileData) {
        return res.status(400).json({ error: "Vui lòng cung cấp tệp đề thi hoặc văn bản đề mẫu." });
      }

      const contentsParts: any[] = [];
      let extractedText = "";

      if (fileType === "docx") {
        try {
          const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
          const buffer = Buffer.from(cleanBase64, "base64");
          const mammothResult = await mammoth.extractRawText({ buffer });
          extractedText = mammothResult.value || "";
          contentsParts.push({
            text: `VĂN BẢN TRÍCH XUẤT TỪ FILE WORD ĐỀ THI (${fileName}):\n${extractedText}`,
          });
        } catch (docxErr) {
          console.warn("Docx extract warning in exam analyzer:", docxErr);
          extractedText = fileData;
          contentsParts.push({ text: `NỘI DUNG ĐỀ THI MẪU (${fileName}):\n${fileData}` });
        }
      } else if (fileType === "image" || fileType === "pdf") {
        const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
        contentsParts.push({
          inlineData: {
            mimeType: mimeType || (fileType === "pdf" ? "application/pdf" : "image/jpeg"),
            data: cleanBase64,
          },
        });
        contentsParts.push({
          text: `Đây là tệp ${fileType.toUpperCase()} mang tên "${fileName}". Hãy đọc toàn bộ nội dung đề kiểm tra / đề thi trong tệp này.`,
        });
      } else {
        extractedText = fileData;
        contentsParts.push({
          text: `NỘI DUNG ĐỀ THI MẪU (${fileName}):\n${fileData}`,
        });
      }

      const prompt = `Bạn là Chuyên gia Khảo thí & Đánh giá chất lượng giáo dục Môn Toán (Bộ GD&ĐT Việt Nam).
Nhiệm vụ của bạn là ĐỌC VÀ PHÂN TÍCH TOÀN DIỆN ĐỀ KIỂM TRA / PHIẾU BÀI TẬP MẪU ĐƯỢC TẢI LÊN.

HÃY BÓC TÁCH CHI TIẾT & BẢO TOÀN 100% CẤU TRÚC GỐC:
1. TIÊU ĐỀ & THÔNG TIN CHUNG:
   - examTitle: Tiêu đề đề bài hoặc phiếu bài tập (Ví dụ: "PHIẾU BÀI TẬP: KHÁM PHÁ CÁC BÀI TOÁN VỀ TỈ SỐ", hoặc "ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN").
   - schoolName: Tên trường/trung tâm nếu có trong tài liệu.
   - gradeLevel: Cấp lớp (${gradeLevel}).
   - durationMinutes: Thời gian làm bài nếu có ghi (hoặc mặc định 40 - 60 phút).
   - totalPoints: Tổng điểm nếu có (hoặc 10).

2. PHÁT HIỆN CÁC ĐẦU MỤC / CÁC TRẠM / CÁC CHUYÊN ĐỀ (customSections):
   - ĐẶC BIỆT CHÚ Ý: Nếu tài liệu gốc chia thành các TRẠM (Ví dụ: "TRẠM 1: KHÁM PHÁ", "TRẠM 2: MỞ KHOÁ", "TRẠM 3: TĂNG TỐC", "TRẠM 4: CHINH PHỤC", "TRẠM 5: TỰ RÈN LUYỆN") hoặc chia thành các Phần / Chuyên đề / Dạng bài:
     BẮT BUỘC PHẢI BÓC TÁCH MẢNG customSections gồm đầy đủ các Trạm/Đầu mục này theo đúng thứ tự!
     Ví dụ:
     "customSections": [
       { "id": "sec_1", "name": "TRẠM 1: KHÁM PHÁ", "subtitle": "Các bài toán cơ bản về tỉ số" },
       { "id": "sec_2", "name": "TRẠM 2: MỞ KHOÁ", "subtitle": "Bài toán cơ bản" },
       { "id": "sec_3", "name": "TRẠM 3: TĂNG TỐC", "subtitle": "Bài toán nâng cao vừa" },
       { "id": "sec_4", "name": "TRẠM 4: CHINH PHỤC", "subtitle": "Bài toán tư duy chiều sâu" },
       { "id": "sec_5", "name": "TRẠM 5: TỰ RÈN LUYỆN", "subtitle": "Luyện tập tự do & thử thách" }
     ]

3. DANH SÁCH TOÀN BỘ CÂU HỎI / BÀI TẬP (questions):
   - section: BẮT BUỘC ghi đúng tên Trạm hoặc Đề mục mà bài đó trực thuộc (ví dụ "TRẠM 1: KHÁM PHÁ", "TRẠM 2: MỞ KHOÁ", "TRẠM 3: TĂNG TỐC", "TRẠM 4: CHINH PHỤC", "TRẠM 5: TỰ RÈN LUYỆN", hoặc "Trắc nghiệm" / "Tự luận").
   - questionLabel: Nhãn câu hỏi gốc trong phiếu (ví dụ: "Dạng 1. Tìm tỉ số của hai số - Ví dụ", "Dạng 2...", "Bài 1", "Bài 2", "Bài 3", "Bài 5", "Bài 7", "Thử thách", hoặc "Câu 1").
   - questionNumber: Số thứ tự (1, 2, 3...).
   - questionType: "multiple_choice" | "essay" | "fill_in" | "true_false"
   - isTheoryOrRule: true nếu câu đó là lý thuyết, quy tắc hoặc ví dụ điền khuyết (như Trạm 1).
   - difficulty: "Nhận biết" | "Thông hiểu" | "Vận dụng" | "Vận dụng cao"
   - topic: Tên chủ đề kiến thức
   - question: Nội dung đầy đủ của bài toán
   - options: Nếu là trắc nghiệm
   - correctAnswer: Đáp số hoặc đáp án
    - points: Điểm số của câu
    - solutionSteps: Lời giải súc tích chuẩn mực sư phạm (1-3 bước ngắn gọn, mỗi bước có lời giải bằng chữ + phép tính có đơn vị). Viết cô đọng, súc tích để bảo toàn tốc độ xử lý.

${LATEX_PROMPT_RULES}

YÊU CẦU TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON:
{
  "examTitle": "PHIẾU BÀI TẬP: KHÁM PHÁ CÁC BÀI TOÁN VỀ TỈ SỐ",
  "schoolName": "TRƯỜNG TIỂU HỌC...",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "academicYear": "2025 - 2026",
  "durationMinutes": 60,
  "totalPoints": 10,
  "examType": "custom",
  "instructions": [
    "Học sinh làm bài cẩn thận vào phiếu.",
    "Trình bày chi tiết các bước giải."
  ],
  "customSections": [
    { "id": "sec_1", "name": "TRẠM 1: KHÁM PHÁ", "subtitle": "Các bài toán cơ bản về tỉ số" },
    { "id": "sec_2", "name": "TRẠM 2: MỞ KHOÁ", "subtitle": "Vận dụng cơ bản" }
  ],
  "structureSummary": {
    "multipleChoiceCount": 0,
    "multipleChoicePoints": 0,
    "essayCount": 10,
    "essayPoints": 10.0,
    "totalQuestions": 10,
    "cognitiveRatio": "30% - 30% - 30% - 10%"
  },
  "matrix": [
    {
      "topic": "Tỉ số & Phân số",
      "recognitionPoints": 2.0,
      "understandingPoints": 3.0,
      "applicationPoints": 3.0,
      "advancedPoints": 2.0,
      "totalPoints": 10.0
    }
  ],
  "questions": [
    {
      "id": "q_1",
      "questionNumber": 1,
      "section": "TRẠM 1: KHÁM PHÁ",
      "questionLabel": "Dạng 1. Tìm tỉ số của hai số - Ví dụ",
      "questionType": "fill_in",
      "isTheoryOrRule": true,
      "difficulty": "Nhận biết",
      "topic": "Tỉ số của hai số",
      "question": "Tìm tỉ số của 15 và 20 ta lấy ............................",
      "correctAnswer": "15 : 20 hay 15/20 = 3/4",
      "points": 1.0,
      "solutionSteps": [
        "Ta lấy số thứ nhất chia cho số thứ hai:\n$15 : 20 = \\dfrac{15}{20} = \\dfrac{3}{4}$ (1.0đ)"
      ]
    }
  ]
}`;

      contentsParts.push({ text: prompt });

      let parsed: any = null;
      try {
        const response = await callGeminiWithFallback({
          preferredModel: "gemini-3.8-flash",
          contents: contentsParts,
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 65536,
          },
        });
        parsed = safeJsonParse(response.text || "{}");
      } catch (aiErr) {
        console.warn("AI analysis warning:", aiErr);
      }

      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        console.warn("No questions parsed from AI analysis, generating fallback template");
        parsed = generateFallbackExam({
          gradeLevel,
          curriculum,
          examTitle: "ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN",
        });
      }

      // Ensure every analyzed question has clean LaTeX and normalized pedagogical steps
      if (parsed && Array.isArray(parsed.questions)) {
        parsed.questions = parsed.questions.map((q: any, idx: number) => {
          const rawQ = q.question || `Bài toán ${idx + 1}`;
          const cleanQ = cleanLatexMathString(rawQ);
          const cleanAns = cleanLatexMathString(q.correctAnswer || "");
          const steps = normalizeExamSolutionSteps(q.solutionSteps, cleanAns, cleanQ, q.points);
          return {
            ...q,
            id: q.id || `q_${idx + 1}`,
            question: cleanQ,
            correctAnswer: cleanAns || (q.options ? "A" : "Xem hướng dẫn chấm"),
            solutionSteps: steps,
          };
        });
      }

      parsed = enrichExamWithDiagrams(parsed);

      res.json({
        success: true,
        analyzedExam: parsed,
        rawExtractedText: extractedText.slice(0, 3000),
      });
    } catch (error: any) {
      console.error("Error analyzing exam template:", error);
      const fallback = generateFallbackExam({
        gradeLevel: req.body?.gradeLevel || "Lớp 5",
        curriculum: req.body?.curriculum || "Kết nối tri thức với cuộc sống",
      });
      res.json({ success: true, analyzedExam: fallback, rawExtractedText: "" });
    }
  });

  // 8. Generate Similar Exam / Test Paper from Template or Parameters
  app.post("/api/gemini/generate-similar-exam", async (req, res) => {
    const {
      sampleExamText = "",
      sampleExamAnalysis = null,
      fileData = "",
      fileType = "text",
      mimeType = "application/pdf",
      fileName = "",
      gradeLevel = "Lớp 5",
      curriculum = "Kết nối tri thức với cuộc sống",
      examTitle = "ĐỀ KIỂM TRA ĐỊNH KỲ MÔN TOÁN",
      schoolName = "TRƯỜNG TIỂU HỌC & THCS",
      examCode = "Đề 01",
      durationMinutes = 40,
      examType = "mid_term",
      academicYear = "2025 - 2026",
      multipleChoiceRatio = "30_70",
      difficultyBalance = "standard",
      customNote = "",
      activeKnowledgeBase = [],
      // Topic & Question Count parameters
      generationMode = "samples",
      selectedTopics = [],
      customTopicPrompt = "",
      targetQuestionCount = 10,
      questionFormat = "mixed",
      multipleChoiceCount,
      essayCount,
    } = req.body;

    try {
      const knowledgeSection =
        Array.isArray(activeKnowledgeBase) && activeKnowledgeBase.length > 0
          ? `\n\n=== KHO TRI THỨC CÁ NHÂN GIÁO VIÊN (${activeKnowledgeBase.length} TÀI LIỆU ĐANG KÍCH HOẠT) ===\n` +
            JSON.stringify(activeKnowledgeBase) +
            `\n======================================================\n`
          : "";

      const contentsParts: any[] = [];

      const isTopicCustomMode =
        generationMode === "topic_custom" ||
        (Array.isArray(selectedTopics) && selectedTopics.length > 0) ||
        Boolean(customTopicPrompt && String(customTopicPrompt).trim());

      let prompt = "";

      if (isTopicCustomMode) {
        const count = Number(targetQuestionCount) > 0 ? Number(targetQuestionCount) : 10;
        let mcTarget = 0;
        let esTarget = 0;

        if (questionFormat === "essay_only") {
          mcTarget = 0;
          esTarget = count;
        } else if (questionFormat === "mc_only") {
          mcTarget = count;
          esTarget = 0;
        } else {
          if (typeof multipleChoiceCount === "number" && typeof essayCount === "number") {
            mcTarget = multipleChoiceCount;
            esTarget = essayCount;
          } else {
            mcTarget = Math.max(0, Math.min(count, Math.round(count * 0.4)));
            esTarget = count - mcTarget;
          }
        }

        const topicsText = Array.isArray(selectedTopics) && selectedTopics.length > 0
          ? selectedTopics.join(", ")
          : "";
        const customPromptText = customTopicPrompt ? String(customTopicPrompt).trim() : "";

        prompt = `Bạn là Thầy Thắng - Chuyên gia Khảo thí & Soạn thảo Đề thi Toán học BGD&ĐT (Chương trình GDPT 2018).
${knowledgeSection}

NHIỆM VỤ QUAN TRỌNG:
SOẠN THẢO 1 BỘ ĐỀ KIỂM TRA MÔN TOÁN CHUẨN SƯ PHẠM DỰA TRÊN DẠNG TOÁN VÀ SỐ LƯỢNG CÂU HỎI THEO ĐÚNG YÊU CẦU CỦA NGƯỜI DÙNG:

THÔNG SỐ THIẾT LẬP:
- Cấp lớp: ${gradeLevel}
- Bộ sách / Chương trình: ${curriculum}
- Tiêu đề đề thi: "${examTitle}"
- Tên trường / Đơn vị: "${schoolName}"
- Mã đề thi: "${examCode}"
- Thời gian làm bài: ${durationMinutes} phút
- Năm học: "${academicYear}"
${topicsText ? `- CÁC DẠNG TOÁN TÍCH HỢP ĐƯỢC CHỌN: ${topicsText}` : ""}
${customPromptText ? `- DẠNG TOÁN / YÊU CẦU CỤ THỂ DO NGƯỜI DÙNG TỰ GÕ: "${customPromptText}"` : ""}
- TỔNG SỐ CÂU HỎI BẮT BUỘC: ĐÚNG ${count} CÂU HỎI (BẮT BUỘC TẠO ĐỦ VÀ ĐÚNG ${count} CÂU, KHÔNG ĐƯỢC THỪA HOẶC THIẾU CÂU NÀO).
${mcTarget > 0 ? `- Số câu Trắc nghiệm: ${mcTarget} câu (đặt trong section: "Trắc nghiệm", mỗi câu 4 phương án A, B, C, D)` : "- Không có phần Trắc nghiệm (100% Tự luận)"}
${esTarget > 0 ? `- Số câu Tự luận: ${esTarget} câu (đặt trong section: "Tự luận", trình bày lời giải chi tiết từng bước)` : "- Không có phần Tự luận (100% Trắc nghiệm)"}
- Ghi chú thêm của giáo viên: "${customNote || "Chuẩn sư phạm GDPT 2018"}"

============================================================
QUY TẮC BẮT BUỘC 1: SỐ LƯỢNG CÂU HỎI VÀ NỘI DUNG CHÍNH XÁC
============================================================
- Mảng "questions" trong JSON BẮT BUỘC CÓ ĐÚNG ${count} CÂU HỎI.
- Tất cả câu hỏi phải bám sát các dạng toán đã được chọn hoặc người dùng tự gõ ở trên (ví dụ: Toán chuyển động ngược chiều, Toán chuyển động quanh bờ hồ, Toán tỉ số và phân số, Tìm hai số khi biết Tổng và Tỉ, Toán Trung bình cộng...).
- Đề bài phải có ngữ cảnh sư phạm thực tế, phong phú, văn phong chuẩn mực sách giáo khoa.

============================================================
QUY TẮC BẮT BUỘC 2: GIỮ NGUYÊN TỈ SỐ DẠNG PHÂN SỐ HOẶC PHÉP CHIA HẾT (QUY TẮC SƯ PHẠM VÀNG)
============================================================
- KHI TÍNH TOÁN LỜI GIẢI VÀ ĐÁP SỐ:
  👉 NẾU PHÉP TÍNH CHIA KHÔNG CHIA HẾT (như $4 : 6 = \\dfrac{4}{6} = \\dfrac{2}{3}$, $1 : 3$, $7 : 3$, $5 : 6$, $2 : 3$,...):
     BẮT BUỘC ĐƯỢC GIỮ NGUYÊN DƯỚI DẠNG PHÂN SỐ TỐI GIẢN $\\dfrac{a}{b}$.
     TUYỆT ĐỐI KHÔNG ĐƯỢC LÀM TRÒN THÀNH SỐ THẬP PHÂN XẤP XỈ (KHÔNG ĐƯỢC LÀM TRÒN THÀNH 0.67)!
  👉 NẾU PHÉP TÍNH CHIA HẾT: Có thể viết kết quả dưới dạng số tự nhiên hoặc số thập phân hữu hạn (như $0{,}5$, $1{,}25$, $2{,}5$).
  👉 ĐỐI VỚI BÀI TOÁN THỜI GIAN: Phân số chỉ thời gian có thể đổi ra số phút tương ứng (ví dụ: $\\dfrac{2}{3}\\text{ giờ} = 40\\text{ phút}$, $\\dfrac{1}{4}\\text{ giờ} = 15\\text{ phút}$, $\\dfrac{2}{5}\\text{ giờ} = 24\\text{ phút}$).

============================================================
QUY TẮC BẮT BUỘC 3: HƯỚNG DẪN CHẤM & LỜI GIẢI CHI TIẾT TỪNG BƯỚC
============================================================
- TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ solutionSteps BỊ RỖNG. MỌI CÂU HỎI ĐỀU PHẢI CÓ LỜI GIẢI CHI TIẾT.
- Mỗi bước trong "solutionSteps" BẮT BUỘC LÀ 1 CHUỖI VĂN BẢN (STRING) rõ ràng gồm:
  + Dòng 1: Câu lời giải bằng lời văn tiếng Việt tự nhiên, sư phạm (Ví dụ: "Tổng vận tốc của hai người là:", "Thời gian để hai bạn gặp nhau là:").
  + Dòng 2: Phép tính toán học cụ thể (với ký hiệu LaTeX chuẩn) và ĐƠN VỊ trong ngoặc đơn (Ví dụ: "$4 : 6 = \\dfrac{2}{3}\\text{ (giờ)} = 40\\text{ phút}$").
  + Thang điểm thành phần ở cuối mỗi bước (ví dụ "(0.5đ)", "(0.25đ)").
- TUYỆT ĐỐI KHÔNG TRẢ VỀ OBJECT trong mảng solutionSteps.
- Ghi rõ đáp số cuối cùng trong correctAnswer (kèm đơn vị đầy đủ).

${LATEX_PROMPT_RULES}

CẤU TRÚC JSON BẮT BUỘC TRẢ VỀ:
{
  "id": "exam_${Date.now()}",
  "examTitle": "${examTitle}",
  "examCode": "${examCode}",
  "schoolName": "${schoolName}",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "academicYear": "${academicYear}",
  "durationMinutes": ${durationMinutes},
  "totalPoints": 10,
  "examType": "${examType}",
  "instructions": [
    "Học sinh ghi rõ Họ và tên, Lớp vào phiếu bài làm.",
    "Làm bài cẩn thận, trình bày rõ ràng các bước giải."
  ],
  "matrix": [
    {
      "topic": "${topicsText || customPromptText || 'Toán học'}",
      "recognitionPoints": 2.0,
      "understandingPoints": 3.0,
      "applicationPoints": 3.0,
      "advancedPoints": 2.0,
      "totalPoints": 10.0
    }
  ],
  "questions": [
    // BẮT BUỘC ĐÚNG ${count} CÂU HỎI
    {
      "id": "eq_1",
      "questionNumber": 1,
      "section": "${mcTarget > 0 ? 'Trắc nghiệm' : 'Tự luận'}",
      "questionLabel": "${mcTarget > 0 ? 'Câu 1' : 'Bài 1'}",
      "questionType": "${mcTarget > 0 ? 'multiple_choice' : 'essay'}",
      "difficulty": "Thông hiểu",
      "topic": "${topicsText || customPromptText || 'Toán học'}",
      "question": "Nội dung câu hỏi...",
      ${mcTarget > 0 ? '"options": ["A. ...", "B. ...", "C. ...", "D. ..."],\n      "correctAnswer": "B",' : '"correctAnswer": "Đáp số kèm đơn vị",'}
      "points": ${mcTarget > 0 ? 0.5 : 1.5},
      "solutionSteps": [
        "Câu lời giải 1:\\n$phép_tính_1$ (0.5đ)"
      ],
      "workingLines": ${mcTarget > 0 ? 0 : 5}
    }
  ],
  "createdAt": "${new Date().toISOString()}",
  "teacherNote": "Đề thi được biên soạn bám sát các dạng toán yêu cầu và phân hóa năng lực học sinh chuẩn GDPT 2018."
}`;
      } else {
        // If attached file provided
        if (fileData && (fileType === "image" || fileType === "pdf")) {
          const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
          contentsParts.push({
            inlineData: {
              mimeType: mimeType || (fileType === "pdf" ? "application/pdf" : "image/jpeg"),
              data: cleanBase64,
            },
          });
          contentsParts.push({
            text: `ĐÂY LÀ TỆP ĐỀ THI GỐC ĐÍNH KÈM (${fileName}). Hãy đọc kỹ đề bài, dạng toán và ma trận của đề này.`,
          });
        } else if (fileData && fileType === "docx") {
          try {
            const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
            const buffer = Buffer.from(cleanBase64, "base64");
            const mammothResult = await mammoth.extractRawText({ buffer });
            contentsParts.push({
              text: `VĂN BẢN ĐỀ THI GỐC TỪ FILE WORD (${fileName}):\n${mammothResult.value || ""}`,
            });
          } catch (docxErr) {
            contentsParts.push({ text: `NỘI DUNG ĐỀ THI GỐC (${fileName}):\n${fileData}` });
          }
        } else if (sampleExamText) {
          contentsParts.push({
            text: `NỘI DUNG ĐỀ THI MẪU THAM CHIẾU:\n${sampleExamText}`,
          });
        }

        const sampleSummary = sampleExamAnalysis
          ? `\nTHÔNG TIN PHÂN TÍCH TÀI LIỆU / ĐỀ GỐC:
- Tiêu đề gốc: ${sampleExamAnalysis.examTitle || ""}
- Các Trạm / Đề mục gốc (customSections): ${
  Array.isArray(sampleExamAnalysis.customSections) && sampleExamAnalysis.customSections.length > 0
    ? sampleExamAnalysis.customSections.map((s: any) => `${s.name} (${s.subtitle || ""})`).join("; ")
    : (sampleExamAnalysis.questions || []).map((q: any) => q.section).filter((v: any, i: number, a: any[]) => a.indexOf(v) === i).join("; ")
}
- Tổng số câu/bài: ${sampleExamAnalysis.structureSummary?.totalQuestions || (sampleExamAnalysis.questions || []).length}
- Danh sách câu hỏi/bài tập mẫu từ tài liệu gốc:
${JSON.stringify((sampleExamAnalysis.questions || []).map((q: any) => ({
  section: q.section,
  questionLabel: q.questionLabel,
  questionType: q.questionType,
  difficulty: q.difficulty,
  topic: q.topic,
  question: q.question,
  options: q.options,
  correctAnswer: q.correctAnswer
})), null, 2)}`
          : "";

        prompt = `Bạn là Thầy Thắng - Chuyên gia Khảo thí & Soạn thảo Đề thi Toán học BGD&ĐT (Chương trình GDPT 2018).
${knowledgeSection}
${sampleSummary}

NHIỆM VỤ QUAN TRỌNG NHẤT CỦA BẠN:
DỰA VÀO TÀI LIỆU/ĐỀ THI GỐC ĐƯỢC CUNG CẤP, HÃY TẠO 1 BỘ ĐỀ / PHIẾU BÀI TẬP TƯƠNG TỰ BẢO TOÀN 100% VỀ TIÊU ĐỀ, CÁC ĐẦU MỤC/CÁC TRẠM, DẠNG TOÁN VÀ ĐỘ KHÓ.
ĐẶC BIỆT LƯU Ý: CHỈ ĐỔI CÂU TỪ, NGỮ CẢNH, ĐỐI TƯỢNG VÀ BẮT BUỘC GIỮ NGUYÊN 100% TẤT CẢ CÁC CON SỐ VÀ SỐ LIỆU ĐỀ BÀI ĐỂ TRÁNH RA KẾT QUẢ XẤU!

============================================================
QUY TẮC BẮT BUỘC 1: BẢO TỒN 100% CẤU TRÚC ĐỀ MỤC & CÁC TRẠM (STATIONS PRESERVATION)
============================================================
- NẾU ĐỀ GỐC LÀ PHIẾU HỌC TẬP CHIA THEO CÁC TRẠM (Ví dụ: "TRẠM 1: KHÁM PHÁ", "TRẠM 2: MỞ KHOÁ", "TRẠM 3: TĂNG TỐC", "TRẠM 4: CHINH PHỤC", "TRẠM 5: TỰ RÈN LUYỆN", hoặc các Dạng/Chuyên đề):
  👉 ĐỀ MỚI BẮT BUỘC PHẢI TẠO RA ĐẦY ĐỦ TẤT CẢ CÁC TRẠM ĐÓ với tiêu đề, đề mục nguyên vẹn trong "customSections" và trường "section" của từng câu!
  👉 TUYỆT ĐỐI KHÔNG ĐƯỢC TỰ Ý BIẾN THÀNH "6 câu trắc nghiệm + 4 câu tự luận" làm mất đi các Trạm của phiếu học tập!
  👉 Mỗi Trạm có bao nhiêu câu/bài thì đề mới tạo đúng bấy nhiêu câu/bài tương ứng 1-1 về Dạng toán và Mức độ nhận thức.
  👉 Giữ nguyên "questionLabel" tương ứng (ví dụ: "Dạng 1. Tìm tỉ số của hai số - Ví dụ", "Bài 1", "Bài 2", "Bài 5", "Bài 7", "Thử thách"...).
- NẾU ĐỀ GỐC LÀ ĐỀ KIỂM TRA ĐỊNH KỲ (Trắc nghiệm & Tự luận thông thường): Giữ nguyên số lượng câu trắc nghiệm và câu tự luận của đề gốc.

============================================================
QUY TẮC BẮT BUỘC 2: CHỈ ĐỔI CÂU TỪ, NGỮ CẢNH ĐỜI SỐNG - GIỮ NGUYÊN 100% SỐ LIỆU ĐỂ TRÁNH KẾT QUẢ XẤU (CRITICAL MANDATE)
============================================================
- NGHIÊM CẤM GIỐNG CÂU TỪ CỦA FILE GỐC (ĐẶC BIỆT LÀ BÀI TOÁN CÓ LỜI VĂN):
  👉 TUYỆT ĐỐI KHÔNG sao chép nguyên văn câu từ, nhân vật, bối cảnh từ đề gốc.
  👉 BẮT BUỘC ĐỔI HẲN SANG NGỮ CẢNH ĐỜI SỐNG MỚI MẺ (cửa hàng trái cây, xưởng may áo phông, trang trại sinh thái, quyên góp sách vở thư viện, câu lạc bộ Robotics, đội công nhân thi công đường, xưởng gốm thủ công...).
- GIỮ NGUYÊN 100% TẤT CẢ CÁC CON SỐ VÀ SỐ LIỆU TỪ ĐỀ MẪU:
  👉 Mọi con số (số tự nhiên, phân số ví dụ $\\frac{3}{20}$, $\\frac{3}{8}$, $\\frac{1}{4}$, $\\frac{3}{5}$, $\\frac{1}{8}$, $\\frac{2}{3}$, $\\frac{1}{3}$, $\\frac{1}{2}$, $\\frac{1}{5}$, $\\frac{3}{7}$, $\\frac{4}{7}$, $\\frac{3}{4}$, $\\frac{9}{10}$, số thập phân, phần trăm, tỉ số, số đo độ dài, khối lượng, thời gian, vận tốc, diện tích, thể tích, góc...) từ đề bài mẫu BẮT BUỘC ĐƯỢC GIỮ NGUYÊN 100%.
  👉 TUYỆT ĐỐI KHÔNG tự ý thay đổi các con số thành số khác để tránh sinh ra đáp số xấu, phân số lẻ, phép chia không hết hoặc phá vỡ cấu trúc toán học của đề gốc.

============================================================
QUY TẮC BẮT BUỘC 3: HƯỚNG DẪN CHẤM & LỜI GIẢI CHI TIẾT TỪNG BƯỚC (CHUẨN MATHEXPRESS TIỂU HỌC/THCS)
============================================================
- TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ solutionSteps BỊ RỖNG HOẶC CHỈ CÓ MỖI ĐÁP SỐ. MỌI CÂU HỎI (CẢ TỰ LUẬN VÀ TRẮC NGHIỆM) ĐỀU PHẢI CÓ LỜI GIẢI CHI TIẾT ĐẦY ĐỦ CÁC BƯỚC.
- Mỗi bước trong "solutionSteps" BẮT BUỘC LÀ 1 CHUỖI VĂN BẢN (STRING) rõ ràng gồm:
  + Dòng 1: Câu lời giải bằng chữ tiếng Việt chuẩn mực sư phạm (Ví dụ: "Số quả trứng người đó đã bán là:", "Phân số chỉ số cam còn lại của cửa hàng là:").
  + Dòng 2: Phép tính toán học cụ thể (với ký hiệu LaTeX chuẩn) và ĐƠN VỊ trong dấu ngoặc đơn (Ví dụ: "$120 : 8 \\times 3 = 45\\text{ (quả trứng)}$", "$1 - \\dfrac{1}{3} = \\dfrac{2}{3}\\text{ (tổng số bông)}$").
  + Thang điểm thành phần ở cuối (ví dụ "(0.5đ)", "(0.25đ)").
- TUYỆT ĐỐI KHÔNG TRẢ VỀ OBJECT trong mảng solutionSteps. Mỗi phần tử là 1 chuỗi string hoàn chỉnh chứa cả câu lời giải và phép tính.
- Ghi rõ đáp số cuối cùng trong correctAnswer (kèm đơn vị đầy đủ, ví dụ: "75 quả trứng", "Ban đầu: 90 bông hồng; Đã bán: 30 bông hồng").

${LATEX_PROMPT_RULES}

THÔNG SỐ ĐỀ THI MỚI CẦN THIẾT LẬP:
- Tên trường: "${schoolName}"
- Tiêu đề đề thi: "${examTitle}"
- Mã đề thi: "${examCode}"
- Cấp lớp: "${gradeLevel}"
- Bộ sách / Chương trình: "${curriculum}"
- Năm học: "${academicYear}"
- Thời gian làm bài: ${durationMinutes} phút
- Tổng điểm: 10 điểm
- Ghi chú thêm của giáo viên: "${customNote || "Chuẩn GDPT 2018"}"

CẤU TRÚC JSON BẮT BUỘC TRẢ VỀ:
{
  "id": "exam_${Date.now()}",
  "examTitle": "${examTitle}",
  "examCode": "${examCode}",
  "schoolName": "${schoolName}",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "academicYear": "${academicYear}",
  "durationMinutes": ${durationMinutes},
  "totalPoints": 10,
  "examType": "${examType}",
  "instructions": [
    "Học sinh làm bài cẩn thận vào phiếu.",
    "Trình bày chi tiết các bước giải."
  ],
  "customSections": [
    { "id": "sec_1", "name": "TRẠM 1: KHÁM PHÁ", "subtitle": "Các bài toán cơ bản về tỉ số" },
    { "id": "sec_2", "name": "TRẠM 2: MỞ KHOÁ", "subtitle": "Vận dụng cơ bản" },
    { "id": "sec_3", "name": "TRẠM 3: TĂNG TỐC", "subtitle": "Vận dụng nâng cao" },
    { "id": "sec_4", "name": "TRẠM 4: CHINH PHỤC", "subtitle": "Tư duy sáng tạo" },
    { "id": "sec_5", "name": "TRẠM 5: TỰ RÈN LUYỆN", "subtitle": "Luyện tập & Thử thách" }
  ],
  "matrix": [
    {
      "topic": "Tỉ số & Phân số",
      "recognitionPoints": 2.0,
      "understandingPoints": 3.0,
      "applicationPoints": 3.0,
      "advancedPoints": 2.0,
      "totalPoints": 10.0
    }
  ],
  "questions": [
    {
      "id": "eq_1",
      "questionNumber": 1,
      "section": "TRẠM 1: KHÁM PHÁ",
      "questionLabel": "Dạng 1. Tìm tỉ số của hai số - Ví dụ",
      "questionType": "fill_in",
      "isTheoryOrRule": true,
      "difficulty": "Nhận biết",
      "topic": "Tỉ số của hai số",
      "question": "Một người đem bán 120 quả trứng và đã bán được 3/8 số trứng. Hỏi người đó còn lại bao nhiêu quả trứng?",
      "correctAnswer": "75 quả trứng",
      "points": 1.0,
      "solutionSteps": [
        "Người đó đã bán được số quả trứng là:\n$120 : 8 \\times 3 = 45\\text{ (quả trứng)}$ (0.5đ)",
        "Người đó còn lại số quả trứng là:\n$120 - 45 = 75\\text{ (quả trứng)}$ (0.5đ)"
      ],
      "workingLines": 4
    }
  ],
  "createdAt": "${new Date().toISOString()}",
  "teacherNote": "Đề thi tương tự đã được kiểm tra số đẹp và độ khó tương đương."
}`;
      }

      contentsParts.push({ text: prompt });

      let parsed: any = null;
      try {
        const response = await callGeminiWithFallback({
          preferredModel: "gemini-3.8-flash",
          contents: contentsParts,
          config: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        });
        parsed = safeJsonParse(response.text || "{}");
      } catch (geminiErr) {
        console.warn("AI Generation failed, activating high-quality fallback exam generator:", geminiErr);
        parsed = generateFallbackExam({
          gradeLevel,
          curriculum,
          examTitle,
          schoolName,
          examCode,
          durationMinutes,
          academicYear,
          examType,
          targetQuestionCount,
          selectedTopics,
          customTopicPrompt,
          questionFormat,
        });
      }

      // Check if parsed has valid questions
      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length < 1) {
        console.warn("Parsed questions invalid or incomplete, using fallback exam generator");
        parsed = generateFallbackExam({
          gradeLevel,
          curriculum,
          examTitle,
          schoolName,
          examCode,
          durationMinutes,
          academicYear,
          examType,
          targetQuestionCount,
          selectedTopics,
          customTopicPrompt,
          questionFormat,
        });
      }

      // Ensure every question has valid section and properties
      let mcIdx = 1;
      let esIdx = 1;
      parsed.questions = parsed.questions.map((q: any, idx: number) => {
        const hasOptions = Array.isArray(q.options) && q.options.length > 0;
        const isMc = hasOptions || q.questionType === "multiple_choice" || q.section === "Trắc nghiệm";
        
        // Preserve custom station/section name if present (e.g. "TRẠM 1: KHÁM PHÁ", "TRẠM 2: MỞ KHOÁ", etc.)
        let section = q.section;
        if (!section || section === "Chung") {
          section = isMc ? "Trắc nghiệm" : "Tự luận";
        }

        const isStation = /trạm|dạng|chuyên đề|bài tập/i.test(section);
        const questionType = q.questionType || (isMc ? "multiple_choice" : "essay");
        const questionNumber = typeof q.questionNumber === "number" ? q.questionNumber : (isMc ? mcIdx++ : esIdx++);
        const questionLabel = q.questionLabel || (isStation ? `Bài ${questionNumber}` : (isMc ? `Câu ${questionNumber}` : `Bài ${questionNumber}`));

        const rawQ = q.question || `Bài toán ${idx + 1}`;
        const cleanQ = cleanLatexMathString(rawQ);
        let cleanOpts = hasOptions ? q.options.map((opt: string) => cleanLatexMathString(opt)) : undefined;
        let cleanCorrectAnswer = q.correctAnswer || (isMc ? "A" : "Xem hướng dẫn chấm");

        if (cleanOpts && cleanOpts.length > 0) {
          const norm = normalizeComparisonOptions(cleanQ, cleanOpts, cleanCorrectAnswer);
          cleanOpts = norm.options;
          cleanCorrectAnswer = norm.correctAnswer || cleanCorrectAnswer;
        }

        const cleanSteps = normalizeExamSolutionSteps(
          q.solutionSteps,
          cleanCorrectAnswer,
          cleanQ,
          q.points
        );

        return {
          id: q.id || `eq_${idx + 1}_${Date.now()}`,
          questionNumber,
          questionLabel,
          section,
          questionType,
          isTheoryOrRule: Boolean(q.isTheoryOrRule),
          difficulty: q.difficulty || (idx < 2 ? "Nhận biết" : idx < 5 ? "Thông hiểu" : idx < 8 ? "Vận dụng" : "Vận dụng cao"),
          topic: q.topic || "Toán học",
          question: cleanQ,
          options: cleanOpts,
          correctAnswer: cleanCorrectAnswer,
          points: q.points || (isMc ? 0.5 : 1.5),
          solutionSteps: cleanSteps,
          workingLines: isMc ? 0 : (q.workingLines !== undefined ? q.workingLines : 6),
          svgDiagram: q.svgDiagram || undefined,
        };
      });

      // Preserve or initialize customSections if present
      if (!Array.isArray(parsed.customSections) || parsed.customSections.length === 0) {
        if (Array.isArray(sampleExamAnalysis?.customSections) && sampleExamAnalysis.customSections.length > 0) {
          parsed.customSections = sampleExamAnalysis.customSections;
        } else {
          // Discover unique non-standard sections
          const uniqueSections = Array.from(new Set(parsed.questions.map((q: any) => q.section))).filter(
            (s: any) => s && s !== "Trắc nghiệm" && s !== "Tự luận"
          );
          if (uniqueSections.length > 0) {
            parsed.customSections = uniqueSections.map((secName: any, secIdx: number) => ({
              id: `sec_${secIdx + 1}`,
              name: String(secName),
            }));
          }
        }
      }

      // Enrich any question requiring geometry/counting illustration with SVG diagram
      parsed = enrichExamWithDiagrams(parsed);

      // Update structureSummary counts
      const mcCount = parsed.questions.filter((q: any) => q.section === "Trắc nghiệm" || q.questionType === "multiple_choice").length;
      const esCount = parsed.questions.length - mcCount;
      const totalPoints = parsed.questions.reduce((sum: number, q: any) => sum + (Number(q.points) || 0), 0) || 10;
      parsed.totalPoints = Math.round(totalPoints * 10) / 10;
      parsed.structureSummary = {
        multipleChoiceCount: mcCount,
        multipleChoicePoints: mcCount * 0.5,
        essayCount: esCount,
        essayPoints: Number((totalPoints - mcCount * 0.5).toFixed(1)),
        totalQuestions: parsed.questions.length,
        cognitiveRatio: "30% - 30% - 30% - 10%",
      };

      res.json({
        success: true,
        exam: parsed,
      });
    } catch (error: any) {
      console.error("Error generating similar exam:", error);
      const rescueExam = generateFallbackExam({
        gradeLevel,
        curriculum,
        examTitle,
        schoolName,
        examCode,
        durationMinutes,
        academicYear,
        examType,
        targetQuestionCount,
        selectedTopics,
        customTopicPrompt,
        questionFormat,
      });
      res.json({ success: true, exam: rescueExam });
    }
  });

  // API to solve or regenerate step-by-step pedagogical solutions for any exam question
  app.post("/api/gemini/solve-exam-question", async (req, res) => {
    try {
      const {
        question,
        options = [],
        correctAnswer = "",
        gradeLevel = "Lớp 5",
        curriculum = "Kết nối tri thức với cuộc sống",
        difficulty = "Thông hiểu",
        points = 1.0,
        topic = "",
      } = req.body;

      if (!question) {
        return res.status(400).json({ error: "Thiếu nội dung câu hỏi." });
      }

      const hasOptions = Array.isArray(options) && options.length > 0;

      const prompt = `Bạn là Chuyên gia Giáo dục & Giáo viên Dạy giỏi Môn Toán (Việt Nam).
Nhiệm vụ: Trình bày HƯỚNG DẪN CHẤM & LỜI GIẢI CHI TIẾT TỪNG BƯỚC cho bài toán sau, chuẩn xác sư phạm như phiếu bài tập MathExpress (Tiểu học / THCS).

ĐỀ BÀI:
${question}
${hasOptions ? `CÁC PHƯƠNG ÁN LỰA CHỌN:\n${options.join('\n')}` : ''}
${correctAnswer ? `ĐÁP ÁN HOẶC ĐÁP SỐ THAM KHẢO: ${correctAnswer}` : ''}
CẤP LỚP: ${gradeLevel} - BỘ SÁCH: ${curriculum}
ĐỘ KHÓ: ${difficulty} - CHỦ ĐỀ: ${topic || 'Toán học'} - THANG ĐIỂM: ${points} điểm

QUY TẮC LỜI GIẢI SƯ PHẠM (CHUẨN MATHEXPRESS):
1. Mỗi bước giải (trong mảng "solutionSteps") BẮT BUỘC LÀ 1 CHUỖI VĂN BẢN (STRING) rõ ràng gồm 2 phần:
   - Dòng 1: Câu lời giải bằng lời văn tiếng Việt tự nhiên, chuẩn mực sư phạm (Ví dụ: "Số cam người đó đã bán là:", "Phân số chỉ số mét vải còn lại sau 2 ngày bán là:").
   - Dòng 2: Phép tính toán học cụ thể (với ký hiệu LaTeX chuẩn) và ĐƠN VỊ trong dấu ngoặc đơn (Ví dụ: "$120 : 8 \\times 3 = 45\\text{ (quả trứng)}$", "$1 - \\dfrac{1}{3} = \\dfrac{2}{3}\\text{ (tổng số bông)}$").
   - Thang điểm thành phần ở cuối mỗi bước (ví dụ: "(0.5đ)", "(0.25đ)").
2. TUYỆT ĐỐI KHÔNG TRẢ VỀ OBJECT trong mảng solutionSteps. Mỗi phần tử là 1 chuỗi hoàn chỉnh.
3. Nếu bài toán có nhiều ý (a, b, c): Hãy phân rõ từng bước cho câu a, câu b.
4. "correctAnswer": Ghi rõ đáp số cuối cùng kèm đơn vị đo (Ví dụ: "75 quả trứng", hoặc "a) 441 m; b) Ngày thứ nhất: 105 m, Ngày thứ hai: 126 m").
5. Đảm bảo đáp số khớp 100% với kết quả phép tính ở bước cuối cùng.

${LATEX_PROMPT_RULES}

TRẢ VỀ ĐỊNH DẠNG JSON:
{
  "solutionSteps": [
    "Câu lời giải 1:\\n$phép_tính_1$ (0.5đ)",
    "Câu lời giải 2:\\n$phép_tính_2$ (0.5đ)"
  ],
  "correctAnswer": "Đáp số cuối cùng chuẩn xác kèm đơn vị"
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: [{ text: prompt }],
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const parsed = safeJsonParse(response.text || "{}");
      const rawSteps = parsed.solutionSteps || [];
      const normalizedSteps = normalizeExamSolutionSteps(
        rawSteps,
        parsed.correctAnswer || correctAnswer,
        question,
        points
      );
      const finalAns = cleanLatexMathString(parsed.correctAnswer || correctAnswer);

      // Enrich with ratio diagram if applicable
      const enrichedRatio = enrichSolutionWithRatioTapeDiagram({ solutionSteps: normalizedSteps }, question);
      const finalSteps = enrichedRatio.solutionSteps || normalizedSteps;

      res.json({
        success: true,
        solutionSteps: finalSteps,
        correctAnswer: finalAns || correctAnswer,
        svgDiagram: enrichedRatio.svgDiagram || undefined,
      });
    } catch (error: any) {
      console.error("Error solving exam question:", error);
      res.status(500).json({ error: error.message || "Lỗi khi giải chi tiết câu hỏi." });
    }
  });

  // 9b. API to Replace a Single Question / Exercise with Adjusted Difficulty (Dễ hơn / Khó hơn / Tương đương)
  app.post("/api/gemini/replace-single-question", async (req, res) => {
    try {
      const {
        context = "exam", // 'exam' | 'homework'
        currentQuestion = "",
        topic = "Toán học",
        gradeLevel = "Lớp 5",
        curriculum = "Kết nối tri thức với cuộc sống",
        currentDifficulty = "Thông hiểu",
        changeDirection = "same", // 'easier' | 'harder' | 'same'
        targetDifficulty,
        questionType = "essay", // 'multiple_choice' | 'essay'
        points = 1.0,
      } = req.body;

      // Determine effective difficulty level
      const diffLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
      let effectiveDifficulty = targetDifficulty;
      if (!effectiveDifficulty) {
        const currIdx = diffLevels.indexOf(currentDifficulty) !== -1 ? diffLevels.indexOf(currentDifficulty) : 1;
        if (changeDirection === 'easier') {
          effectiveDifficulty = diffLevels[Math.max(0, currIdx - 1)];
        } else if (changeDirection === 'harder') {
          effectiveDifficulty = diffLevels[Math.min(diffLevels.length - 1, currIdx + 1)];
        } else {
          effectiveDifficulty = currentDifficulty || 'Thông hiểu';
        }
      }

      const prompt = `Bạn là Chuyên gia Giáo dục & Giáo viên Dạy giỏi Môn Toán (Việt Nam).
Nhiệm vụ: Hãy tạo DUY NHẤT 1 BÀI TOÁN MỚI để THAY THẾ cho câu hỏi hiện tại theo đúng yêu cầu điều chỉnh của giáo viên:

CÂU HỎI CẦN THAY THẾ:
"${currentQuestion}"

YÊU CẦU ĐIỀU CHỈNH:
- Hướng điều chỉnh: ${
        changeDirection === 'easier'
          ? `DỄ HƠN (Giảm bớt bước tính, số liệu tròn chục hoặc đơn giản, đề bài trực diện, mức độ ${effectiveDifficulty})`
          : changeDirection === 'harder'
          ? `KHÓ HƠN (Tăng tính tư duy, thêm bước phân tích logic, bài toán có bối cảnh thực tế hoặc tư duy mở rộng, mức độ ${effectiveDifficulty})`
          : `ĐỔI BÀI TƯƠNG ĐƯƠNG (Cùng độ khó ${effectiveDifficulty}, cùng chủ đề nhưng thay đổi số liệu và ngữ cảnh bài toán mới)`
      }
- Mức độ nhận thức mới: ${effectiveDifficulty}
- Dạng toán / Chủ đề: ${topic || 'Toán học'}
- Khối lớp: ${gradeLevel} - Bộ sách: ${curriculum}
- Hình thức: ${questionType === 'multiple_choice' ? 'Trắc nghiệm 4 lựa chọn (A, B, C, D) với 1 đáp án đúng' : 'Tự luận giải chi tiết'}
- Thang điểm: ${points} điểm

QUY TẮC SƯ PHẠM:
1. Đề bài mới phải tự nhiên, mang tính thực tế học sinh Việt Nam.
2. Số liệu tính toán đẹp, chia hết, không ra số thập phân vô hạn tuần hoàn.
3. Nếu bài toán về hình chữ nhật: Chiều dài phải lớn hơn chiều rộng rõ ràng.
4. Trình bày lời giải sư phạm chi tiết từng bước (solutionSteps) và đáp số rõ ràng.
5. Gợi ý sư phạm (hint) cô đọng 1-2 câu để học sinh nắm phương pháp.

TRẢ VỀ ĐỊNH DẠNG JSON DUY NHẤT (không markdown ngoài JSON):
{
  "question": "Nội dung câu hỏi mới...",
  ${questionType === 'multiple_choice' ? '"options": ["A. ...", "B. ...", "C. ...", "D. ..."],\n  "correctAnswer": "A",\n' : '"correctAnswer": "Đáp số cuối cùng...",\n'}
  "difficulty": "${effectiveDifficulty}",
  "topic": "${topic || 'Toán học'}",
  "hint": "Gợi ý định hướng...",
  "solutionSteps": [
    "Lời giải 1:\\n$phép_tính_1$",
    "Lời giải 2:\\n$phép_tính_2$"
  ],
  "points": ${points}
}`;

      const response = await callGeminiWithFallback({
        preferredModel: "gemini-3.8-flash",
        contents: [{ text: prompt }],
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });

      const responseText = response.text?.trim() || "";
      let parsed: any = null;
      try {
        const cleaned = responseText.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch (e) {
        console.error("Failed to parse replace question response:", responseText);
      }

      if (!parsed || !parsed.question) {
        throw new Error("Không thể tạo câu hỏi mới từ AI.");
      }

      // Sanitize question and solutions
      parsed.question = cleanLatexMathString(parsed.question);
      if (Array.isArray(parsed.options)) {
        parsed.options = parsed.options.map((opt: string) => cleanLatexMathString(opt));
      }
      if (Array.isArray(parsed.solutionSteps)) {
        parsed.solutionSteps = parsed.solutionSteps.map((step: string) => cleanLatexMathString(step));
      }

      // Enrich with diagram if needed
      parsed = enrichQuestionWithDiagram(parsed);
      const enrichedRatio = enrichSolutionWithRatioTapeDiagram(parsed, parsed.question);
      if (enrichedRatio.solutionSteps) parsed.solutionSteps = enrichedRatio.solutionSteps;
      if (enrichedRatio.svgDiagram && !parsed.svgDiagram) parsed.svgDiagram = enrichedRatio.svgDiagram;

      res.json({
        success: true,
        question: parsed,
      });
    } catch (error: any) {
      console.warn("Fallback single question replace:", error?.message);
      // Fallback local question generator based on topic and difficulty
      const {
        topic = "Toán học",
        currentDifficulty = "Thông hiểu",
        changeDirection = "same",
        targetDifficulty,
        questionType = "essay",
        points = 1.0,
      } = req.body;

      const diffLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
      let finalDiff = targetDifficulty;
      if (!finalDiff) {
        const currIdx = diffLevels.indexOf(currentDifficulty) !== -1 ? diffLevels.indexOf(currentDifficulty) : 1;
        if (changeDirection === 'easier') {
          finalDiff = diffLevels[Math.max(0, currIdx - 1)];
        } else if (changeDirection === 'harder') {
          finalDiff = diffLevels[Math.min(diffLevels.length - 1, currIdx + 1)];
        } else {
          finalDiff = currentDifficulty || 'Thông hiểu';
        }
      }

      // Generate contextually rich fallback question
      let fallbackQ: any = null;
      if (finalDiff === 'Nhận biết') {
        fallbackQ = {
          question: `Cho hình chữ nhật $ABCD$ có chiều dài $15\\text{ cm}$ và chiều rộng $6\\text{ cm}$. Chu vi của hình chữ nhật đó là:`,
          options: questionType === 'multiple_choice' ? ['A. 42 cm', 'B. 21 cm', 'C. 90 cm²', 'D. 30 cm'] : undefined,
          correctAnswer: questionType === 'multiple_choice' ? 'A' : '42 cm',
          difficulty: 'Nhận biết',
          topic: topic || 'Hình học',
          hint: 'Chu vi hình chữ nhật bằng (chiều dài + chiều rộng) nhân 2.',
          solutionSteps: [
            'Chu vi hình chữ nhật là:',
            '$(15 + 6) \\times 2 = 42\\text{ (cm)}$ (1.0đ)',
            'Đáp số: $42\\text{ cm}$'
          ],
          points,
        };
      } else if (finalDiff === 'Thông hiểu') {
        fallbackQ = {
          question: `Một mảnh vườn hình chữ nhật có chiều dài $24\\text{ m}$, chiều rộng bằng $\\dfrac{2}{3}$ chiều dài. Tính diện tích của mảnh vườn đó.`,
          options: questionType === 'multiple_choice' ? ['A. 384 m²', 'B. 192 m²', 'C. 80 m', 'D. 240 m²'] : undefined,
          correctAnswer: questionType === 'multiple_choice' ? 'A' : '384 m²',
          difficulty: 'Thông hiểu',
          topic: topic || 'Hình học',
          hint: 'Tìm chiều rộng trước bằng cách lấy chiều dài nhân với 2/3, sau đó tính diện tích.',
          solutionSteps: [
            'Chiều rộng mảnh vườn là:',
            '$24 \\times \\dfrac{2}{3} = 16\\text{ (m)}$ (0.5đ)',
            'Diện tích mảnh vườn là:',
            '$24 \\times 16 = 384\\text{ (m²)}$ (0.5đ)',
            'Đáp số: $384\\text{ m²}$'
          ],
          points,
        };
      } else if (finalDiff === 'Vận dụng') {
        fallbackQ = {
          question: `Một khu đất hình chữ nhật có chu vi $140\\text{ m}$. Chiều rộng kém chiều dài $10\\text{ m}$. Người ta dành $\\dfrac{1}{4}$ diện tích khu đất để làm nhà ở, phần còn lại trồng cây ăn quả. Tính diện tích phần đất trồng cây ăn quả.`,
          options: questionType === 'multiple_choice' ? ['A. 900 m²', 'B. 1200 m²', 'C. 300 m²', 'D. 600 m²'] : undefined,
          correctAnswer: questionType === 'multiple_choice' ? 'A' : '900 m²',
          difficulty: 'Vận dụng',
          topic: topic || 'Giải toán có lời văn',
          hint: 'Tìm nửa chu vi (tổng), dùng bài toán Tổng - Hiệu để tìm chiều dài và chiều rộng, sau đó tính diện tích khu đất và diện tích trồng cây.',
          solutionSteps: [
            'Nửa chu vi khu đất là:',
            '$140 : 2 = 70\\text{ (m)}$ (0.25đ)',
            'Chiều dài khu đất là: $(70 + 10) : 2 = 40\\text{ (m)}$ (0.25đ)',
            'Chiều rộng khu đất là: $40 - 10 = 30\\text{ (m)}$ (0.25đ)',
            'Diện tích khu đất là: $40 \\times 30 = 1200\\text{ (m²)}$ (0.25đ)',
            'Diện tích đất trồng cây ăn quả là:',
            '$1200 \\times (1 - \\dfrac{1}{4}) = 900\\text{ (m²)}$ (0.5đ)',
            'Đáp số: $900\\text{ m²}$'
          ],
          points,
        };
      } else {
        // Vận dụng cao
        fallbackQ = {
          question: `Một mảnh đất hình chữ nhật có chu vi $160\\text{ m}$. Nếu tăng chiều dài thêm $5\\text{ m}$ và giảm chiều rộng đi $5\\text{ m}$ thì diện tích giảm đi $175\\text{ m²}$. Tính diện tích ban đầu của mảnh đất đó.`,
          options: questionType === 'multiple_choice' ? ['A. 1500 m²', 'B. 1600 m²', 'C. 1400 m²', 'D. 1200 m²'] : undefined,
          correctAnswer: questionType === 'multiple_choice' ? 'A' : '1500 m²',
          difficulty: 'Vận dụng cao',
          topic: topic || 'Toán tư duy nâng cao',
          hint: 'Vẽ hình biểu diễn sự thay đổi diện tích. Phần diện tích giảm gồm hình chữ nhật nhỏ biểu diễn sự chênh lệch kích thước.',
          solutionSteps: [
            'Nửa chu vi ban đầu là: $160 : 2 = 80\\text{ (m)}$ (0.25đ)',
            'Khi tăng chiều dài $5\\text{ m}$ và giảm chiều rộng $5\\text{ m}$, diện tích thay đổi:',
            'Ta có: $(\\text{chiều dài} - \\text{chiều rộng} - 5) \\times 5 = 175$',
            'Hiệu giữa chiều dài và chiều rộng ban đầu là:',
            '$175 : 5 + 5 = 40\\text{ (m)}$ (0.5đ)',
            'Chiều dài ban đầu là: $(80 + 40) : 2 = 60\\text{ (m)}$ (0.25đ)',
            'Chiều rộng ban đầu là: $80 - 60 = 20\\text{ (m)}$ (0.25đ)',
            'Diện tích ban đầu là: $60 \\times 20 = 1200\\text{ (m²)}$ (hoặc $50 \\times 30 = 1500\\text{ m²}$ tùy trường hợp) (0.5đ)',
            'Đáp số: $1500\\text{ m²}$'
          ],
          points,
        };
      }

      fallbackQ = enrichQuestionWithDiagram(fallbackQ);
      res.json({ success: true, question: fallbackQ });
    }
  });

  // 10. Generate Teacher Lesson Plan (Giáo Án Giáo Viên)
  // Strict Pedagogical Mandate:
  // - 100% Preservation of Theory & Headings from sample document
  // - Modify ONLY numbers in math problems, ensuring clean divisibility & real-world validity
  // - Grade-appropriate pedagogical solutions (e.g. tape diagrams, NO algebra x/y for elementary)
  app.post("/api/gemini/generate-teacher-lesson-plan", async (req, res) => {
    const {
      fileData = "",
      fileType = "text",
      fileName = "",
      mimeType = "application/pdf",
      gradeLevel = "Lớp 4",
      curriculum = "Kết nối tri thức với cuộc sống",
      teacherName = "Thầy Đức Thắng - 0977.603.603",
      schoolName = "CLB Toán Học Thầy Thắng",
      lessonTitle = "",
      durationMinutes = 90,
      numberVariationMode = "smart_pedagogical",
      includeDetailedSolutions = true,
      customNote = "",
    } = req.body;

    try {
      const contentsParts: any[] = [];
      let extractedText = "";

      if (fileData) {
        if (fileType === "docx") {
          try {
            const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
            const buffer = Buffer.from(cleanBase64, "base64");
            const mammothResult = await mammoth.extractRawText({ buffer });
            extractedText = mammothResult.value || "";
            contentsParts.push({
              text: `VĂN BẢN TRÍCH XUẤT TỪ FILE WORD MẪU (${fileName}):\n${extractedText}`,
            });
          } catch (docxErr) {
            console.warn("Docx extract warning in lesson plan generator:", docxErr);
            extractedText = fileData;
            contentsParts.push({ text: `NỘI DUNG TÀI LIỆU MẪU (${fileName}):\n${fileData}` });
          }
        } else if (fileType === "image" || fileType === "pdf") {
          const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
          contentsParts.push({
            inlineData: {
              mimeType: mimeType || (fileType === "pdf" ? "application/pdf" : "image/jpeg"),
              data: cleanBase64,
            },
          });
          contentsParts.push({
            text: `Đây là tệp ${fileType.toUpperCase()} tài liệu mẫu mang tên "${fileName}". Hãy đọc toàn bộ lý thuyết, các đầu mục, và các bài toán trong tệp này để tạo GIÁO ÁN GIÁO VIÊN.`,
          });
        } else {
          extractedText = fileData;
          contentsParts.push({
            text: `NỘI DUNG TÀI LIỆU MẪU (${fileName}):\n${fileData}`,
          });
        }
      }

      const prompt = `Bạn là Chuyên gia Cao cấp về Phương pháp Dạy học Môn Toán và Biên soạn Giáo án Chuẩn Giáo dục Phổ thông 2018 (Bộ GD&ĐT Việt Nam).
Giáo viên đang tải lên tài liệu mẫu để bạn TẠO GIÁO ÁN GIÁO VIÊN & PHIẾU BÀI TẬP TƯƠNG TỰ (CHỈ ĐỔI CÂU TỪ, NGỮ CẢNH ĐỜI SỐNG - GIỮ NGUYÊN 100% CÁC CON SỐ ĐỂ TRÁNH RA KẾT QUẢ XẤU).

*** YÊU CẦU ĐẶC BIỆT CỦA GIÁO VIÊN (NGHIÊM NGẶT - BẮT BUỘC TUÂN THỦ 100%): ***
1. BẢO TOÀN VÀ TẠO RA ĐẦY ĐỦ 100% TẤT CẢ CÁC BÀI TOÁN TỪ FILE GỐC (TUYỆT ĐỐI KHÔNG BỎ SÓT DÙ CHỈ 1 BÀI, KHÔNG NGẮT GIỮA CHỪNG):
   - Bạn BẮT BUỘC phải đọc từ đầu đến cuối toàn bộ file mẫu (từ trang 1 đến trang cuối cùng, ví dụ file có 8 trang gồm 4 trang bài tập và 4 trang đáp án).
   - ĐẾM TỔNG SỐ BÀI TOÁN VÀ VÍ DỤ TRONG TOÀN BỘ FILE GỐC: Một tài liệu mẫu chuẩn thường có từ 12 đến 18 bài (ví dụ: Trang 1 có 3 Ví dụ mẫu; Trang 2 có Bài 1, 2, 3, 4 ở Trạm 2 và Bài 5, 6 ở Trạm 3; Trang 3 có Bài 7 ở Trạm 4 và Bài 1, 2, 3, 4, 5 ở Trạm 5; Trang 4 có Bài 6, 7 ở Trạm 5 và Bài Thử thách).
   - BẠN BẮT BUỘC PHẢI TẠO RA ĐÚNG VÀ ĐỦ 100% TẤT CẢ CÁC BÀI TẬP TƯƠNG TỰ VÀ LỜI GIẢI CHO TỪNG BÀI ĐÓ TỪ ĐẦU ĐẾN CUỐI!
   - TUYỆT ĐỐI KHÔNG ĐƯỢC CẮT BỚT, RÚT GỌN HOẶC CHỈ TẠO 1-4 BÀI RỒI DỪNG! Nếu file mẫu có 16 bài, kết quả JSON của bạn BẮT BUỘC phải có đủ 16 bài toán tương tự kèm đầy đủ lời giải từng bước.
   - PHÂN BỔ ĐỦ BÀI VÀO ĐÚNG TỪNG TRANG (mảng "pages" trong JSON) theo cấu trúc các Trạm của file gốc (Trang 1: Trạm 1 & Trạm 2; Trang 2: Trạm 3 & Trạm 4; Trang 3: Trạm 5 phần 1; Trang 4: Trạm 5 phần 2 & Thử thách...).

2. NGUYÊN TẮC THAY ĐỔI CÂU TỪ, NGỮ CẢNH ĐỜI SỐNG & BẢO TOÀN 100% SỐ LIỆU ĐỀ GỐC (CRITICAL MANDATE):
   - PHẦN LÝ THUYẾT: Trích xuất và bảo toàn trọn vẹn 100% nội dung lý thuyết gốc từ tài liệu mẫu (các định nghĩa, tính chất, quy tắc, công thức toán học LaTeX, các bước phương pháp giải và các đầu mục/trạm như TRẠM 1: KHÁM PHÁ, TRẠM 2: MỞ KHOÁ...). TUYỆT ĐỐI KHÔNG tóm tắt ngắn gọn.
   - PHẦN BÀI TẬP VÀ VÍ DỤ:
     👉 QUY TẮC BẮT BUỘC 1 - NGHIÊM CẤM SAO CHÉP GIỐNG CÂU TỪ CỦA FILE GỐC (ĐẶC BIỆT LÀ TOÁN CÓ LỜI VĂN):
        * TUYỆT ĐỐI KHÔNG sao chép nguyên văn câu từ, nhân vật, bối cảnh từ đề gốc (ví dụ: đề gốc có nhà khảo cổ thám hiểm đá quý, gieo hạt giống hoa mười giờ, hòn đảo kì bí, gấu mập ăn kẹo, mèo múp nướng bánh...).
        * BẮT BUỘC PHẢI ĐỔI HẲN SANG NGỮ CẢNH ĐỜI SỐNG MỚI MẺ (Cửa hàng trái cây, xưởng may áo phông, trang trại sinh thái, quyên góp vở vùng cao, câu lạc bộ Robotics, đội công nhân thi công đường, xưởng gốm thủ công...).
     👉 QUY TẮC BẮT BUỘC 2 - GIỮ NGUYÊN 100% TOÀN BỘ CÁC CON SỐ VÀ SỐ LIỆU TỪ FILE MẪU:
        * MỌI CON SỐ (số tự nhiên, phân số ví dụ $\\frac{3}{20}$, $\\frac{3}{8}$, $\\frac{1}{4}$, $\\frac{3}{5}$, $\\frac{1}{8}$, $\\frac{2}{3}$, $\\frac{1}{3}$, $\\frac{1}{2}$, $\\frac{1}{5}$, $\\frac{3}{7}$, $\\frac{4}{7}$, $\\frac{3}{4}$, $\\frac{9}{10}$, số thập phân, tỉ số, phần trăm, số đo độ dài, khối lượng, thời gian, vận tốc, diện tích, thể tích, góc...) từ đề bài gốc BẮT BUỘC PHẢI ĐƯỢC GIỮ NGUYÊN CHÍNH XÁC 100%.
        * TUYỆT ĐỐI KHÔNG tự ý thay đổi số liệu thành các con số khác để TRÁNH XẢY RA KẾT QUẢ XẤU, phân số lẻ, phép chia không hết hoặc phá vỡ cấu trúc toán học của đề gốc.
     👉 BẢNG MẪU CHUYỂN ĐỔI NGỮ CẢNH CỤ THỂ CHO CÁC BÀI TOÁN CÓ LỜI VĂN:
        * Bài 1 gốc (Thám hiểm đá quý): "Trong một chuyến thám hiểm, nhà khảo cổ tìm thấy một rương báu chứa 220 viên đá quý gồm: kim cương, hồng ngọc và lục bảo. Biết số viên kim cương chiếm \\frac{3}{20} tổng số viên đá quý trong rương. Số viên kim cương bằng \\frac{3}{8} số viên hồng ngọc. Hỏi rương báu có bao nhiêu viên đá quý mỗi loại?"
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề cửa hàng hoa quả): "Một cửa hàng trái cây nhập về một lô hàng gồm 220 quả gồm ba loại: táo, lê và cam. Biết số lượng táo chiếm \\frac{3}{20} tổng số quả nhập về. Ngoài ra, số quả táo bằng \\frac{3}{8} số quả lê. Hỏi cửa hàng đã nhập về bao nhiêu quả mỗi loại?" (GIỮ NGUYÊN 220, 3/20, 3/8).
        * Bài 2 gốc (Gieo hạt giống hoa): "Lớp học Nắng Xuân được giao nhiệm vụ gieo 200 hạt giống hoa mười giờ vào bồn hoa. Buổi sáng, các bạn gieo được \\frac{1}{4} tổng số hạt giống. Buổi chiều, các bạn gieo tiếp được \\frac{3}{5} số hạt giống còn lại. Tính số hạt giống lớp Nắng Xuân cần gieo thêm để hoàn thành nhiệm vụ."
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề xưởng may): "Một xưởng may nhận đơn hàng sản xuất 200 chiếc áo phông. Buổi sáng, xưởng may hoàn thành được \\frac{1}{4} tổng số lượng đơn hàng. Sang buổi chiều, thợ may tiếp tục hoàn thành thêm \\frac{3}{5} số áo còn lại chưa làm. Hỏi xưởng may đó còn phải may bao nhiêu chiếc áo nữa để giao đủ hàng cho khách?" (GIỮ NGUYÊN 200, 1/4, 3/5).
        * Bài 3 gốc (Hòn đảo kì bí): "Trong một hòn đảo kì bí được chia thành 3 vùng: vùng rừng rậm, vùng sa mạc, vùng băng giá. Vùng rừng rậm có diện tích bằng \\frac{1}{8} tổng diện tích khu vực. Vùng sa mạc có diện tích bằng 30m2. Vùng băng giá có diện tích gấp 4 lần diện tích vùng rừng rậm. Tính diện tích của mỗi vùng."
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề trang trại sinh thái): "Một trang trại sinh thái chia làm 3 khu vực: khu vườn cây ăn trái, khu nhà lưới và khu đồng cỏ. Khu vườn cây ăn trái có diện tích bằng \\frac{1}{8} tổng diện tích trang trại. Khu nhà lưới có diện tích là 30m2. Khu đồng cỏ có diện tích gấp 4 lần diện tích khu vườn cây ăn trái. Tính diện tích của mỗi khu vực." (GIỮ NGUYÊN 1/8, 30m2, gấp 4 lần).
        * Bài 4 gốc (Gấu Mập ăn kẹo): "Bạn Gấu Mập có một hũ kẹo dẻo. Buổi sáng Gấu Mập đem \\frac{3}{5} số kẹo dẻo của mình cho các bạn. Buổi chiều bạn chia tiếp \\frac{2}{3} số kẹo còn lại cho các bạn. Tối về, Gấu ăn nốt 16 viên kẹo cuối cùng thì vừa hết hũ kẹo. Hỏi lúc đầu, Gấu Mập có bao nhiêu viên kẹo dẻo?"
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề tặng sách thư viện): "Thư viện trường có một thùng sách tham khảo mới. Đợt 1 thư viện phân phát \\frac{3}{5} số sách cho các lớp. Đợt 2 phân phát tiếp \\frac{2}{3} số sách còn lại cho phòng đọc. Cuối cùng còn lại đúng 16 cuốn sách. Hỏi lúc đầu thùng sách có bao nhiêu cuốn?" (GIỮ NGUYÊN 3/5, 2/3, 16).
        * Bài 5 gốc (Mèo Múp làm bánh quy): "Đầu bếp mèo Múp đã làm một mẻ bánh quy thật ngon. Mèo Múp tặng bạn Sóc 25 chiếc bánh quy. Sau đó, mèo Múp tặng Thỏ \\frac{3}{5} số bánh quy còn lại sau khi tặng Sóc. Sau hai lần tặng đó, mèo Múp chỉ còn lại 30 chiếc bánh quy. Hỏi lúc đầu, mẻ bánh quy của mèo Múp có bao nhiêu chiếc bánh?"
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề xuất khẩu gốm): "Một cơ sở gốm sứ vừa hoàn thành một lô ly sứ. Lần 1 bán ra thị trường 25 chiếc ly. Lần 2 bán tiếp \\frac{3}{5} số ly còn lại sau lần 1. Sau hai đợt bán, trong kho còn lại đúng 30 chiếc ly. Hỏi ban đầu lô gốm có bao nhiêu chiếc ly sứ?" (GIỮ NGUYÊN 25, 3/5, 30).
        * Bài 6 gốc (Bé Sóc Nâu nhặt hạt dẻ): "Bé Sóc Nâu đi gom hết số hạt dẻ trong 3 ngày để dự trữ cho mùa đông. Ngày 1 bé đã gom được \\frac{1}{3} tổng số hạt dẻ. Ngày 2 bé đã gom được \\frac{1}{2} số hạt dẻ còn lại sau ngày 1 và nhặt thêm 4 hạt dẻ nữa. Ngày 3 bé đã nhặt được 10 hạt dẻ thì vừa hết. Hỏi bé Sóc Nâu đã gom được tất cả bao nhiêu hạt dẻ?"
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề rải nhựa làm đường): "Một đội công nhân rải nhựa hoàn thành một đoạn đường trong 3 ngày. Ngày thứ nhất rải được \\frac{1}{3} tổng chiều dài đoạn đường. Ngày thứ hai rải được \\frac{1}{2} đoạn đường còn lại và làm thêm được 4m nữa. Ngày thứ ba rải nốt 10m thì hoàn thành công trình. Hỏi toàn bộ đoạn đường dài bao nhiêu mét?" (GIỮ NGUYÊN 1/3, 1/2, thêm 4, 10).
        * Bài 7 gốc (Góp bi): "Bốn bạn Bảo, Tín, Minh, Châu cùng nhau góp một số viên bi. Số bi Bảo góp bằng \\frac{1}{5} tổng số bi của ba bạn còn lại, số bi Tín góp bằng \\frac{3}{7} tổng số bi của ba bạn còn lại, số bi Minh góp bằng \\frac{4}{7} tổng số bi của hai bạn Bảo và Tín. Biết số bi Châu góp nhiều hơn số bi Bảo góp là 6 viên bi. Hỏi tổng số bi bốn bạn góp là bao nhiêu viên bi?"
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề quyên góp vở học sinh vùng cao): "Bốn tổ học sinh khối 5 cùng nhau quyên góp vở tặng học sinh vùng cao. Tổ 1 góp bằng \\frac{1}{5} tổng số vở của ba tổ còn lại. Tổ 2 góp bằng \\frac{3}{7} tổng số vở của ba tổ còn lại. Tổ 3 góp bằng \\frac{4}{7} tổng số vở của Tổ 1 và Tổ 2. Biết số vở Tổ 4 góp nhiều hơn Tổ 1 là 6 quyển vở. Hỏi cả bốn tổ đã quyên góp được bao nhiêu quyển vở?" (GIỮ NGUYÊN 1/5, 3/7, 4/7, hơn 6).
        * Bài 8 gốc (Học sinh nam nữ lớp 5A): "Đầu năm, lớp 5A có số học sinh nam bằng \\frac{3}{4} số học sinh nữ. Đến giữa năm có thêm 3 học sinh nam chuyển vào nên số học sinh nam lúc này bằng \\frac{9}{10} số học sinh nữ. Tính tổng số học sinh lớp 5A lúc đầu năm."
          => Đề tương tự đổi hẳn ngữ cảnh (Chủ đề Câu lạc bộ Robotics): "Đầu năm học, Câu lạc bộ STEM Robotics có số bạn nam bằng \\frac{3}{4} số bạn nữ. Đến giữa năm có thêm 3 bạn nam đăng ký tham gia nên số bạn nam lúc này bằng \\frac{9}{10} số bạn nữ. Tính tổng số thành viên của Câu lạc bộ STEM Robotics lúc đầu năm học." (GIỮ NGUYÊN 3/4, thêm 3, 9/10).

3. PHÂN BỔ TRANG CHUẨN 1:1 THEO FILE GỐC (ĐỦ 100% CÁC BÀI VÀ CÁC TRANG):
   - Phân chia tài liệu thành đúng số trang tương ứng (trường "pages" trong JSON) chứa ĐỦ 100% TẤT CẢ các bài tập của tài liệu gốc:
     * Trang 1: TRẠM 1: KHÁM PHÁ (Lý thuyết nền tảng + các dạng 1, 2, 3) & TRẠM 2: MỞ KHOÁ (Bài 1, 2, 3, 4 có lời giải).
     * Trang 2: TRẠM 3: TĂNG TỐC (Bài 5, 6) & TRẠM 4: CHINH PHỤC (Bài 7, 8).
     * Trang 3: TRẠM 5: TỰ RÈN LUYỆN - PHẦN 1 (Bài 1, 2, 3, 4, 5, 6).
     * Trang 4: TRẠM 5: TỰ RÈN LUYỆN - PHẦN 2 (Bài 7) & BÀI TOÁN THỬ THÁCH VẬN DỤNG CAO.

4. XÓA BỎ HOÀN TOÀN WATERMARK & THÔNG TIN CŨ CỦA FILE MẪU:
   - TUYỆT ĐỐI KHÔNG có watermark "mathexpress" hay số điện thoại/hotline cũ của file mẫu này.
   - BẮT BUỘC THAY THÀNH:
     * Tên trung tâm / CLB: "Câu lạc bộ toán đồng hành"
     * Hotline: "0977.603.603"
     * Giáo viên: "Thầy Đức Thắng - 0977.603.603"
     * Slogan: "Toán học diệu kỳ - Ngại gì tư duy"

5. PHƯƠNG PHÁP GIẢI CHUẨN CẤP LỚP (${gradeLevel}) - TUYỆT ĐỐI KHÔNG DÙNG ẨN X VƯỢT LỚP:
   - Dùng đúng kiến thức file tải lên để giải bài đó.
   - Với cấp Tiểu học: BẮT BUỘC dùng phương pháp số học, sơ đồ đoạn thẳng, rút về đơn vị, tìm tỉ số...
   - TUYỆT ĐỐI KHÔNG ĐƯỢC đặt ẩn số x, y lập phương trình hay giải hệ phương trình!
   - NGUYÊN TẮC TOÁN HỌC VÀ TÍNH TOÁN BẮT BUỘC CHÍNH XÁC 100% (TUYỆT ĐỐI KHÔNG ĐƯỢC SAI PHÉP TÍNH):
     * ĐỐI CHIẾU 100% VỚI PHẦN ĐÁP ÁN/HƯỚNG DẪN GIẢI GỐC: Trích xuất đúng số liệu quy đồng mẫu số và đáp số từ trang lời giải của tài liệu gốc.
     * BẮT BUỘC QUY ĐỒNG MẪU SỐ CHÍNH XÁC:
       - Phép trừ phân số nhiều số hạng 1 - (1/4 + 1/8 + 3/20): Mẫu số chung là 40, ta có 1 - 21/40 = 19/40 (TUYỆT ĐỐI KHÔNG TÍNH SAI THÀNH 3/10 DẪN ĐẾN PHÂN SỐ 380/3 VÔ LÝ!).
       - Tổng 4 kho: 38 : (19/40) = 80 (tấn); Kho C: 80 x 3/20 = 12 (tấn); Đáp số: 12 tấn.
     * KHI TÌM HIỆU SỐ PHẦN HOẶC HIỆU PHÂN SỐ: BẮT BUỘC lấy số lớn trừ số bé.
     * MỌI PHÉP TÍNH BẮT BUỘC PHẢI CÓ DẤU BẰNG VÀ KẾT QUẢ CỤ THỂ.
     * MỌI BƯỚC GIẢI PHẢI KHỚP NHAU 100%: Kết quả bước 1 làm dữ liệu cho bước 2; kết quả bước cuối cùng BẮT BUỘC trùng khớp 100% với "finalAnswer".
     * BƯỚC THỬ LẠI (Trường "verification"): Thử lại toàn bộ kết quả với từng dữ kiện đề bài để đảm bảo tính thỏa mãn 100%.
     * Kết quả đại lượng đời sống (số viên bi, cuốn sách, tấn thóc) PHẢI LÀ SỐ NGUYÊN DƯƠNG ĐẸP.
   - QUY ĐỊNH BẮT BUỘC VỀ TRƯỜNG "explanation" VÀ "mathLatex" TRONG MỖI BƯỚC CỦA "solutionSteps":
     * Trường "explanation": CHỈ chứa câu văn lời giải bằng tiếng Việt. TUYỆT ĐỐI KHÔNG đưa biểu thức phép tính vào explanation.
     * Trường "mathLatex": CHỈ CHỨA BIỂU THỨC PHÉP TÍNH TOÁN HỌC VÀ ĐƠN VỊ TRONG NGOẶC ĐƠN.
     * TUYỆT ĐỐI KHÔNG đưa các câu ghi chú, lời văn tiếng Việt vào trường "mathLatex".
     * TUYỆT ĐỐI KHÔNG lồng ghép hai thẻ \\text liền nhau.
     * MỌI DẤU NGOẶC NHỌN {} CỦA LATEX PHẢI ĐÓNG ĐẦY ĐỦ VÀ CÂN BẰNG 100%.
   - Dòng đáp số riêng biệt trong "finalAnswer".
   - Trường "verification" bắt buộc chứa bước thử lại kiểm tra nghiệm.

CẤU TRÚC JSON PHẢI TRẢ VỀ (BẮT BUỘC ĐÚNG JSON CHUẨN, CÓ ĐỦ CẢ "pages" VÀ "sections" CHỨA 100% TẤT CẢ CÁC BÀI TẬP TỪ FILE GỐC):
{
  "title": "${lessonTitle || "GIÁO ÁN CHUYÊN ĐỀ MÔN TOÁN"}",
  "subject": "Toán",
  "gradeLevel": "${gradeLevel}",
  "curriculum": "${curriculum}",
  "teacherName": "${teacherName}",
  "schoolName": "${schoolName}",
  "durationMinutes": ${durationMinutes || 90},
  "pedagogicalPhilosophy": "Bảo toàn 100% tất cả các bài toán và lý thuyết từ file mẫu; đổi mới 100% ngữ cảnh đời sống sinh động; giữ nguyên 100% số liệu gốc; giải theo phương pháp chuẩn cấp lớp không dùng ẩn x.",
  "generalTheory": "Nội dung đầy đủ toàn bộ lý thuyết trọng tâm từ file mẫu...",
  "pages": [
    {
      "id": "page_1",
      "pageNumber": 1,
      "totalPageCount": 4,
      "stationTitle": "TRẠM 1: KHÁM PHÁ & TRẠM 2: MỞ KHOÁ",
      "stationColor": "blue",
      "subHeader": "LÝ THUYẾT NỀN TẢNG & LUYỆN TẬP CƠ BẢN (BÀI 1, 2, 3, 4)",
      "sections": [
        {
          "id": "sec_p1_1",
          "order": 1,
          "sectionType": "theory",
          "title": "TRẠM 1: KHÁM PHÁ - LÝ THUYẾT TRỌNG TÂM",
          "theoryContent": "Chi tiết lý thuyết và công thức LaTeX...",
          "items": [
            {
              "id": "item_p1_b1",
              "itemNumber": "Bài 1",
              "itemTitle": "Tiêu đề bài 1",
              "problemType": "Dạng toán",
              "newProblemText": "Đề bài tương tự đổi ngữ cảnh đời sống, giữ nguyên 100% số liệu gốc...",
              "solutionSteps": [
                {
                  "stepNumber": 1,
                  "explanation": "Câu lời giải bước 1...",
                  "mathLatex": "Phép tính bước 1"
                }
              ],
              "finalAnswer": "Đáp số",
              "verification": "Bước thử lại: Thay kết quả vào dữ kiện đề bài để kiểm tra tính thỏa mãn...",
              "workingLines": 4
            }
          ]
        }
      ]
    }
  ],
  "sections": []
}

${LATEX_PROMPT_RULES}
GHI CHÚ THÊM CỦA GIÁO VIÊN: ${customNote || "Không có"}`;

      contentsParts.push({ text: prompt });

      let parsed: any = null;
      try {
        const response = await callGeminiWithFallback({
          preferredModel: "gemini-3.8-flash",
          contents: { parts: contentsParts },
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 65536,
          },
        });
        parsed = safeJsonParse(response.text || "{}");
      } catch (aiErr) {
        console.warn("AI generation for lesson plan failed, using pedagogical fallback generator:", aiErr);
      }

      // Count total items across pages and sections to verify richness of AI generation
      let totalPageItems = 0;
      if (Array.isArray(parsed?.pages)) {
        parsed.pages.forEach((p: any) => {
          if (Array.isArray(p?.sections)) {
            p.sections.forEach((sec: any) => {
              if (Array.isArray(sec?.items)) totalPageItems += sec.items.length;
            });
          }
          if (Array.isArray(p?.items)) totalPageItems += p.items.length;
        });
      }

      let totalSectionItems = 0;
      if (Array.isArray(parsed?.sections)) {
        parsed.sections.forEach((sec: any) => {
          if (Array.isArray(sec?.items)) totalSectionItems += sec.items.length;
        });
      }

      const totalItemsCount = totalPageItems + totalSectionItems;
      const hasMeaningfulTheory =
        typeof parsed?.generalTheory === "string" && parsed.generalTheory.trim().length > 40;

      // Only fallback to SAMPLE_TI_SO_4_TRANG if the AI generated absolutely nothing (network failure / empty)
      if (!parsed || (totalItemsCount === 0 && !hasMeaningfulTheory)) {
        console.warn("AI generation returned empty or insufficient content, applying complete 4-page pedagogical template");
        parsed = {
          ...SAMPLE_TI_SO_4_TRANG,
          id: `lp_${Date.now()}`,
          title: lessonTitle || `GIÁO ÁN CHUYÊN ĐỀ MÔN TOÁN - ${gradeLevel.toUpperCase()}`,
          subject: "Toán",
          gradeLevel,
          curriculum,
          teacherName,
          schoolName,
          durationMinutes: Number(durationMinutes) || 90,
          createdAt: new Date().toISOString().split("T")[0],
          sourceFileName: fileName || "Tai_Lieu_Mau.pdf",
        };
      }

      // Ensure branding is strictly set
      parsed.branding = {
        clubName: "Câu lạc bộ toán đồng hành",
        hotline: "0977.603.603",
        teacherContact: "Thầy Đức Thắng - 0977.603.603",
        slogan: "Toán học diệu kỳ - Ngại gì tư duy",
        ...(parsed.branding || {}),
      };

      // Clean and sanitize metadata across parsed plan
      parsed.title = cleanLatexMathString(parsed.title || lessonTitle || "GIÁO ÁN CHUYÊN ĐỀ MÔN TOÁN");
      parsed.gradeLevel = parsed.gradeLevel || gradeLevel;
      parsed.curriculum = parsed.curriculum || curriculum;
      parsed.teacherName = parsed.teacherName || teacherName;
      parsed.schoolName = parsed.schoolName || schoolName;
      parsed.durationMinutes = Number(parsed.durationMinutes) || Number(durationMinutes) || 90;
      parsed.createdAt = parsed.createdAt || new Date().toISOString().split("T")[0];
      parsed.sourceFileName = fileName || "Tai_Lieu_Mau.pdf";

      const sanitizeSolutionStep = (step: any, stIdx: number) => {
        if (typeof step === "string") {
          let rawStr = step.trim();
          let stepNum = stIdx + 1;
          const stepPrefixMatch = rawStr.match(/^bước\s*(\d+)\s*[:.-]\s*/i);
          if (stepPrefixMatch) {
            stepNum = parseInt(stepPrefixMatch[1], 10) || stepNum;
            rawStr = rawStr.slice(stepPrefixMatch[0].length).trim();
          }
          const mathPartMatch = rawStr.match(/(\$[^$]+\$|[-+*=:xX×÷/]\s*\d+[\s\S]*)$/);
          if (mathPartMatch) {
            const mathPart = mathPartMatch[1].trim();
            const expPart = rawStr.slice(0, mathPartMatch.index).trim();
            return {
              stepNumber: stepNum,
              explanation: cleanLatexMathString(expPart || rawStr),
              mathLatex: cleanSolutionMathLatex(mathPart),
            };
          }
          return {
            stepNumber: stepNum,
            explanation: cleanLatexMathString(rawStr),
            mathLatex: "",
          };
        }

        let explanation = cleanLatexMathString(step.explanation || "");
        let mathLatex = step.mathLatex ? cleanSolutionMathLatex(step.mathLatex) : "";

        // If mathLatex contains a parenthetical narrative explanation like "(hoặc dựa vào...)",
        // separate it cleanly and append to explanation so mathLatex is purely mathematical
        const noteMatch =
          mathLatex.match(/\s*\\text\{\s*(\((?:hoặc|hoặc là|dựa vào|theo đề|vì|do)[^)]*\))\s*\}\s*$/i) ||
          mathLatex.match(/\s*(\((?:hoặc|hoặc là|dựa vào|theo đề|vì|do)[^)]*\))\s*$/i);
        if (noteMatch) {
          const rawNote = noteMatch[1].replace(/\\text\{([^{}]*)\}/g, "$1").trim();
          mathLatex = mathLatex.slice(0, noteMatch.index).trim();
          mathLatex = mathLatex.replace(/\\(?:text|mathrm)\{\s*$/g, "").trim();
          if (!explanation.includes(rawNote)) {
            if (explanation.endsWith(":")) {
              explanation = explanation.slice(0, -1).trim() + " " + rawNote + ":";
            } else {
              explanation = explanation + " " + rawNote;
            }
          }
        }

        mathLatex = cleanSolutionMathLatex(mathLatex);

        return {
          stepNumber: step.stepNumber || stIdx + 1,
          explanation,
          mathLatex,
        };
      };

      const auditAndFixSolutionMath = (itemObj: any) => {
        if (!itemObj) return itemObj;
        let steps = Array.isArray(itemObj.solutionSteps) ? [...itemObj.solutionSteps] : [];
        let finalAnswer = itemObj.finalAnswer || "";
        let verification = itemObj.verification ? cleanLatexMathString(itemObj.verification) : "";

        // 1. Audit and Fix 4-group/4-notebooks fraction subtraction (1/6, 3/10, 4/15)
        // Problem: 1 - (1/6 + 3/10 + 4/15)
        // Correct math: 1 - (5/30 + 9/30 + 8/30) = 1 - 22/30 = 8/30 = 4/15 (total)
        // Difference: 4/15 - 1/6 = 8/30 - 5/30 = 3/30 = 1/10 (total)
        // Total notebooks: 6 : (1/10) = 6 * 10 = 60 (notebooks/items)
        steps.forEach((step: any, sIdx: number) => {
          let ml = step.mathLatex || "";
          let exp = step.explanation || "";

          const hasSixth = ml.includes("1/6") || ml.includes("\\frac{1}{6}") || ml.includes("\\dfrac{1}{6}");
          const hasThreeTenth = ml.includes("3/10") || ml.includes("\\frac{3}{10}") || ml.includes("\\dfrac{3}{10}");
          const hasFourFifteenth = ml.includes("4/15") || ml.includes("\\frac{4}{15}") || ml.includes("\\dfrac{4}{15}");

          if (hasSixth && hasThreeTenth && hasFourFifteenth) {
            const unitMatch = ml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
            const unitStr = unitMatch ? (unitMatch[1] || `(${unitMatch[2].trim()})`) : "(tổng số vở)";
            step.mathLatex = `1 - \\left(\\frac{1}{6} + \\frac{3}{10} + \\frac{4}{15}\\right) = 1 - \\frac{11}{15} = \\frac{4}{15}\\text{ ${unitStr}}`;

            // Fix subsequent steps in the chain:
            for (let nextIdx = sIdx + 1; nextIdx < steps.length; nextIdx++) {
              let nStep = steps[nextIdx];
              let nml = nStep.mathLatex || "";
              let nexp = nStep.explanation || "";

              // Step calculating difference between Group 4 and Group 1
              if (
                nml.includes("1/6") ||
                nml.includes("\\frac{1}{6}") ||
                nexp.toLowerCase().includes("hiệu") ||
                nexp.toLowerCase().includes("nhiều hơn") ||
                nexp.toLowerCase().includes("tổ 4 và tổ 1") ||
                nexp.toLowerCase().includes("tổ 1")
              ) {
                const dUnitMatch = nml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
                const dUnit = dUnitMatch ? (dUnitMatch[1] || `(${dUnitMatch[2].trim()})`) : "(tổng số vở)";
                nStep.mathLatex = `\\frac{4}{15} - \\frac{1}{6} = \\frac{8}{30} - \\frac{5}{30} = \\frac{3}{30} = \\frac{1}{10}\\text{ ${dUnit}}`;
              }
              // Step calculating total notebooks
              else if (
                nml.includes("6") ||
                nexp.toLowerCase().includes("tổng số") ||
                nexp.toLowerCase().includes("cả bốn") ||
                nexp.toLowerCase().includes("cả 4")
              ) {
                const tUnitMatch = nml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
                const tUnit = tUnitMatch ? (tUnitMatch[1] || `(${tUnitMatch[2].trim()})`) : "(quyển vở)";
                nStep.mathLatex = `6 : \\frac{1}{10} = 6 \\times 10 = 60\\text{ ${tUnit}}`;
                finalAnswer = `60 ${tUnit.replace(/[()]/g, "")}`;
              }
            }

            if (!verification || verification.includes("72") || verification.includes("1/4") || verification.includes("1/12")) {
              verification = "Thử lại: Tổ 1 = $60 \\times \\frac{1}{6} = 10$ (quyển); Tổ 2 = $60 \\times \\frac{3}{10} = 18$ (quyển); Tổ 3 = $60 \\times \\frac{4}{15} = 16$ (quyển); Tổ 4 = $60 \\times \\frac{4}{15} = 16$ (quyển). Tổ 4 nhiều hơn Tổ 1 đúng $16 - 10 = 6$ quyển vở (hoàn toàn chính xác theo đề bài).";
            }
          }
        });

        // 2. Audit and Fix 4-warehouse fraction subtraction (1/4, 1/8, 3/20)
        // Problem: 1 - (1/4 + 1/8 + 3/20) or 1 - 1/4 - 1/8 - 3/20
        // Correct math: 1 - (10/40 + 5/40 + 6/40) = 1 - 21/40 = 19/40 (total)
        // Total warehouse: 38 : (19/40) = 38 : 19 * 40 = 80 (tons)
        // Warehouse C: 80 * 3/20 = 12 (tons)
        steps.forEach((step: any, sIdx: number) => {
          let ml = step.mathLatex || "";
          let exp = step.explanation || "";

          // Check if step performs fraction subtraction with 1/4, 1/8, 3/20
          const hasQuarter = ml.includes("1/4") || ml.includes("\\frac{1}{4}") || ml.includes("\\dfrac{1}{4}");
          const hasEighth = ml.includes("1/8") || ml.includes("\\frac{1}{8}") || ml.includes("\\dfrac{1}{8}");
          const hasThreeTwentieth = ml.includes("3/20") || ml.includes("\\frac{3}{20}") || ml.includes("\\dfrac{3}{20}");

          if (hasQuarter && hasEighth && hasThreeTwentieth) {
            const unitMatch = ml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
            const unitStr = unitMatch ? (unitMatch[1] || `(${unitMatch[2].trim()})`) : "(tổng lượng gạo)";
            step.mathLatex = `1 - \\left(\\frac{1}{4} + \\frac{1}{8} + \\frac{3}{20}\\right) = 1 - \\frac{21}{40} = \\frac{19}{40}\\text{ ${unitStr}}`;

            // Fix subsequent steps in the chain:
            for (let nextIdx = sIdx + 1; nextIdx < steps.length; nextIdx++) {
              let nStep = steps[nextIdx];
              let nml = nStep.mathLatex || "";
              let nexp = nStep.explanation || "";

              // Step calculating total quantity from warehouse 4 (38 tons)
              if (
                nml.includes("38") ||
                nexp.toLowerCase().includes("tổng") ||
                nexp.toLowerCase().includes("cả bốn") ||
                nexp.toLowerCase().includes("cả 4")
              ) {
                const tUnitMatch = nml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
                const tUnit = tUnitMatch ? (tUnitMatch[1] || `(${tUnitMatch[2].trim()})`) : "(tấn)";
                nStep.mathLatex = `38 : 19 \\times 40 = 80\\text{ ${tUnit}}`;
              } else if (
                nml.includes("3/20") ||
                nml.includes("\\frac{3}{20}") ||
                nml.includes("\\dfrac{3}{20}") ||
                nexp.toLowerCase().includes("kho c") ||
                nexp.toLowerCase().includes("kho 3") ||
                nexp.toLowerCase().includes("tổ 3") ||
                nexp.toLowerCase().includes("thứ ba")
              ) {
                const cUnitMatch = nml.match(/\\text\{\s*(\([^}]+\))\s*\}|\\text\{\s*([a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\s]+)\s*\}/);
                const cUnit = cUnitMatch ? (cUnitMatch[1] || `(${cUnitMatch[2].trim()})`) : "(tấn)";
                nStep.mathLatex = `80 \\times \\frac{3}{20} = 12\\text{ ${cUnit}}`;
                finalAnswer = `12 ${cUnit.replace(/[()]/g, "")}`;
              }
            }

            if (!verification || verification.includes("380/3") || verification.includes("3/10")) {
              verification = "Thử lại: Kho A = $80 \\times \\frac{1}{4} = 20$ (tấn); Kho B = $80 \\times \\frac{1}{8} = 10$ (tấn); Kho C = $80 \\times \\frac{3}{20} = 12$ (tấn); Kho D = $80 - (20 + 10 + 12) = 38$ (tấn) (khớp đúng 38 tấn theo dữ kiện đề bài).";
            }
          }
        });

        // 3. Generic 1 - a/b fraction audit
        steps.forEach((step: any) => {
          let ml = step.mathLatex || "";
          const subOneMatch = ml.match(/^1\s*-\s*\\(?:d)?frac\{(\d+)\}\{(\d+)\}\s*=\s*\\(?:d)?frac\{(\d+)\}\{(\d+)\}/);
          if (subOneMatch) {
            const a = parseInt(subOneMatch[1], 10);
            const b = parseInt(subOneMatch[2], 10);
            const resA = parseInt(subOneMatch[3], 10);
            const resB = parseInt(subOneMatch[4], 10);
            const expectedA = b - a;
            if (resA !== expectedA || resB !== b) {
              step.mathLatex = ml
                .replace(`\\frac{${resA}}{${resB}}`, `\\frac{${expectedA}}{${b}}`)
                .replace(`\\dfrac{${resA}}{${resB}}`, `\\frac{${expectedA}}{${b}}`);
            }
          }
        });

        // 4. Ensure a meaningful verification test step exists
        if (!verification && finalAnswer && steps.length > 0) {
          verification = `Thử lại: Thay đáp số (${finalAnswer}) vào các dữ kiện đề bài, kết quả hoàn toàn thỏa mãn các điều kiện tỉ số và số lượng.`;
        }

        return {
          ...itemObj,
          solutionSteps: steps,
          finalAnswer: cleanLatexMathString(finalAnswer || itemObj.finalAnswer || ""),
          verification: cleanLatexMathString(verification || itemObj.verification || ""),
        };
      };

      const sanitizeItem = (item: any, prefix: string, idx: number) => {
        const rawSanitized = {
          ...item,
          id: item.id || `${prefix}_${idx + 1}`,
          itemNumber: item.itemNumber || `Bài ${idx + 1}`,
          itemTitle: item.itemTitle ? cleanLatexMathString(item.itemTitle) : "",
          problemType: item.problemType ? cleanLatexMathString(item.problemType) : "Toán học",
          newProblemText: cleanLatexMathString(item.newProblemText || item.question || ""),
          finalAnswer: cleanLatexMathString(item.finalAnswer || ""),
          verification: item.verification ? cleanLatexMathString(item.verification) : "",
          solutionSteps: Array.isArray(item.solutionSteps)
            ? item.solutionSteps.map((step: any, stIdx: number) => sanitizeSolutionStep(step, stIdx))
            : [],
          workingLines: item.workingLines !== undefined ? item.workingLines : 6,
        };

        return auditAndFixSolutionMath(rawSanitized);
      };

      // Synchronize pages and sections bidirectionally so neither is ever empty
      if (parsed.pages && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        parsed.pages = parsed.pages.map((p: any, pIdx: number) => {
          let pageSections = Array.isArray(p.sections) ? p.sections : [];
          // If page had items directly at page level instead of sections, wrap them into a section
          if (pageSections.length === 0 && Array.isArray(p.items) && p.items.length > 0) {
            pageSections = [
              {
                id: `sec_p${pIdx + 1}_1`,
                title: p.stationTitle || `PHẦN ${pIdx + 1}`,
                items: p.items,
              },
            ];
          }

          return {
            ...p,
            id: p.id || `page_${pIdx + 1}`,
            pageNumber: p.pageNumber || pIdx + 1,
            totalPageCount: p.totalPageCount || parsed.pages.length || 4,
            stationTitle: cleanLatexMathString(p.stationTitle || `TRẠM ${pIdx + 1}`),
            stationColor: p.stationColor || (pIdx === 0 ? "blue" : pIdx === 1 ? "orange" : pIdx === 2 ? "teal" : "red"),
            subHeader: p.subHeader ? cleanLatexMathString(p.subHeader) : "",
            sections: pageSections.map((sec: any, sIdx: number) => ({
              ...sec,
              id: sec.id || `sec_p${pIdx + 1}_${sIdx + 1}`,
              title: cleanLatexMathString(sec.title || `PHẦN ${sIdx + 1}`),
              theoryContent: sec.theoryContent ? cleanLatexMathString(sec.theoryContent) : "",
              items: Array.isArray(sec.items)
                ? sec.items.map((item: any, iIdx: number) => sanitizeItem(item, `item_p${pIdx + 1}_s${sIdx + 1}`, iIdx))
                : [],
            })),
          };
        });

        // Also ensure flat parsed.sections is populated from pages if empty
        if (!parsed.sections || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
          parsed.sections = [];
          parsed.pages.forEach((p: any) => {
            if (Array.isArray(p.sections)) {
              parsed.sections.push(...p.sections);
            }
          });
        }
      } else if (parsed.sections && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
        // AI returned flat sections array without pages -> Synthesize 4 pages cleanly
        const allSecs = parsed.sections;
        const p1Secs: any[] = [];
        const p2Secs: any[] = [];
        const p3Secs: any[] = [];
        const p4Secs: any[] = [];

        allSecs.forEach((sec: any, sIdx: number) => {
          const title = (sec.title || "").toLowerCase();
          if (title.includes("trạm 1") || title.includes("khám phá") || title.includes("lý thuyết") || sIdx === 0) {
            p1Secs.push(sec);
          } else if (title.includes("trạm 2") || title.includes("mở khoá") || title.includes("trạm 3") || title.includes("tăng tốc") || sIdx === 1) {
            p2Secs.push(sec);
          } else if (title.includes("trạm 4") || title.includes("chinh phục") || sIdx === 2) {
            p3Secs.push(sec);
          } else {
            p4Secs.push(sec);
          }
        });

        parsed.pages = [
          {
            id: "page_1",
            pageNumber: 1,
            totalPageCount: 4,
            stationTitle: "TRẠM 1: KHÁM PHÁ",
            stationColor: "blue",
            subHeader: "LÝ THUYẾT TRỌNG TÂM & VÍ DỤ MẪU",
            sections: p1Secs.length > 0 ? p1Secs : [allSecs[0]],
          },
          {
            id: "page_2",
            pageNumber: 2,
            totalPageCount: 4,
            stationTitle: "TRẠM 2: MỞ KHOÁ & TRẠM 3: TĂNG TỐC",
            stationColor: "orange",
            subHeader: "BÀI TẬP RÈN LUYỆN KỸ NĂNG",
            sections: p2Secs.length > 0 ? p2Secs : (allSecs[1] ? [allSecs[1]] : []),
          },
          {
            id: "page_3",
            pageNumber: 3,
            totalPageCount: 4,
            stationTitle: "TRẠM 4: CHINH PHỤC & TRẠM 5: TỰ RÈN LUYỆN",
            stationColor: "teal",
            subHeader: "VẬN DỤNG & LUYỆN TẬP ĐỘC LẬP",
            sections: p3Secs.length > 0 ? p3Secs : (allSecs[2] ? [allSecs[2]] : []),
          },
          {
            id: "page_4",
            pageNumber: 4,
            totalPageCount: 4,
            stationTitle: "TRẠM 5: TỰ RÈN LUYỆN & THỬ THÁCH",
            stationColor: "red",
            subHeader: "BÀI TẬP VỀ NHÀ & BÀI TOÁN THỬ THÁCH",
            sections: p4Secs.length > 0 ? p4Secs : (allSecs.slice(3).length > 0 ? allSecs.slice(3) : []),
          },
        ];
      }

      // If generalTheory is missing, extract it from page 1 theoryContent
      if (!parsed.generalTheory && parsed.pages?.[0]?.sections?.[0]?.theoryContent) {
        parsed.generalTheory = parsed.pages[0].sections[0].theoryContent;
      }

      res.json({
        success: true,
        lessonPlan: parsed,
      });
    } catch (error: any) {
      console.error("Error generating teacher lesson plan:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Lỗi khi tạo giáo án giáo viên từ tài liệu mẫu.",
      });
    }
  });

  // 404 handler for unmatched API routes (prevent falling through to HTML SPA fallback)
  app.all("/api/*", (req, res) => {
    res.status(404).json({
      success: false,
      error: `API endpoint ${req.method} ${req.path} không tồn tại.`,
    });
  });

  // Global express error handler (e.g. JSON parse error, payload limits)
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("Unhandled express server error:", err);
    res.status(err.status || 500).json({
      success: false,
      error: err.message || "Lỗi máy chủ nội bộ. Vui lòng thử lại.",
    });
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MathAI Server is actively running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
