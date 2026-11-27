import jsPDF from 'jspdf';
import { toCanvas } from 'html-to-image';
import katex from 'katex';
import {
  MathSolution,
  PersonalizedHomework,
  ExamStructure,
  ExamQuestion,
  TeacherLessonPlan,
  LessonPlanPage,
  LessonPlanSection,
  LessonPlanItem,
} from '../types';
import {
  cleanVietnameseText,
  cleanLatexMathString,
  isVietnameseText,
  prepareMarkdownWithMath,
  cleanAndSyncHomeworkSolution,
  convertLatexToCleanUnicode,
  wrapVietnameseWordsInMath,
  formatQuestionSentences,
} from './textSanitizer';
import { enrichExamWithDiagrams } from './mathDiagramGenerator';
import {
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
  cleanRatioTapeDiagramSvg,
} from './ratioTapeDiagramGenerator';
import { getPedagogicalDiagramSvg } from './diagramDispatcher';

export { cleanVietnameseText, cleanLatexMathString, isVietnameseText };
export const cleanLatexMathStringClient = cleanLatexMathString;

/**
 * Remove special characters from filename for safe downloading
 */
export function sanitizeFileName(name?: any): string {
  if (!name || typeof name !== 'string') return 'Tai_Lieu';
  const cleaned = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics for filename stability
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .substring(0, 50);
  return cleaned || 'Tai_Lieu';
}

/**
 * Lấy ngày, tháng, năm tạo phiếu bài tập (trùng với ngày tạo phiếu)
 * Trả về định dạng: day (2 chữ số), month (2 chữ số), year (4 chữ số)
 */
export function getHomeworkCreationDate(homework: PersonalizedHomework): { day: string; month: string; year: string } {
  let dateObj: Date | null = null;
  if (homework?.createdAt) {
    const parsed = new Date(homework.createdAt);
    if (!isNaN(parsed.getTime())) {
      dateObj = parsed;
    }
  }

  if (!dateObj && homework?.assignedDate) {
    const match = String(homework.assignedDate).match(/(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})/);
    if (match) {
      return {
        day: match[1].padStart(2, '0'),
        month: match[2].padStart(2, '0'),
        year: match[3],
      };
    }
  }

  if (!dateObj) {
    dateObj = new Date();
  }

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = String(dateObj.getFullYear());

  return { day, month, year };
}

const KATEX_MACROS = {
  "\\t": " ",
  "\\ext": "\\text",
  "\\imes": "\\times",
  "\\ight": "\\right",
  "\\timesd": "\\times d",
  "\\timesn": "\\times n",
  "\\timesk": "\\times k",
  "\\timesa": "\\times a",
  "\\timesb": "\\times b",
  "\\timesc": "\\times c",
  "\\degree": "^{\\circ}",
  "\\circ": "^{\\circ}",
  "\\dots": "\\ldots",
  "\\div": "\\mathbin{:}",
  "\\km": "\\text{km}",
  "\\cm": "\\text{cm}",
  "\\m": "\\text{m}",
  "\\dm": "\\text{dm}",
  "\\mm": "\\text{mm}",
  "\\kg": "\\text{kg}",
  "\\g": "\\text{g}",
  "\\ha": "\\text{ha}",
  "\\lit": "\\text{lít}",
  "\\dong": "\\text{đồng}",
  "\\hs": "\\text{học sinh}",
  "\\frac": "\\dfrac",
};

/**
 * Render a standalone mathematical formula (or equation) into clean, standard KaTeX HTML.
 * Handles both enclosed ($...$, $$...$$) and raw unwrapped LaTeX equations.
 * NEVER calls renderLatexToHtml to avoid any possibility of recursion.
 */
export function renderFormulaToHtml(formula: string | undefined | null): string {
  if (!formula || typeof formula !== 'string') return '';
  let clean = cleanLatexMathString(formula.trim());
  if (!clean) return '';

  // 1. Separate point suffix if present at the end (e.g. "(0.15đ)", "(0.05đ)", "(0.1đ)")
  let pointsSuffix = '';
  clean = clean.replace(/\s*\(([0-9]+(?:[.,][0-9]+)?\s*đ(?:iểm)?)\)\s*$/i, (_m, pts) => {
    pointsSuffix = ` <span style="color: #059669; font-weight: 600; font-size: 10pt;">(${pts})</span>`;
    return '';
  });

  // Remove surrounding delimiters if any
  clean = clean
    .replace(/^(\$\$|\$|\\\[|\\\()/, '')
    .replace(/(\$\$|\$|\\\]|\\\))$/, '')
    .trim();

  // Ensure all fractions use display fraction \dfrac with spacious numerator/denominator spacing
  clean = clean.replace(/\\frac\b/g, '\\dfrac');

  if (!clean) return pointsSuffix;

  // 2. Un-nest formulas that were mistakenly wrapped entirely in \text{...} by AI
  clean = clean.replace(/\\text\{\s*(\([^}]*\\[a-zA-Z]+[^}]*\))\s*\}/g, '$1');
  clean = clean.replace(/\\text\{([^{}]*\\(?:times|div|cdot|frac|dfrac|sqrt|pm|approx|Rightarrow|rightarrow)[^{}]*)\}/g, '$1');

  // 3. Ensure compulsory space after LaTeX commands safely
  clean = clean.replace(/\\(times|cdot|div|pm|le|ge|leq|geq|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([0-9\u00C0-\u024F\u1EA0-\u1EF9])/g, '\\$1 $2');
  clean = clean.replace(/\\(times|div|neq|approx|Rightarrow|rightarrow|Leftarrow|leftarrow|Leftrightarrow|leftrightarrow|quad|qquad)([a-zA-Z])/g, '\\$1 $2');
  clean = clean.replace(/\\cdot(?![sS])([a-zA-Z])/g, '\\cdot $1');
  clean = clean.replace(/\\pm(?![bB])([a-zA-Z])/g, '\\pm $1');
  clean = clean.replace(/([0-9a-zA-Z\u00C0-\u024F\u1EA0-\u1EF9\)])\\(times|div|cdot|pm|neq|approx|Rightarrow|rightarrow)/g, '$1 \\$2');

  // 4. Auto-wrap unescaped Vietnamese words in math mode with \text{...}
  clean = wrapVietnameseWordsInMath(clean);

  // 5. Unescape backslashes if double escaped
  clean = clean
    .replace(/\\\\frac/g, '\\frac')
    .replace(/\\\\dfrac/g, '\\dfrac')
    .replace(/\\\\text/g, '\\text')
    .replace(/\\\\times/g, '\\times')
    .replace(/\\\\div/g, '\\div')
    .replace(/\\\\cdot/g, '\\cdot')
    .replace(/\\\\quad/g, '\\quad')
    .replace(/\\\\qquad/g, '\\qquad')
    .replace(/\\\\sqrt/g, '\\sqrt')
    .replace(/\\\\left/g, '\\left')
    .replace(/\\\\right/g, '\\right')
    .replace(/\\\\overline/g, '\\overline')
    .replace(/\\\\approx/g, '\\approx')
    .replace(/\\\\le/g, '\\le')
    .replace(/\\\\ge/g, '\\ge')
    .replace(/\\\\neq/g, '\\neq')
    .replace(/\\\\Rightarrow/g, '\\Rightarrow')
    .replace(/\\\\rightarrow/g, '\\rightarrow');

  // If clean still contains $, strip internal $ so katex.renderToString won't throw KaTeX parse error
  if (clean.includes('$')) {
    clean = clean.replace(/\$/g, '').trim();
  }

  try {
    const originalWarn = console.warn;
    console.warn = (...args: any[]) => {
      const msg = typeof args[0] === 'string' ? args[0] : '';
      if (
        msg.includes('No character metrics') ||
        msg.includes('LaTeX-incompatible input') ||
        msg.includes('unrecognized Unicode character') ||
        msg.includes('Unrecognized Unicode character')
      ) {
        return;
      }
      originalWarn.apply(console, args);
    };

    let rendered: string;
    try {
      rendered = katex.renderToString(clean, {
        throwOnError: false,
        displayMode: false,
        strict: 'ignore',
        trust: true,
        macros: KATEX_MACROS
      });
    } finally {
      console.warn = originalWarn;
    }

    // FAIL-SAFE: If KaTeX output contains red error span (.katex-error), fallback cleanly to Unicode text!
    if (rendered.includes('katex-error')) {
      return convertLatexToCleanUnicode(clean) + pointsSuffix;
    }

    return rendered + pointsSuffix;
  } catch {
    return convertLatexToCleanUnicode(clean) + pointsSuffix;
  }
}

/**
 * Render mixed text containing mathematical expressions and LaTeX to rich, readable HTML.
 * Detects both $...$/$$...$$/\[...\]/\(...\) blocks and unwrapped LaTeX commands or formulas.
 */
export function renderLatexToHtml(text: string | undefined | null): string {
  if (!text || typeof text !== 'string') return '';

  // 0. Remove unwanted branding phrase and old watermarks
  text = text.replace(/chuẩn\s+phương\s+pháp\s+(?:bộ\s+gd\s*&?\s*đt|bgd\s*&?\s*đt)/gi, '');
  text = text.replace(/mathexpress(?:\.vn)?/gi, 'Câu lạc bộ toán đồng hành');
  text = text.replace(/1900\s*633\s*551/gi, '0977.603.603');

  // 1. Separate point suffix if present at the end of the text (e.g. "(0.15đ)", "(0.05đ)", "(0.1đ)")
  let pointsSuffix = '';
  let processed = text.replace(/\s*\(([0-9]+(?:[.,][0-9]+)?\s*đ(?:iểm)?)\)\s*$/im, (_m, pts) => {
    pointsSuffix = ` <span style="color: #059669; font-weight: 600; font-size: 10.5pt;">(${pts})</span>`;
    return '';
  });

  // Format sentences to guarantee line breaks when sentences end or sub-items exist
  processed = formatQuestionSentences(processed);

  // 2. Prepare markdown and formulas
  processed = prepareMarkdownWithMath(processed);

  // 3. Render LaTeX formulas safely - properly replace $$ ... $$ and $ ... $
  processed = processed.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g, (_match, p1, p2) => {
    const math = (p1 !== undefined && p1 !== null) ? p1 : p2;
    if (!math || typeof math !== 'string') return '';
    return renderFormulaToHtml(math);
  });

  // 4. Render any standalone fractions \frac or \dfrac that might still remain outside math delimiters
  processed = processed.replace(/\\(?:dfrac|frac)\{([^{}]+)\}\{([^{}]+)\}/g, (_m, num, den) => {
    return renderFormulaToHtml(`\\frac{${num}}{${den}}`);
  });

  // 5. Convert any leftover raw LaTeX commands in text into elegant Unicode symbols
  processed = convertLatexToCleanUnicode(processed);

  // 6. Convert markdown bold and italic
  processed = processed
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  // 7. Handle line breaks
  processed = processed.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '<br/>');
  processed = processed.replace(/\\\\(?!\S)/g, '<br/>');
  processed = processed.replace(/\n/g, '<br/>');
  processed = processed.replace(/<br\/>\s+([a-zA-Z0-9][).:])/g, '<br/>$1');

  return processed + pointsSuffix;
}


export function downloadBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.style.display = 'none';
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    document.body.removeChild(anchor);
    window.URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Export an HTMLElement directly into a high-quality multi-page A4 PDF file with generous margins.
 * Standard Vietnamese Pedagogical Margins: Left 25mm, Right 20mm, Top 20mm, Bottom 20mm
 */
export async function exportElementToPdf(
  element: HTMLElement,
  fileName: string,
  onProgress?: (status: string) => void,
  brandingText?: string
): Promise<boolean> {
  try {
    if (onProgress) onProgress('Đang chuẩn bị trang in chuẩn A4...');

    const originalWidth = element.style.width;
    const originalMaxWidth = element.style.maxWidth;
    const originalTransform = element.style.transform;
    const originalBoxShadow = element.style.boxShadow;
    const originalOverflow = element.style.overflow;

    // Chiều rộng chuẩn A4 tại 96 DPI: 750px (tương thích tối ưu cho độ dài dòng văn bản ~70 ký tự sư phạm)
    element.style.width = '750px';
    element.style.maxWidth = '750px';
    element.style.boxShadow = 'none';
    element.style.overflow = 'visible';

    if (onProgress) onProgress('Đang xử lý hình ảnh và công thức toán học...');
    await new Promise((resolve) => setTimeout(resolve, 250));

    // Thu thập trước tọa độ các phần tử DOM (Question cards, Section headers, Solution boxes...) để ngắt trang chính xác
    const elemRect = element.getBoundingClientRect();
    const domBoundariesRaw: { y: number; type: string; height: number }[] = [];

    // 1. Phân trang cưỡng bức (.page-break)
    const pageBreakEls = element.querySelectorAll(
      '.page-break, [data-page-break="true"], [style*="break-before: page"], [style*="page-break-before: always"]'
    );
    pageBreakEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top - elemRect.top;
      if (top > 0) {
        domBoundariesRaw.push({ y: top, type: 'page-break', height: 0 });
      }
    });

    // 2. Tiêu đề các Trạm / Phân phần (Section & Station headers)
    const headerEls = element.querySelectorAll(
      '.station-header, .section-header, .station-block, h2, h3'
    );
    headerEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top - elemRect.top;
      if (top > 0) {
        domBoundariesRaw.push({ y: top, type: 'header', height: r.height });
      }
    });

    // 3. Các thẻ câu hỏi (Problem cards) & Hộp lời giải
    const cardEls = element.querySelectorAll(
      '.problem-card, .problem-box, .math-problem-item'
    );
    cardEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top - elemRect.top;
      if (top > 0) {
        domBoundariesRaw.push({ y: top, type: 'card', height: r.height });
      }

      // Hộp lời giải bên trong câu hỏi
      const solBoxes = el.querySelectorAll('.solution-box');
      solBoxes.forEach((sBox) => {
        const sR = sBox.getBoundingClientRect();
        const sTop = sR.top - elemRect.top;
        if (sTop > top + 15) {
          domBoundariesRaw.push({ y: sTop, type: 'solution-box', height: sR.height });
        }
      });
    });

    // Tự động tính toán tỷ lệ pixelRatio thích ứng dựa trên chiều dài tài liệu để bảo vệ bộ nhớ và không bao giờ vượt giới hạn chuỗi của V8
    const rawScrollHeight = Math.max(element.scrollHeight || 0, element.offsetHeight || 0, 1000);
    let adaptivePixelRatio = 1.35;
    if (rawScrollHeight > 6000) {
      adaptivePixelRatio = 0.95;
    } else if (rawScrollHeight > 3500) {
      adaptivePixelRatio = 1.1;
    } else if (rawScrollHeight > 2000) {
      adaptivePixelRatio = 1.25;
    }

    let canvas: HTMLCanvasElement;
    try {
      canvas = await toCanvas(element, {
        pixelRatio: adaptivePixelRatio,
        backgroundColor: '#ffffff',
        skipFonts: true,
        cacheBust: false,
        filter: (node: HTMLElement) => {
          if (node?.classList?.contains('no-print') || node?.getAttribute?.('data-no-print') === 'true') {
            return false;
          }
          return true;
        },
      });
    } catch (canvasErr: any) {
      console.warn('Initial toCanvas attempt failed, falling back to pixelRatio 0.9:', canvasErr?.message || canvasErr);
      try {
        canvas = await toCanvas(element, {
          pixelRatio: 0.9,
          backgroundColor: '#ffffff',
          skipFonts: true,
          cacheBust: false,
          filter: (node: HTMLElement) => {
            if (node?.classList?.contains('no-print') || node?.getAttribute?.('data-no-print') === 'true') {
              return false;
            }
            return true;
          },
        });
      } catch (secondErr: any) {
        console.warn('Second toCanvas attempt failed, falling back to pixelRatio 0.75:', secondErr?.message || secondErr);
        canvas = await toCanvas(element, {
          pixelRatio: 0.75,
          backgroundColor: '#ffffff',
          skipFonts: true,
          cacheBust: false,
          filter: (node: HTMLElement) => {
            if (node?.classList?.contains('no-print') || node?.getAttribute?.('data-no-print') === 'true') {
              return false;
            }
            return true;
          },
        });
      }
    }

    element.style.width = originalWidth;
    element.style.maxWidth = originalMaxWidth;
    element.style.transform = originalTransform;
    element.style.boxShadow = originalBoxShadow;
    element.style.overflow = originalOverflow;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Could not get canvas context');

    // Chuyển đổi tọa độ DOM boundaries sang tọa độ canvas pixels (scale factor)
    const canvasScale = canvasWidth / (elemRect.width || 750);
    const domBoundaries = domBoundariesRaw.map((b) => ({
      canvasY: Math.round(b.y * canvasScale),
      type: b.type,
      height: Math.round(b.height * canvasScale),
    }));

    if (onProgress) onProgress('Đang căn chỉnh lề in và ngắt trang sư phạm...');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = 210;
    const pdfHeight = 297;

    // Chuẩn lề xuất bản và in ấn sư phạm:
    // Lề trái: 18mm (đóng gáy/dập ghim), Lề phải: 15mm, Lề trên: 15mm, Lề dưới: 18mm (để dành chỗ cho số trang và footer)
    const marginLeft = 18;
    const marginRight = 15;
    const marginTop = 15;
    const marginBottom = 18;

    const contentWidthMm = pdfWidth - marginLeft - marginRight; // 177mm
    const contentHeightMm = pdfHeight - marginTop - marginBottom; // 264mm

    // Tỷ lệ chuyển đổi mm trên mỗi pixel canvas
    const mmPerPx = contentWidthMm / canvasWidth;
    // Chiều cao tối đa một trang có thể chứa trên canvas
    const maxPageHeightPx = Math.floor(contentHeightMm / mmPerPx);

    // Tìm dòng cuối cùng có nội dung thực sự trên canvas
    let lastContentY = canvasHeight - 1;
    const scanChunkSize = 200;
    let foundBottom = false;

    for (let scanBottom = canvasHeight; scanBottom > 0 && !foundBottom; scanBottom -= scanChunkSize) {
      const scanTop = Math.max(0, scanBottom - scanChunkSize);
      const h = scanBottom - scanTop;
      const data = ctx.getImageData(0, scanTop, canvasWidth, h).data;

      for (let row = h - 1; row >= 0; row--) {
        const rowOffset = row * canvasWidth * 4;
        for (let col = Math.floor(canvasWidth * 0.05); col < Math.floor(canvasWidth * 0.95); col += 2) {
          const i = rowOffset + col * 4;
          const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          if (lum < 220) {
            lastContentY = scanTop + row;
            foundBottom = true;
            break;
          }
        }
        if (foundBottom) break;
      }
    }

    const effectiveCanvasHeight = Math.min(canvasHeight, lastContentY + 20);
    let currentY = 0;
    let pageNum = 1;
    const minSlicePx = Math.max(120, Math.floor(maxPageHeightPx * 0.25));

    while (currentY < effectiveCanvasHeight) {
      if (pageNum > 45) {
        console.warn('Safety limit reached (45 pages), stopping to avoid runaway pagination.');
        break;
      }
      const remainingTotal = effectiveCanvasHeight - currentY;
      // Nếu phần còn lại quá nhỏ (chỉ vài pixel lề hoặc khoảng trống)
      if (remainingTotal < 20) break;

      // Nếu đã ở trang >= 2, quét kiểm tra lượng mực thực tế còn lại trong vùng [currentY, effectiveCanvasHeight]
      if (pageNum > 1) {
        const checkChunk = Math.min(remainingTotal, 300);
        const checkData = ctx.getImageData(0, currentY, canvasWidth, checkChunk).data;
        let darkPixelCount = 0;
        for (let i = 0; i < checkData.length; i += 12) {
          const lum = checkData[i] * 0.299 + checkData[i + 1] * 0.587 + checkData[i + 2] * 0.114;
          if (lum < 210) darkPixelCount++;
        }
        // Nếu không có nét chữ đáng kể (dưới 15 pixel mực), bỏ qua để không sinh ra trang trắng
        if (darkPixelCount < 15) {
          break;
        }
      }

      let sliceHeightPx = maxPageHeightPx;

      // QUY TẮC DỒN TRANG CUỐI CÙNG (Greedy Last Page Consolidation):
      // Nếu tổng nội dung còn lại đến hết tài liệu chỉ vượt quá 1 trang một lượng nhỏ (dưới 25% chiều cao trang, tương đương 1-3 dòng):
      // DỒN HẾT VÀO TRANG HIỆN TẠI ĐỂ TRÁNH TẠO THÊM TRANG THỪA!
      if (remainingTotal <= Math.floor(maxPageHeightPx * 1.25)) {
        sliceHeightPx = remainingTotal;
      } else {
        const targetMaxY = currentY + sliceHeightPx;
        // Phạm vi tìm kiếm ngắt trang an toàn (cho phép lùi tối đa 45% chiều cao trang để không cắt đứt câu hỏi)
        const minCutY = currentY + Math.floor(sliceHeightPx * 0.55);
        let safeCutY = -1;

        // 1. Kiểm tra nếu có phân trang ép buộc (.page-break) trong trang này
        const explicitBreak = domBoundaries.find(
          (b) => b.type === 'page-break' && b.canvasY > currentY + minSlicePx && b.canvasY <= targetMaxY
        );
        if (explicitBreak) {
          safeCutY = explicitBreak.canvasY;
        }

        // 2. Kiểm tra tránh để trơ trọi tiêu đề trạm (orphan station header) ở đáy trang:
        if (safeCutY === -1) {
          const orphanHeader = domBoundaries.find(
            (b) =>
              b.type === 'header' &&
              b.canvasY >= minCutY &&
              b.canvasY <= targetMaxY &&
              b.canvasY + b.height + 250 > targetMaxY
          );
          if (orphanHeader) {
            safeCutY = orphanHeader.canvasY - 6;
          }
        }

        // 3. Tìm thẻ câu hỏi bắt đầu gần đáy trang nhất mà vẫn nằm trong [minCutY, targetMaxY]
        const cardCandidates = domBoundaries.filter(
          (b) => b.type === 'card' && b.canvasY >= minCutY && b.canvasY <= targetMaxY
        );
        if (safeCutY === -1 && cardCandidates.length > 0) {
          const bestCard = cardCandidates[cardCandidates.length - 1];
          safeCutY = bestCard.canvasY - 6;
        }

        // 4. Nếu câu hỏi quá dài (bắt đầu trước minCutY và vượt quá targetMaxY), tìm điểm ngắt trước hộp lời giải
        if (safeCutY === -1) {
          const solCandidates = domBoundaries.filter(
            (b) => b.type === 'solution-box' && b.canvasY >= minCutY && b.canvasY <= targetMaxY
          );
          if (solCandidates.length > 0) {
            const bestSol = solCandidates[solCandidates.length - 1];
            safeCutY = bestSol.canvasY - 4;
          }
        }

        // 5. Fallback: Dùng thuật toán quét dòng mực thông minh (Luminance & Ink-Density Scanner)
        if (safeCutY === -1) {
          const scanStartY = targetMaxY - 1;
          const scanEndY = Math.max(minCutY, targetMaxY - Math.floor(sliceHeightPx * 0.35));
          const scanHeight = scanStartY - scanEndY + 1;
          const imgData = ctx.getImageData(0, scanEndY, canvasWidth, scanHeight).data;

          const startX = Math.floor(canvasWidth * 0.05);
          const endX = Math.floor(canvasWidth * 0.95);

          let bestGapY = -1;
          let minDarkRowY = -1;
          let minDarkCount = Infinity;

          for (let y = scanHeight - 1; y >= 0; y--) {
            let darkPixels = 0;
            const rowOffset = y * canvasWidth * 4;

            for (let x = startX; x < endX; x++) {
              const i = rowOffset + x * 4;
              const lum = imgData[i] * 0.299 + imgData[i + 1] * 0.587 + imgData[i + 2] * 0.114;
              if (lum < 195) {
                darkPixels++;
              }
            }

            if (darkPixels < minDarkCount) {
              minDarkCount = darkPixels;
              minDarkRowY = y;
            }

            if (darkPixels === 0 && y >= 3) {
              let isCleanGap = true;
              for (let checkY = y - 1; checkY >= y - 2; checkY--) {
                const checkOffset = checkY * canvasWidth * 4;
                for (let x = startX; x < endX; x++) {
                  const ci = checkOffset + x * 4;
                  const cLum = imgData[ci] * 0.299 + imgData[ci + 1] * 0.587 + imgData[ci + 2] * 0.114;
                  if (cLum < 195) {
                    isCleanGap = false;
                    break;
                  }
                }
                if (!isCleanGap) break;
              }

              if (isCleanGap) {
                bestGapY = y;
                break;
              }
            }
          }

          if (bestGapY !== -1) {
            safeCutY = scanEndY + bestGapY;
          } else if (minDarkRowY !== -1 && minDarkCount < 10) {
            safeCutY = scanEndY + minDarkRowY;
          }
        }

        // KIỂM TRA QUAN TRỌNG:
        if (safeCutY > currentY + minSlicePx) {
          const leftoverAfterCut = effectiveCanvasHeight - safeCutY;
          if (leftoverAfterCut <= Math.max(250, maxPageHeightPx * 0.22)) {
            // Trường hợp 1: Nếu dồn luôn toàn bộ phần còn lại vào trang hiện tại (tổng không quá 1.25 trang)
            if (remainingTotal <= Math.floor(maxPageHeightPx * 1.25)) {
              // Dồn trọn vẹn vào trang này!
              sliceHeightPx = remainingTotal;
            } else if (cardCandidates.length > 1) {
              // Lùi điểm cắt về thẻ câu hỏi trước đó nếu khoảng cách hợp lệ
              const prevCard = cardCandidates[cardCandidates.length - 2];
              const prevCut = prevCard.canvasY - 6 - currentY;
              sliceHeightPx = prevCut >= minSlicePx ? prevCut : (safeCutY - currentY);
            } else {
              sliceHeightPx = safeCutY - currentY;
            }
          } else {
            sliceHeightPx = safeCutY - currentY;
          }
        }

        // BẢO VỆ TUYỆT ĐỐI KHÔNG BAO GIỜ CẮT <= 0 HOẶC VÔ HẠN
        if (sliceHeightPx < minSlicePx || isNaN(sliceHeightPx)) {
          sliceHeightPx = Math.min(maxPageHeightPx, remainingTotal);
        }
        sliceHeightPx = Math.min(sliceHeightPx, remainingTotal);
      }

      if (pageNum > 1) {
        pdf.addPage();
      }

      // Trích xuất phần nội dung trang từ canvas chính
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvasWidth;
      sliceCanvas.height = sliceHeightPx;
      const sliceCtx = sliceCanvas.getContext('2d');
      if (sliceCtx) {
        sliceCtx.fillStyle = '#ffffff';
        sliceCtx.fillRect(0, 0, canvasWidth, sliceHeightPx);
        sliceCtx.drawImage(
          canvas,
          0, currentY, canvasWidth, sliceHeightPx,
          0, 0, canvasWidth, sliceHeightPx
        );

        // Nén 0.88 chất lượng cao nhưng tiết kiệm 70% bộ nhớ chuỗi base64
        const imgDataUrl = sliceCanvas.toDataURL('image/jpeg', 0.88);
        const rawPrintHeightMm = sliceHeightPx * mmPerPx;

        // Nếu nội dung dồn vượt quá contentHeightMm một chút, co nhẹ tỷ lệ (scale down) để vừa vặn hoàn hảo trong lề A4
        if (rawPrintHeightMm > contentHeightMm) {
          const scale = contentHeightMm / rawPrintHeightMm;
          const fittedWidthMm = contentWidthMm * scale;
          const fittedLeft = marginLeft + (contentWidthMm - fittedWidthMm) / 2;
          pdf.addImage(imgDataUrl, 'JPEG', fittedLeft, marginTop, fittedWidthMm, contentHeightMm, `page_${pageNum}`, 'FAST');
        } else {
          pdf.addImage(imgDataUrl, 'JPEG', marginLeft, marginTop, contentWidthMm, rawPrintHeightMm, `page_${pageNum}`, 'FAST');
        }
      }

      // Đảm bảo luôn tăng currentY ít nhất minSlicePx
      currentY += Math.max(sliceHeightPx, minSlicePx);
      pageNum++;
    }

    // Render chân trang (Footer) bằng Canvas nét đẹp chuẩn 200 DPI
    const totalPages = pdf.getNumberOfPages();
    const footerCanvas = document.createElement('canvas');
    const footerScale = 2.0; // Sắc nét chuẩn 200 DPI nhưng tối ưu dung lượng bộ nhớ
    const footerWidthPx = Math.round(contentWidthMm * 3.7795 * footerScale);
    const footerHeightPx = Math.round(10 * 3.7795 * footerScale); // 10mm chiều cao
    footerCanvas.width = footerWidthPx;
    footerCanvas.height = footerHeightPx;
    const footerCtx = footerCanvas.getContext('2d');

    const defaultFooterBranding = brandingText || 'Câu lạc bộ toán đồng hành • Hotline: 0977.603.603';

    for (let p = 1; p <= totalPages; p++) {
      pdf.setPage(p);

      if (footerCtx) {
        footerCtx.clearRect(0, 0, footerWidthPx, footerHeightPx);

        // 1. Đường kẻ mảnh phía trên chân trang
        footerCtx.strokeStyle = '#cbd5e1';
        footerCtx.lineWidth = 1 * footerScale;
        footerCtx.beginPath();
        footerCtx.moveTo(0, 1.5 * footerScale);
        footerCtx.lineTo(footerWidthPx, 1.5 * footerScale);
        footerCtx.stroke();

        // 2. Cấu hình font chữ tiếng Việt chuẩn hệ thống
        footerCtx.font = `500 ${9.5 * footerScale}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
        footerCtx.fillStyle = '#64748b';
        footerCtx.textBaseline = 'middle';

        const textY = Math.round(footerHeightPx / 2 + 1.5 * footerScale);

        // 3. Bên trái: Tên thương hiệu/CLB & Hotline chuẩn Unicode
        footerCtx.textAlign = 'left';
        footerCtx.fillText(defaultFooterBranding, 0, textY);

        // 4. Bên phải: Số trang thực tế (Trang p / totalPages)
        footerCtx.textAlign = 'right';
        footerCtx.fillText(`Trang ${p} / ${totalPages}`, footerWidthPx, textY);

        // 5. Thêm ảnh chân trang vào file PDF
        const footerImgData = footerCanvas.toDataURL('image/jpeg', 0.88);
        pdf.addImage(
          footerImgData,
          'JPEG',
          marginLeft,
          pdfHeight - 12,
          contentWidthMm,
          10,
          `footer_${p}`,
          'FAST'
        );
      }
    }

    if (onProgress) onProgress('Đang tải file PDF về máy...');
    const finalFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    try {
      const blob = pdf.output('blob');
      downloadBlob(blob, finalFileName);
    } catch (outputErr: any) {
      console.warn('pdf.output(blob) failed, falling back to pdf.save():', outputErr?.message || outputErr);
      pdf.save(finalFileName);
    }
    return true;
  } catch (error: any) {
    console.warn('exportElementToPdf failed, invoking fallback:', error?.message || error);
    throw error;
  }
}

/**
 * Generate dedicated HTML body content for printing and PDF rendering of Personalized Homework
 */
export function generateHomeworkBodyHtml(
  homework: PersonalizedHomework,
  mode: 'worksheet' | 'answerKey' = 'worksheet'
): string {
  const isWorksheet = mode === 'worksheet';
  const problemsHtml = homework.problems
    .map((p, idx) => {
      const shouldShowHint = isWorksheet && homework.includeHints !== false && p.showHint !== false;
      const hintHtml =
        shouldShowHint && p.hint
          ? `<div class="hint-box"><em>👉 <strong>Gợi ý phương pháp:</strong> ${renderLatexToHtml(p.hint)}</em></div>`
          : '';

      const linesCount = p.workingLines || 5;
      const synced = cleanAndSyncHomeworkSolution(p.solutionSteps, p.finalAnswer);
      const hasAiSolutionInWorksheet = isWorksheet && p.showAiSolutionInWorksheet && synced.calculationSteps && synced.calculationSteps.length > 0;

      const aiSolutionWorksheetHtml = hasAiSolutionInWorksheet
        ? `<div class="solution-box">
             <div class="solution-header">
               <strong>Bài giải chi tiết:</strong>
             </div>
             ${(synced.calculationSteps || [])
               .map((s, _sIdx) => `<div class="step-line"><span class="step-num">•</span> ${renderLatexToHtml(s)}</div>`)
               .join('')}
             <div class="final-answer-line">
               <strong>Đáp số:</strong> ${renderLatexToHtml(synced.finalAnswer)}
             </div>
           </div>`
        : '';

      // Đã bỏ phần dòng kẻ dưới chữ bài giải ở phiếu bài tập về nhà - Phiếu chỉ có đề bài
      const linedAreaHtml = '';

      const answerKeyHtml = !isWorksheet
        ? `<div class="answer-key-box">
             <div class="key-header">
               <strong>Bài giải & Hướng dẫn chấm:</strong>
             </div>
             ${
               synced.calculationSteps && synced.calculationSteps.length > 0
                 ? `<div class="steps-list">
                     ${synced.calculationSteps.map((s, sIdx) => `<div class="step-row"><span>Bước ${sIdx + 1}:</span> ${renderLatexToHtml(s)}</div>`).join('')}
                    </div>`
                 : ''
             }
             <div class="key-final-answer">
               <strong>Đáp số:</strong> ${renderLatexToHtml(synced.finalAnswer)}
             </div>
           </div>`
        : '';

      return `
        <div class="problem-card">
          <div class="problem-question">
            <strong>Bài ${idx + 1} (${p.points || 2.5} điểm):</strong> ${renderLatexToHtml(p.question)}
          </div>
          ${hintHtml}
          ${aiSolutionWorksheetHtml}
          ${linedAreaHtml}
          ${answerKeyHtml}
        </div>
      `;
    })
    .join('');

  return `
    <div class="print-page-wrapper">
      <div class="header-top">
        <div class="header-left">CLB TOÁN THẦY THẮNG - 0977.603.603</div>
      </div>
      
      <div class="title-section">
        <div class="title-school">${homework.schoolName || 'CHUYÊN ĐỀ BỒI DƯỠNG TOÁN TIỂU HỌC & THCS'}</div>
        <div class="title-main">${isWorksheet ? (homework.title || (homework as any).homeworkTitle || 'PHIẾU BÀI TẬP VỀ NHÀ').toUpperCase() : 'HƯỚNG DẪN GIẢI CHI TIẾT & ĐÁP ÁN'}</div>
        <div class="title-topic">Chủ đề: ${homework.topic || 'Toán học'} • ${homework.gradeLevel || ''}</div>
      </div>

      <div class="problems-container">
        ${problemsHtml}
      </div>

      ${
        homework.encouragementQuote && isWorksheet
          ? `<div class="encouragement-footer">
              ${homework.encouragementQuote}
             </div>`
          : ''
      }
    </div>
  `;
}

/**
 * Generate dedicated full HTML document for printing and PDF rendering of Personalized Homework
 * Designed with standard Vietnamese pedagogical margins (Lề trái 25mm, lề phải 20mm, lề trên 20mm, lề dưới 20mm)
 */
export function generateHomeworkPrintHtml(
  homework: PersonalizedHomework,
  mode: 'worksheet' | 'answerKey' = 'worksheet'
): string {
  const isWorksheet = mode === 'worksheet';
  const { day, month, year } = getHomeworkCreationDate(homework);
  const printTitle = `${day}_${month}_${year}_Phieu_BTVN${isWorksheet ? '' : '_Dap_An'}`;

  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>${printTitle}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>
        ${getSharedPrintStyles()}
      </style>
    </head>
    <body>
      ${generateHomeworkBodyHtml(homework, mode)}
    </body>
    </html>
  `;
}

/**
 * In tài liệu chuẩn sư phạm thông qua iframe ẩn, tương thích 100% với môi trường Web & iFrame (không bị chặn bới popup blocker)
 */
export function printHtmlViaHiddenIframe(htmlContent: string): boolean {
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.warn('Hidden iframe print focus failed, falling back to window.print:', e);
          window.print();
        } finally {
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 4000);
        }
      }, 500);
      return true;
    }
    window.print();
    return false;
  } catch (err) {
    console.warn('Hidden iframe print failed, falling back to window.print:', err);
    window.print();
    return false;
  }
}

export function printHomeworkDirect(
  homework: PersonalizedHomework,
  mode: 'worksheet' | 'answerKey' = 'worksheet'
): boolean {
  try {
    const htmlContent = generateHomeworkPrintHtml(homework, mode);
    return printHtmlViaHiddenIframe(htmlContent);
  } catch (error) {
    console.error('Direct print failed:', error);
    window.print();
    return true;
  }
}

/**
 * Export Personalized Homework Worksheet to PDF (Direct download or print fallback)
 */
export async function exportHomeworkToPdf(
  homework: PersonalizedHomework,
  refOrFileName?: HTMLElement | string | null,
  progressOrMode?: ((status: string) => void) | 'worksheet' | 'answerKey',
  modeOrProgress?: 'worksheet' | 'answerKey' | ((status: string) => void)
): Promise<boolean> {
  let homeworkElementRef: HTMLElement | null = null;
  let customFileName: string | undefined = undefined;
  if (typeof refOrFileName === 'string') {
    customFileName = refOrFileName;
  } else if (refOrFileName instanceof HTMLElement) {
    homeworkElementRef = refOrFileName;
  }

  let onProgress: ((status: string) => void) | undefined = undefined;
  let mode: 'worksheet' | 'answerKey' = 'worksheet';

  if (typeof progressOrMode === 'function') {
    onProgress = progressOrMode;
  } else if (progressOrMode === 'worksheet' || progressOrMode === 'answerKey') {
    mode = progressOrMode;
  }

  if (typeof modeOrProgress === 'function') {
    onProgress = modeOrProgress;
  } else if (modeOrProgress === 'worksheet' || modeOrProgress === 'answerKey') {
    mode = modeOrProgress;
  }

  const { day, month, year } = getHomeworkCreationDate(homework);
  const isWorksheet = mode === 'worksheet';
  const fileName = customFileName || `${day}_${month}_${year}_Phieu_BTVN${isWorksheet ? '' : '_Dap_An'}.pdf`;
  
  if (onProgress) onProgress('Đang chuẩn bị phiếu bài tập chuẩn A4...');

  // Tạo DOM element chuẩn A4 tại tọa độ (0, 0) ẩn dưới tầng z-index để canvas chụp chính xác, không bị trống
  const container = document.createElement('div');
  container.id = 'homework-pdf-export-temp';
  container.style.position = 'fixed';
  container.style.left = '0';
  container.style.top = '0';
  container.style.width = '750px';
  container.style.maxWidth = '750px';
  container.style.backgroundColor = '#ffffff';
  container.style.zIndex = '-99999';
  container.style.pointerEvents = 'none';
  container.style.opacity = '1';
  container.style.visibility = 'visible';
  container.innerHTML = `<style>${getSharedPrintStyles()}</style>${generateHomeworkBodyHtml(homework, mode)}`;

  document.body.appendChild(container);

  try {
    if (onProgress) onProgress('Đang xử lý định dạng & công thức KaTeX...');
    // Chờ 300ms cho font chữ và KaTeX layout ổn định hoàn toàn
    await new Promise((resolve) => setTimeout(resolve, 300));

    const success = await exportElementToPdf(container, fileName, onProgress);
    if (success) return true;
  } catch (err) {
    console.warn('Container canvas PDF failed, trying element ref if available:', err);
    if (homeworkElementRef) {
      try {
        const refSuccess = await exportElementToPdf(homeworkElementRef, fileName, onProgress);
        if (refSuccess) return true;
      } catch (refErr) {
        console.warn('Element ref export also failed:', refErr);
      }
    }
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }

  if (onProgress) onProgress('Đang mở trang in / lưu PDF chuẩn A4...');
  printHomeworkDirect(homework, mode);
  return true;
}

export function getSharedPrintStyles(): string {
  return `
    /* Chuẩn lề sư phạm Việt Nam: Lề trái 18mm (đóng gáy/dập ghim), Lề phải 15mm, Trên 15mm, Dưới 18mm */
    @page {
      size: A4 portrait;
      margin: 15mm 15mm 18mm 18mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
      color: #111827;
      background: #ffffff;
      margin: 0;
      padding: 0;
      line-height: 1.6;
      font-size: 13pt;
    }
    .print-wrapper, .print-page-wrapper {
      box-sizing: border-box;
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
      padding: 0 4mm 0 4mm;
    }
    @media screen {
      body {
        background-color: #f3f4f6;
        padding: 24px 12px;
      }
      .print-wrapper, .print-page-wrapper {
        background-color: #ffffff;
        max-width: 210mm;
        padding: 14mm 16mm 14mm 18mm;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        border-radius: 4px;
      }
    }
    @media print {
      body {
        background-color: #ffffff;
        padding: 0;
      }
      .print-wrapper, .print-page-wrapper {
        max-width: 100%;
        padding: 0 2mm 0 2mm;
        box-shadow: none;
      }
    }

    /* KaTeX base rendering fixes for print & canvas */
    .katex {
      font-size: 1.08em;
      text-rendering: auto;
      white-space: nowrap;
      line-height: normal;
    }
    .katex-display {
      display: block;
      margin: 0.5em 0;
      text-align: center;
      white-space: nowrap;
    }
    .katex .mfrac {
      padding: 0 0.15em;
    }
    .katex .mfrac .vlist-t {
      margin-top: 0.12em;
      margin-bottom: 0.12em;
    }
    .katex .mfrac .frac-line {
      /* Force fraction line to render solidly with crisp thickness */
      border-bottom: none !important;
      background-color: currentColor !important;
      height: 1.3px !important;
      min-height: 1.3px !important;
    }
    .katex .mbin, .katex .mrel {
      padding: 0 0.22em;
    }
    .katex .mord.mathnormal {
      font-style: italic;
    }
    .katex .text {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-style: normal;
    }

    .header-bar, .header-top {
      border-bottom: 2.5px solid #0056b3;
      padding-bottom: 6px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .header-title, .header-left {
      font-size: 13pt;
      font-weight: bold;
      color: #0056b3;
      letter-spacing: 0.5px;
    }
    .header-hotline {
      font-size: 11.5pt;
      font-weight: bold;
      color: #b91c1c;
    }
    .title-block, .title-section {
      text-align: center;
      margin-bottom: 18px;
    }
    .title-sub, .title-school {
      font-size: 11.5pt;
      font-weight: bold;
      text-transform: uppercase;
      color: #4b5563;
    }
    .title-main {
      font-size: 16pt;
      font-weight: 800;
      text-transform: uppercase;
      margin-top: 4px;
      color: #111827;
      letter-spacing: 0.5px;
    }
    .title-topic {
      font-size: 11.5pt;
      font-style: italic;
      color: #4b5563;
      margin-top: 5px;
    }

    /* Metadata box */
    .meta-box {
      border: 1.5px solid #0056b3;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 20px;
      background-color: #fafbfc;
      font-size: 12pt;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .meta-row:last-child {
      margin-bottom: 0;
    }
    .meta-col {
      flex: 1;
    }

    .problem-box {
      border: 1.5px solid #0056b3;
      background: #f0f7ff;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 16px;
      font-size: 13pt;
      line-height: 1.65;
      text-align: left;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    .meta-grid-box {
      display: flex;
      gap: 12px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px dashed #93c5fd;
    }
    .meta-sub-box {
      flex: 1;
      background: #ffffff;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 12pt;
    }
    .meta-sub-title {
      font-weight: bold;
      color: #1e3a8a;
      margin-bottom: 4px;
    }
    .meta-list {
      margin: 0;
      padding-left: 18px;
      color: #374151;
    }
    .meta-text {
      color: #374151;
    }
    .method-box {
      background: #f0fdf4;
      border-left: 4px solid #16a34a;
      border-radius: 0 6px 6px 0;
      padding: 10px 14px;
      margin-bottom: 18px;
      font-size: 12.5pt;
      line-height: 1.55;
      word-break: break-word;
    }
    .knowledge-box {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 12pt;
      color: #065f46;
    }
    .knowledge-title {
      font-weight: bold;
      margin-bottom: 4px;
    }
    .knowledge-citation {
      font-style: italic;
      margin-bottom: 4px;
    }
    .knowledge-doc-item {
      font-size: 11.5pt;
      margin-top: 2px;
    }
    .solution-title {
      font-weight: bold;
      text-decoration: underline;
      margin-bottom: 12px;
      font-size: 13.5pt;
      color: #1e3a8a;
    }
    .step-item {
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px dashed #e2e8f0;
      page-break-inside: avoid;
      break-inside: avoid;
      word-break: break-word;
    }
    .step-heading {
      font-weight: bold;
      color: #0056b3;
      margin-bottom: 5px;
      font-size: 13pt;
    }
    .step-math {
      margin: 8px 0;
      padding: 8px 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      text-align: center;
      font-size: 13.5pt;
      overflow-x: auto;
    }
    .pedagogical-note {
      background: #fffbeb;
      border-left: 3.5px solid #f59e0b;
      border-radius: 0 4px 4px 0;
      padding: 6px 10px;
      margin-top: 6px;
      font-size: 11.5pt;
      color: #92400e;
    }
    .final-answer-box {
      border: 2px solid #16a34a;
      background: #f0fdf4;
      border-radius: 6px;
      padding: 12px 18px;
      margin-top: 20px;
      margin-bottom: 18px;
      font-weight: bold;
      font-size: 14pt;
      color: #15803d;
      text-align: right;
      page-break-inside: avoid;
      break-inside: avoid;
      word-break: break-word;
    }
    .verify-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 12pt;
      color: #334155;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .concepts-box {
      background: #fefce8;
      border: 1px solid #fef08a;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 18px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .concepts-header {
      font-weight: bold;
      color: #854d0e;
      font-size: 12pt;
      margin-bottom: 8px;
    }
    .concepts-grid {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .concept-item {
      font-size: 11.5pt;
      color: #713f12;
    }
    .concept-term {
      font-weight: bold;
    }
    .footer-note, .page-footer {
      text-align: center;
      margin-top: 26px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 10.5pt;
      color: #6b7280;
    }

    /* Homework specific styles */
    .teacher-note-box {
      background-color: #fef9c3;
      border-left: 4px solid #eab308;
      padding: 10px 14px;
      margin-bottom: 22px;
      font-size: 12pt;
      font-style: italic;
      border-radius: 0 4px 4px 0;
      line-height: 1.55;
    }
    .station-block {
      margin-top: 18px;
      margin-bottom: 12px;
    }
    .station-header, .section-header {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }
    .problem-card {
      margin-bottom: 20px;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .problem-question {
      font-size: 13pt;
      line-height: 1.65;
      margin-bottom: 10px;
      text-align: left;
      word-break: normal;
      overflow-wrap: break-word;
    }
    .hint-box {
      margin: 6px 0 12px 12px;
      padding: 8px 12px;
      background-color: #f0fdf4;
      border-left: 3.5px solid #16a34a;
      font-size: 12pt;
      color: #166534;
      border-radius: 0 4px 4px 0;
      line-height: 1.55;
    }
    .lined-area {
      margin-top: 10px;
      margin-bottom: 18px;
    }
    .dotted-line {
      height: 30px;
      border-bottom: 1px dotted #4b5563;
      width: 100%;
    }
    .dap-so-line {
      text-align: right;
      font-size: 12.5pt;
      margin-top: 12px;
      font-weight: bold;
    }
    .solution-box {
      margin-top: 10px;
      margin-bottom: 16px;
      padding: 12px 16px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 12.5pt;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .meta-box, .matrix-table {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .page-break {
      page-break-before: always !important;
      break-before: page !important;
    }
    .solution-header {
      font-size: 12.5pt;
      margin-bottom: 8px;
      text-decoration: underline;
      color: #1e3a8a;
    }
    .step-line {
      margin-bottom: 6px;
      line-height: 1.6;
    }
    .step-num {
      font-weight: bold;
      color: #0056b3;
    }
    .final-answer-line {
      text-align: right;
      margin-top: 10px;
      font-weight: bold;
      color: #b91c1c;
      font-size: 13pt;
    }
    .answer-key-box {
      margin-top: 10px;
      margin-bottom: 18px;
      padding: 12px 16px;
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 12.5pt;
    }
    .key-header {
      margin-bottom: 8px;
      text-decoration: underline;
      color: #0f172a;
      font-size: 12.5pt;
    }
    .steps-list {
      line-height: 1.6;
    }
    .step-row {
      margin-bottom: 6px;
    }
    .step-row span {
      font-weight: bold;
      color: #0369a1;
    }
    .key-final-answer {
      margin-top: 10px;
      font-size: 13pt;
      font-weight: bold;
      color: #b91c1c;
    }
    .encouragement-footer {
      text-align: center;
      margin-top: 32px;
      padding-top: 14px;
      border-top: 1px dashed #cbd5e1;
      font-style: italic;
      font-size: 12pt;
      color: #4b5563;
    }
  `;
}

export function generateMathSolutionBodyHtml(solution: MathSolution): string {
  // Tự động phân tích và sinh sơ đồ đoạn thẳng chuẩn sư phạm cho từng dạng bài toán
  const resolvedDiagramSvg = getPedagogicalDiagramSvg(
    (solution.recognizedProblemText || '') + ' ' + (solution.problemTitle || ''),
    (solution.steps || []).map((s) => (s?.title || '') + ' ' + (s?.explanation || '')).join(' '),
    solution.diagramSvg || (solution as any).svgDiagram || ''
  );

  const givenAndTargetHtml = solution.givenAndTarget
    ? `
      <div style="margin-bottom: 12px; font-size: 12pt; background: #f8fafc; padding: 10px; border-radius: 4px;">
        <div><strong>Tóm tắt:</strong></div>
        <div style="margin-left: 10px;">
          ${(solution.givenAndTarget.given || []).map((g) => `<div>- ${renderLatexToHtml(g)}</div>`).join('')}
          <div>- Cần tìm: ${renderLatexToHtml(solution.givenAndTarget.toFind)}</div>
        </div>
      </div>
    `
    : '';

  const cleanedCurriculum = solution.curriculum && !/bgd|bộ\s*gd/i.test(solution.curriculum)
    ? solution.curriculum
    : '';
  const headerMeta = [solution.gradeLevel, cleanedCurriculum, solution.topic].filter(Boolean).join(' • ');

  const cleanedMethodName = solution.methodName
    ? solution.methodName
        .replace(/chuẩn\s+phương\s+pháp\s+(?:bộ\s+gd\s*&?\s*đt|bgd\s*&?\s*đt)/gi, '')
        .replace(/phương\s+pháp\s+chuẩn\s+(?:bộ\s+gd\s*&?\s*đt|bgd\s*&?\s*đt)/gi, 'Phương pháp Sư phạm chuẩn')
        .replace(/(?:bộ\s+gd\s*&?\s*đt|bgd\s*&?\s*đt)/gi, '')
        .trim()
    : '';

  const methodHtml = cleanedMethodName || solution.coreFormula
    ? `
      <div style="margin-bottom: 16px; font-size: 12pt;">
        ${cleanedMethodName ? `<div><strong>Phương pháp:</strong> ${renderLatexToHtml(cleanedMethodName)}</div>` : ''}
        ${solution.coreFormula ? `<div><strong>Công thức:</strong> ${renderLatexToHtml(solution.coreFormula)}</div>` : ''}
      </div>
    `
    : '';

  return `
    <div class="print-wrapper" style="color: #000; font-family: 'Times New Roman', Times, serif;">
      <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 20px;">
        <div style="font-weight: bold; color: #d97706;">CLB TOÁN HỌC THẦY THẮNG</div>
        <div style="color: #1e3a8a;">Hotline / Zalo: 0977.603.603</div>
      </div>

      <div style="text-align: center; margin-bottom: 24px;">
        <div style="font-size: 11pt; text-transform: uppercase; color: #4b5563; margin-bottom: 6px;">
          ${headerMeta}
        </div>
        <div style="font-size: 16pt; font-weight: bold; color: #1e3a8a;">HƯỚNG DẪN GIẢI CHI TIẾT</div>
      </div>

      <div style="font-size: 13pt; margin-bottom: 16px; line-height: 1.5;">
        <strong>${solution.problemTitle || 'Bài 1'}.</strong> ${renderLatexToHtml(solution.recognizedProblemText)}
      </div>

      ${givenAndTargetHtml}
      ${methodHtml}

      <div style="font-size: 15pt; font-weight: bold; color: #b91c1c; margin: 14px 0 12px 0; text-align: center; text-transform: uppercase; letter-spacing: 0.5px;">
        BÀI GIẢI
      </div>
      
      <div style="font-size: 13pt; line-height: 1.6; margin-bottom: 20px;">
        ${resolvedDiagramSvg && !(solution.steps || []).some((s) => s.diagramSvg)
          ? `<div style="text-align: center; margin: 12px 0;">${resolvedDiagramSvg}</div>`
          : ''}
        ${(solution.steps || [])
          .map((step) => {
            const isDiagramStep = (step.title || '').toLowerCase().includes('sơ đồ') ||
              (step.explanation || '').toLowerCase().includes('sơ đồ') ||
              !!step.diagramSvg;
            const rawDiagram = isDiagramStep ? (resolvedDiagramSvg || step.diagramSvg || '') : (step.diagramSvg || '');
            const diagramToRender = rawDiagram ? cleanRatioTapeDiagramSvg(rawDiagram, solution.recognizedProblemText || '') : '';
            return `
              <div style="margin-bottom: 10px;">
                ${(step.explanation || step.title) ? `<div style="font-weight: 500;">${renderLatexToHtml(step.explanation || step.title)}</div>` : ''}
                ${diagramToRender ? `<div style="text-align: center; margin: 10px 0;">${diagramToRender}</div>` : ''}
                ${step.mathLatex ? `<div style="margin: 4px 0; padding-left: 32px; font-weight: 600; color: #0f172a;">${renderLatexToHtml(step.mathLatex)}</div>` : ''}
              </div>
            `;
          })
          .join('')}
        
        <div style="font-weight: bold; margin-top: 18px; text-align: right; color: #b91c1c; font-size: 13.5pt;">
          Đáp số: ${renderLatexToHtml(solution.finalAnswer)}
        </div>
      </div>

      ${solution.verificationMethod ? `
        <div style="margin-top: 20px; font-size: 12pt; border-top: 1px dashed #ccc; padding-top: 12px; color: #4b5563;">
          <strong>* Kiểm tra lại:</strong> ${renderLatexToHtml(solution.verificationMethod)}
        </div>
      ` : ''}

      <div style="text-align: center; margin-top: 30px; font-size: 11pt; color: #6b7280; border-top: 1px solid #e2e8f0; padding-top: 10px;">
        Học Toán Cùng Thầy Thắng • Hotline/Zalo: 0977.603.603 • Rèn Kỹ Năng & Tư Duy Giải Toán Tiểu Học
      </div>
    </div>
  `;
}

export function generateMathSolutionPrintHtml(solution: MathSolution): string {
  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>ToanThayThang_${sanitizeFileName(solution.problemTitle || 'Bai_Giai')}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>
        ${getSharedPrintStyles()}
      </style>
    </head>
    <body>
      ${generateMathSolutionBodyHtml(solution)}
    </body>
    </html>
  `;
}

export function printMathSolutionDirect(solution: MathSolution): boolean {
  try {
    const htmlContent = generateMathSolutionPrintHtml(solution);
    return printHtmlViaHiddenIframe(htmlContent);
  } catch (err) {
    console.error('Direct print failed:', err);
    window.print();
    return false;
  }
}

export async function exportMathSolutionToPdf(
  solution: MathSolution,
  refOrProgress?: HTMLElement | null | ((status: string) => void),
  onProgressParam?: (status: string) => void
): Promise<boolean> {
  let solutionElementRef: HTMLElement | null = null;
  let onProgress = onProgressParam;
  if (refOrProgress instanceof HTMLElement) {
    solutionElementRef = refOrProgress;
  } else if (typeof refOrProgress === 'function') {
    onProgress = refOrProgress;
  }

  const fileName = `ToanThayThang_BaiGiai_${sanitizeFileName(solution.problemTitle || solution.topic || 'Chi_Tiet')}.pdf`;

  if (onProgress) onProgress('Đang chuẩn bị trang in chuẩn A4...');

  // Tạo DOM element chuẩn A4 tại tọa độ (0, 0) ẩn dưới tầng z-index để canvas chụp chính xác, không bị trống
  const container = document.createElement('div');
  container.id = 'math-solution-pdf-export-temp';
  container.style.position = 'fixed';
  container.style.left = '0';
  container.style.top = '0';
  container.style.width = '794px';
  container.style.maxWidth = '794px';
  container.style.backgroundColor = '#ffffff';
  container.style.zIndex = '-99999';
  container.style.pointerEvents = 'none';
  container.style.opacity = '1';
  container.style.visibility = 'visible';
  container.innerHTML = `<style>${getSharedPrintStyles()}</style>${generateMathSolutionBodyHtml(solution)}`;

  document.body.appendChild(container);

  try {
    if (onProgress) onProgress('Đang xử lý hình ảnh & công thức KaTeX...');
    // Chờ 300ms cho font chữ và KaTeX layout ổn định hoàn toàn
    await new Promise((resolve) => setTimeout(resolve, 300));

    const success = await exportElementToPdf(container, fileName, onProgress);
    if (success) return true;
  } catch (err) {
    console.warn('Container canvas PDF export failed, trying element ref if available:', err);
    if (solutionElementRef) {
      try {
        const refSuccess = await exportElementToPdf(solutionElementRef, fileName, onProgress);
        if (refSuccess) return true;
      } catch (refErr) {
        console.warn('Element ref export also failed:', refErr);
      }
    }
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }

  // Fallback nếu trình duyệt chặn canvas
  if (onProgress) onProgress('Đang mở trang in / lưu PDF...');
  printMathSolutionDirect(solution);
  return true;
}


export function generateQuizPrintHtml(quiz: any): string {
  const styles = getSharedPrintStyles();
  const safeTitle = (quiz.testTitle || 'PHIẾU BÀI TẬP / KIỂM TRA').toUpperCase();
  const safeTopic = quiz.topic || 'Kiểm tra năng lực';
  const safeGrade = quiz.gradeLevel || '';
  const todayStr = new Date().toLocaleDateString('vi-VN');

  const html = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>${safeTitle}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css" crossorigin="anonymous">
      <style>
        ${styles}
        /* Phông chữ toán học và khoảng cách chuẩn sư phạm */
        .header-table { width: 100%; border-collapse: collapse; margin-bottom: 5mm; }
        .header-table td { vertical-align: top; padding: 2mm 0; border: none; }
        .title-school { font-weight: bold; font-size: 11pt; text-align: left; text-transform: uppercase; }
        .title-main { font-weight: bold; font-size: 16pt; text-align: center; text-transform: uppercase; padding-top: 2mm; }
        .title-sub { font-style: italic; font-size: 12pt; text-align: center; }
        .meta-col { font-size: 12pt; border-bottom: 1px dotted #888; display: inline-block; width: 100%; }
        .problem { margin-bottom: 10mm; page-break-inside: avoid; }
        .problem-options { margin-top: 3mm; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
        .problem-option { font-size: 13pt; }
      </style>
    </head>
    <body>
      <div class="print-page-wrapper">
        <table class="header-table">
          <tr>
            <td style="width: 40%;">
              <div class="title-school">TRƯỜNG / LỚP HỌC ....................</div>
              <div style="font-size: 11pt; font-weight: bold;">Lớp: ${safeGrade}</div>
            </td>
            <td style="width: 60%; text-align: right;">
              <div class="title-school">ĐIỂM: ................. / 100</div>
              <div style="font-size: 11pt; font-style: italic;">Thời gian: ${quiz.durationMinutes || 10} phút</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="title-main">${safeTitle}</div>
              <div class="title-sub">Chủ đề: ${safeTopic} - Ngày thi: ${todayStr}</div>
            </td>
          </tr>
        </table>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 8mm;">
          <tr>
            <td style="width: 60%; padding-right: 5mm;"><span class="meta-col">Họ và tên: ................................................................</span></td>
            <td style="width: 40%;"><span class="meta-col">Phòng thi / Lớp: .........................</span></td>
          </tr>
        </table>

        <div class="problems-container">
          ${quiz.questions.map((q, idx) => `
            <div class="problem">
              <p><b>Câu ${idx + 1} (${q.points || 25} điểm):</b> ${renderLatexToHtml(q.question)}</p>
              <div class="problem-options">
                ${q.options.map(opt => `
                  <div class="problem-option"><span style="display:inline-block; width:15px; height:15px; border:1px solid #000; border-radius:50%; margin-right:5px; vertical-align:middle;"></span> ${renderLatexToHtml(opt)}</div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </body>
    </html>
  `;
  return html;
}

export function printQuizDirect(quiz: any): boolean {
  try {
    const htmlContent = generateQuizPrintHtml(quiz);
    return printHtmlViaHiddenIframe(htmlContent);
  } catch (error) {
    console.error('Direct print failed:', error);
    window.print();
    return true;
  }
}

/**
 * Generate clean HTML body for Exam Paper & Scoring Rubric matching Personalized Homework standard
 */
export function generateExamBodyHtml(
  examInput: ExamStructure,
  mode: 'student' | 'teacher' | 'both' = 'student',
  options?: { includeSolutionsInQuestions?: boolean }
): string {
  const exam = enrichExamWithDiagrams(examInput);
  // Đảm bảo exam.questions luôn là mảng, kể cả khi đề thi được tổ chức theo sections
  if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
    if (Array.isArray((exam as any).sections)) {
      exam.questions = (exam as any).sections.flatMap((s: any) =>
        (s.questions || []).map((q: any) => ({
          ...q,
          section: q.section || (s.title && s.title.includes('Trắc nghiệm') ? 'Trắc nghiệm' : s.title && s.title.includes('Tự luận') ? 'Tự luận' : s.title)
        }))
      );
    } else {
      exam.questions = [];
    }
  }

  const includeStudent = mode === 'student' || mode === 'both';
  const includeTeacher = mode === 'teacher' || mode === 'both';
  const includeSolutionsInQuestions = options?.includeSolutionsInQuestions ?? (mode === 'both');

  const mcQuestions = (exam.questions || []).filter((q) => q.section === 'Trắc nghiệm');
  const essayQuestions = (exam.questions || []).filter((q) => q.section === 'Tự luận');

  const renderPdfSolutionBox = (q: ExamQuestion): string => {
    const isMc = Array.isArray(q.options) && q.options.length > 0;
    const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [];

    return `
      <div class="solution-box" style="margin-top: 8px; padding: 8px 12px; background-color: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; color: #064e3b; font-size: 11pt; page-break-inside: avoid; break-inside: avoid;">
        <div style="font-weight: bold; color: #047857; margin-bottom: 4px; display: flex; justify-content: space-between; align-items: baseline;">
          <span>✔ ${isMc ? 'Đáp án đúng:' : 'Đáp án & Kết quả:'} <strong>${renderLatexToHtml(q.correctAnswer || '')}</strong></span>
          ${q.points ? `<span style="font-size: 10pt; color: #059669; font-weight: bold;">THANG ĐIỂM: ${q.points}Đ</span>` : ''}
        </div>
        ${steps.length > 0 ? `
          <div style="margin-top: 4px;">
            <div style="font-weight: bold; color: #047857; font-size: 10.5pt; margin-bottom: 2px;">💡 LỜI GIẢI & CÁC BƯỚC CHI TIẾT:</div>
            <div style="padding-left: 6px;">
              ${steps.filter((step) => step && step.trim()).map((step) => `<div class="solution-step" style="margin-bottom: 3px; font-size: 10.5pt; color: #064e3b; white-space: pre-wrap; page-break-inside: avoid; break-inside: avoid;">• ${renderLatexToHtml(step)}</div>`).join('')}
            </div>
          </div>
        ` : q.explanation ? `
          <div style="margin-top: 4px; font-size: 10.5pt;">
            <span style="font-weight: bold; color: #047857;">💡 Lời giải chi tiết: </span>
            <span style="color: #064e3b;">${renderLatexToHtml(q.explanation)}</span>
          </div>
        ` : ''}
        ${q.correctAnswer ? `
          <div style="margin-top: 6px; font-weight: bold; color: #047857; font-size: 10.5pt;">
            🎯 Đáp số chính xác: ${renderLatexToHtml(q.correctAnswer)}
          </div>
        ` : ''}
      </div>
    `;
  };

  let html = '';

  if (includeStudent) {
    // 1. Student Exam Header
    html += `
      <div class="print-page-wrapper">
        <div class="header-top">
          <div class="header-left">CLB TOÁN THẦY THẮNG - 0977.603.603</div>
          <div style="font-size: 11pt; font-weight: bold; color: #1e3a8a;">ĐỒNG HÀNH CÙNG CON</div>
        </div>

        <div class="title-section">
          <div class="title-school">${renderLatexToHtml(exam.schoolName || 'TRƯỜNG TIỂU HỌC & THCS')}</div>
          <div class="title-main">${renderLatexToHtml((exam.examTitle || 'ĐỀ KIỂM TRA ĐỊNH KỲ').toUpperCase())}</div>
          <div class="title-topic">
            Năm học: ${exam.academicYear || '2025 - 2026'} • Môn: TOÁN - ${exam.gradeLevel} • Thời gian: ${exam.durationMinutes || 45} phút
          </div>
        </div>

        <!-- Student Info Box & Mã Đề -->
        <div class="meta-box" style="margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #93c5fd; padding-bottom: 6px; margin-bottom: 8px;">
            <div style="font-size: 12pt;">Họ và tên: <strong>................................................................</strong></div>
            <div style="font-size: 12pt;">Lớp: <strong>....................</strong> <strong style="margin-left: 10px;">SBD:</strong> <strong>....................</strong></div>
            <div style="background: #1e3a8a; color: #ffffff; padding: 2px 10px; border-radius: 4px; font-weight: bold; font-size: 11pt;">
              MÃ ĐỀ: ${exam.examCode || 'Đề 01'}
            </div>
          </div>
          <div style="display: flex; gap: 12px; margin-top: 6px;">
            <div style="width: 120px; border: 1.5px solid #0056b3; border-radius: 4px; text-align: center; padding: 4px; background: #ffffff;">
              <div style="font-size: 10pt; font-weight: bold; color: #0056b3;">ĐIỂM SỐ</div>
              <div style="font-size: 16pt; font-weight: bold; color: #94a3b8; height: 32px; line-height: 32px;">/ 10</div>
            </div>
            <div style="flex: 1; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 4px 8px; font-size: 10.5pt; background: #ffffff;">
              <div style="font-weight: bold; color: #475569; margin-bottom: 2px;">LỜI PHÊ CỦA THẦY/CÔ GIÁO:</div>
              <div style="color: #94a3b8; font-style: italic;">........................................................................................................................</div>
            </div>
          </div>
        </div>

        ${
          exam.instructions && exam.instructions.length > 0
            ? `<div class="teacher-note-box" style="margin-bottom: 16px; font-size: 11.5pt;">
                <strong>* Lưu ý:</strong> ${exam.instructions.join(' ')}
               </div>`
            : ''
        }

        <!-- Questions Rendering: Stations vs Traditional Parts -->
        ${(() => {
          const isStationExam = (exam.questions || []).some(
            (q) => q.section && q.section !== 'Trắc nghiệm' && q.section !== 'Tự luận'
          );

          if (!isStationExam) {
            // Traditional format
            return `
              ${
                mcQuestions.length > 0
                  ? `
                  <div class="section-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; border-bottom: 1.5px solid #0056b3; padding-bottom: 4px; margin-top: 14px; margin-bottom: 12px; page-break-after: avoid; break-after: avoid;">
                    PHẦN I. TRẮC NGHIỆM (${exam.structureSummary?.multipleChoicePoints || 3.0} ĐIỂM) - <em>Khoanh tròn vào chữ cái đặt trước câu trả lời đúng</em>
                  </div>
                  <div class="problems-container">
                    ${mcQuestions
                      .map((q) => {
                        const maxOptLen = Math.max(...(q.options || []).map((o) => o.length));
                        const gridCols = maxOptLen < 16 && q.options.length === 4 ? 'repeat(4, 1fr)' : maxOptLen < 35 && q.options.length === 4 ? 'repeat(2, 1fr)' : '1fr';
                        return `
                          <div class="problem-card" style="margin-bottom: 14px; page-break-inside: avoid; break-inside: avoid;">
                            <div class="problem-question" style="margin-bottom: 6px;">
                              <strong>${q.questionLabel || `Câu ${q.questionNumber}`} (${q.points} điểm):</strong> ${renderLatexToHtml(q.question)}
                            </div>
                            ${q.svgDiagram ? `<div class="problem-diagram" style="text-align: center; margin: 8px 0 10px 0;">${q.svgDiagram}</div>` : ''}
                            <div style="display: grid; grid-template-columns: ${gridCols}; gap: 8px; margin-left: 12px; font-size: 12.5pt;">
                              ${(q.options || []).map((opt) => `<div>${renderLatexToHtml(opt)}</div>`).join('')}
                            </div>
                            ${includeSolutionsInQuestions ? renderPdfSolutionBox(q) : ''}
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  `
                  : ''
              }

              ${
                essayQuestions.length > 0
                  ? `
                  <div class="section-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; border-bottom: 1.5px solid #0056b3; padding-bottom: 4px; margin-top: 20px; margin-bottom: 12px; page-break-after: avoid; break-after: avoid;">
                    PHẦN II. TỰ LUẬN (${exam.structureSummary?.essayPoints || 7.0} ĐIỂM) - <em>Trình bày chi tiết các bước giải</em>
                  </div>
                  <div class="problems-container">
                    ${essayQuestions
                      .map((q) => {
                        const lineCount = q.workingLines || 6;
                        return `
                          <div class="problem-card" style="margin-bottom: 18px; page-break-inside: avoid; break-inside: avoid;">
                            <div class="problem-question" style="margin-bottom: 4px;">
                              <strong>${q.questionLabel || `Bài ${q.questionNumber}`} (${q.points} điểm):</strong> ${renderLatexToHtml(q.question)}
                            </div>
                            ${q.svgDiagram ? `<div class="problem-diagram" style="text-align: center; margin: 8px 0 10px 0;">${q.svgDiagram}</div>` : ''}
                            ${
                              includeSolutionsInQuestions
                                ? renderPdfSolutionBox(q)
                                : `
                                <div style="font-style: italic; font-size: 11pt; color: #64748b; margin-top: 4px;">Bài làm:</div>
                                <div class="lined-area" style="margin-top: 6px; margin-bottom: 12px;">
                                  ${Array.from({ length: lineCount })
                                    .map(() => `<div class="dotted-line"></div>`)
                                    .join('')}
                                </div>
                                `
                            }
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  `
                  : ''
              }
            `;
          }

          // Station-based or Custom Section Format
          const stationMap = new Map<string, ExamQuestion[]>();
          const stationOrder: string[] = [];

          if (Array.isArray(exam.customSections)) {
            exam.customSections.forEach((cs) => {
              if (!stationOrder.includes(cs.name)) {
                stationOrder.push(cs.name);
                stationMap.set(cs.name, []);
              }
            });
          }

          (exam.questions || []).forEach((q) => {
            const sec = q.section || 'Nội dung bài tập';
            if (!stationMap.has(sec)) {
              stationOrder.push(sec);
              stationMap.set(sec, []);
            }
            stationMap.get(sec)!.push(q);
          });

          return stationOrder
            .filter((name) => (stationMap.get(name)?.length || 0) > 0)
            .map((name) => {
              const qs = stationMap.get(name) || [];
              const customDef = exam.customSections?.find(
                (cs) => cs.name.toLowerCase().trim() === name.toLowerCase().trim()
              );
              const points = Math.round(qs.reduce((s, item) => s + (Number(item.points) || 0), 0) * 10) / 10;

              return `
                <div class="station-block" style="margin-top: 20px; margin-bottom: 14px;">
                  <div class="station-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 4px; display: flex; justify-content: space-between; align-items: baseline; page-break-after: avoid; break-after: avoid;">
                    <div>
                      <span>${renderLatexToHtml(name)}</span>
                      ${customDef?.subtitle ? `<span style="font-size: 11pt; font-style: italic; font-weight: normal; color: #475569; margin-left: 8px;">(${renderLatexToHtml(customDef.subtitle)})</span>` : ''}
                    </div>
                    <span style="font-size: 11.5pt; color: #1e3a8a;">${points > 0 ? `(${points} ĐIỂM)` : ''}</span>
                  </div>
                  <div class="problems-container" style="margin-top: 10px;">
                    ${qs
                      .map((q) => {
                        const isMc = Array.isArray(q.options) && q.options.length > 0;
                        const lineCount = q.workingLines !== undefined ? q.workingLines : (isMc ? 0 : 5);
                        const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);

                        return `
                          <div class="problem-card" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div class="problem-question" style="margin-bottom: 4px;">
                              <strong>${label} (${q.points} điểm):</strong> ${renderLatexToHtml(q.question)}
                            </div>
                            ${q.svgDiagram ? `<div class="problem-diagram" style="text-align: center; margin: 8px 0 10px 0;">${q.svgDiagram}</div>` : ''}
                            ${
                              isMc
                                ? `
                                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-left: 12px; margin-top: 6px; font-size: 12pt;">
                                  ${(q.options || []).map((opt) => `<div>${renderLatexToHtml(opt)}</div>`).join('')}
                                </div>
                                `
                                : ''
                            }
                            ${
                              includeSolutionsInQuestions
                                ? renderPdfSolutionBox(q)
                                : lineCount > 0
                                  ? `
                                  <div style="font-style: italic; font-size: 10.5pt; color: #64748b; margin-top: 4px;">Bài làm:</div>
                                  <div class="lined-area" style="margin-top: 4px; margin-bottom: 10px;">
                                    ${Array.from({ length: lineCount })
                                      .map(() => `<div class="dotted-line"></div>`)
                                      .join('')}
                                  </div>
                                  `
                                  : ''
                            }
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('');
        })()}

        <div style="text-align: center; margin-top: 20px; margin-bottom: 12px; page-break-inside: avoid;">
          <div style="font-weight: bold; font-style: italic; font-size: 11pt;">--- HẾT ---</div>
          <div style="font-size: 10pt; color: #64748b;">(Cán bộ coi thi không giải thích gì thêm)</div>
        </div>
      </div>
    `;
  }

  if (includeTeacher) {
    if (includeStudent) {
      html += `<div class="page-break" style="page-break-before: always; break-before: page; margin-top: 24px; padding-top: 24px;"></div>`;
    }

    html += `
      <div class="print-page-wrapper">
        <div class="header-top">
          <div class="header-left">CLB TOÁN THẦY THẮNG - 0977.603.603</div>
          <div style="font-size: 11pt; font-weight: bold; color: #b91c1c;">HƯỚNG DẪN CHẤM & ĐÁP ÁN</div>
        </div>

        <div class="title-section">
          <div class="title-school">${renderLatexToHtml(exam.schoolName || 'TRƯỜNG TIỂU HỌC & THCS')}</div>
          <div class="title-main">ĐÁP ÁN & HƯỚNG DẪN CHẤM CHI TIẾT</div>
          <div class="title-topic">
            ${renderLatexToHtml(exam.examTitle)} • MÃ ĐỀ: ${exam.examCode || 'Đề 01'} • Môn: TOÁN - ${exam.gradeLevel}
          </div>
        </div>

        <!-- Teacher Answer Key: Stations vs Traditional Parts -->
        ${(() => {
          const isStationExam = (exam.questions || []).some(
            (q) => q.section && q.section !== 'Trắc nghiệm' && q.section !== 'Tự luận'
          );

          if (!isStationExam) {
            return `
              ${
                mcQuestions.length > 0
                  ? `
                  <div class="section-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; margin-bottom: 8px; page-break-after: avoid; break-after: avoid;">
                    I. BẢNG ĐÁP ÁN PHẦN TRẮC NGHIỆM
                  </div>
                  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12pt; page-break-inside: avoid; break-inside: avoid;">
                    <thead>
                      <tr style="background-color: #f1f5f9;">
                        <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 20%;">Câu</th>
                        ${mcQuestions.map((q) => `<th style="border: 1px solid #0056b3; padding: 6px; text-align: center;">${q.questionLabel || `Câu ${q.questionNumber}`}</th>`).join('')}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style="border: 1px solid #0056b3; padding: 6px; text-align: center; font-weight: bold;">Đáp án</td>
                        ${mcQuestions.map((q) => `<td style="border: 1px solid #0056b3; padding: 6px; text-align: center; font-weight: bold; color: #b91c1c; font-size: 13pt;">${q.correctAnswer || 'A'}</td>`).join('')}
                      </tr>
                      <tr>
                        <td style="border: 1px solid #0056b3; padding: 6px; text-align: center; font-weight: bold;">Điểm</td>
                        ${mcQuestions.map((q) => `<td style="border: 1px solid #0056b3; padding: 6px; text-align: center;">${q.points}đ</td>`).join('')}
                      </tr>
                    </tbody>
                  </table>
                  `
                  : ''
              }

              ${
                essayQuestions.length > 0
                  ? `
                  <div class="section-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; margin-top: 16px; margin-bottom: 8px; page-break-after: avoid; break-after: avoid;">
                    II. HƯỚNG DẪN CHẤM CHI TIẾT PHẦN TỰ LUẬN
                  </div>
                  <div class="problems-container">
                    ${essayQuestions
                      .map((q) => {
                        const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [q.correctAnswer || ''];
                        return `
                          <div class="problem-card" style="margin-bottom: 18px; page-break-inside: avoid; break-inside: avoid;">
                            <div class="problem-question" style="margin-bottom: 8px;">
                              <strong>${q.questionLabel || `Bài ${q.questionNumber}`} (${q.points} điểm):</strong> ${renderLatexToHtml(q.question)}
                            </div>
                            ${q.svgDiagram ? `<div class="problem-diagram" style="text-align: center; margin: 6px 0 8px 0;">${q.svgDiagram}</div>` : ''}
                            <div class="solution-box" style="margin-top: 6px; page-break-inside: avoid; break-inside: avoid;">
                              <div class="solution-header">Các bước giải chi tiết:</div>
                              <div class="steps-list">
                                ${steps.filter((s) => s && s.trim()).map((s, sIdx) => `<div class="step-row" style="white-space: pre-wrap; margin-bottom: 4px; page-break-inside: avoid; break-inside: avoid;"><span>Bước ${sIdx + 1}:</span> ${renderLatexToHtml(s)}</div>`).join('')}
                              </div>
                              <div class="final-answer-line" style="margin-top: 10px;">
                                Đáp số: ${renderLatexToHtml(q.correctAnswer)}
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  `
                  : ''
              }
            `;
          }

          // Station-based Teacher Answer Key
          const stationMap = new Map<string, ExamQuestion[]>();
          const stationOrder: string[] = [];

          if (Array.isArray(exam.customSections)) {
            exam.customSections.forEach((cs) => {
              if (!stationOrder.includes(cs.name)) {
                stationOrder.push(cs.name);
                stationMap.set(cs.name, []);
              }
            });
          }

          (exam.questions || []).forEach((q) => {
            const sec = q.section || 'Nội dung bài tập';
            if (!stationMap.has(sec)) {
              stationOrder.push(sec);
              stationMap.set(sec, []);
            }
            stationMap.get(sec)!.push(q);
          });

          return stationOrder
            .filter((name) => (stationMap.get(name)?.length || 0) > 0)
            .map((name) => {
              const qs = stationMap.get(name) || [];
              const customDef = exam.customSections?.find(
                (cs) => cs.name.toLowerCase().trim() === name.toLowerCase().trim()
              );
              const points = Math.round(qs.reduce((s, item) => s + (Number(item.points) || 0), 0) * 10) / 10;

              return `
                <div class="station-block" style="margin-top: 20px; margin-bottom: 16px;">
                  <div class="station-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 4px; display: flex; justify-content: space-between; page-break-after: avoid; break-after: avoid;">
                    <div>
                      <span>ĐÁP ÁN: ${renderLatexToHtml(name)}</span>
                      ${customDef?.subtitle ? `<span style="font-size: 11pt; font-style: italic; font-weight: normal; color: #475569; margin-left: 8px;">(${renderLatexToHtml(customDef.subtitle)})</span>` : ''}
                    </div>
                    <span style="font-size: 11.5pt; color: #1e3a8a;">${points > 0 ? `(${points} ĐIỂM)` : ''}</span>
                  </div>
                  <div class="problems-container" style="margin-top: 10px;">
                    ${qs
                      .map((q) => {
                        const isMc = Array.isArray(q.options) && q.options.length > 0;
                        const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);
                        const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [q.correctAnswer || ''];

                        return `
                          <div class="problem-card" style="margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid;">
                            <div class="problem-question" style="margin-bottom: 6px;">
                              <strong>${label} (${q.points} điểm):</strong> ${renderLatexToHtml(q.question)}
                            </div>
                            ${q.svgDiagram ? `<div class="problem-diagram" style="text-align: center; margin: 6px 0 8px 0;">${q.svgDiagram}</div>` : ''}
                            <div class="solution-box" style="margin-top: 6px; page-break-inside: avoid; break-inside: avoid;">
                              <div class="solution-header">
                                ${isMc ? `Đáp án trắc nghiệm: <strong style="color: #b91c1c; font-size: 13pt;">${q.correctAnswer}</strong>` : 'Lời giải chi tiết & Biểu điểm:'}
                              </div>
                              <div class="steps-list" style="margin-top: 4px;">
                                ${steps.filter((s) => s && s.trim()).map((s) => `<div class="step-row" style="white-space: pre-wrap; margin-bottom: 4px; page-break-inside: avoid; break-inside: avoid;"><span>•</span> ${renderLatexToHtml(s)}</div>`).join('')}
                              </div>
                              <div class="final-answer-line" style="margin-top: 8px;">
                                <strong>Đáp số chính xác:</strong> ${renderLatexToHtml(q.correctAnswer)}
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('');
        })()}

        ${
          exam.matrix && exam.matrix.length > 0
            ? `
            <div class="section-header" style="font-size: 13pt; font-weight: bold; text-transform: uppercase; color: #0056b3; margin-top: 20px; margin-bottom: 8px; page-break-after: avoid; break-after: avoid;">
              III. MA TRẬN ĐỀ THI
            </div>
            <table class="matrix-table" style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11.5pt; page-break-inside: avoid; break-inside: avoid;">
              <thead>
                <tr style="background-color: #f1f5f9;">
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: left; width: 30%;">Chủ đề / Dạng toán</th>
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 14%;">Nhận biết</th>
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 14%;">Thông hiểu</th>
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 14%;">Vận dụng</th>
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 14%;">Vận dụng cao</th>
                  <th style="border: 1px solid #0056b3; padding: 6px; text-align: center; width: 14%;">Tổng điểm</th>
                </tr>
              </thead>
              <tbody>
                ${exam.matrix
                  .map(
                    (m) => `
                  <tr>
                    <td style="border: 1px solid #cbd5e1; padding: 6px;"><strong>${renderLatexToHtml(m.topic)}</strong></td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${m.recognitionPoints || 0}đ</td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${m.understandingPoints || 0}đ</td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${m.applicationPoints || 0}đ</td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${m.advancedPoints || 0}đ</td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-weight: bold;">${m.totalPoints || 0}đ</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
            `
            : ''
        }
      </div>
    `;
  }

  return html;
}

export function generateExamPrintHtml(
  exam: ExamStructure,
  mode: 'student' | 'teacher' | 'both' = 'student',
  options?: { includeSolutionsInQuestions?: boolean }
): string {
  const isStudent = mode === 'student';
  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>${isStudent ? exam.examTitle : 'Đáp Án & Hướng Dẫn Chấm'} - ${exam.gradeLevel}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>
        ${getSharedPrintStyles()}
      </style>
    </head>
    <body>
      ${generateExamBodyHtml(exam, mode, options)}
    </body>
    </html>
  `;
}

export function printExamDirect(
  exam: ExamStructure,
  mode: 'student' | 'teacher' | 'both' = 'student',
  options?: { includeSolutionsInQuestions?: boolean }
): boolean {
  try {
    const htmlContent = generateExamPrintHtml(exam, mode, options);
    return printHtmlViaHiddenIframe(htmlContent);
  } catch (error) {
    console.error('Direct print failed:', error);
    window.print();
    return true;
  }
}

/**
 * Export Exam Paper & Scoring Rubric to PDF (Standard A4 Format matching BTVN)
 */
export async function exportExamToPdf(
  exam: ExamStructure,
  refOrProgress?: HTMLElement | null | ((status: string) => void) | string,
  progressOrMode?: ((status: string) => void) | 'student' | 'teacher' | 'both',
  modeOrOptions?: 'student' | 'teacher' | 'both' | { includeSolutionsInQuestions?: boolean },
  optionsParam?: { includeSolutionsInQuestions?: boolean }
): Promise<boolean> {
  let examElementRef: HTMLElement | null = null;
  let onProgress: ((status: string) => void) | undefined = undefined;
  let mode: 'student' | 'teacher' | 'both' = 'student';
  let options = optionsParam;

  if (refOrProgress instanceof HTMLElement) {
    examElementRef = refOrProgress;
  } else if (typeof refOrProgress === 'function') {
    onProgress = refOrProgress;
  }

  if (typeof progressOrMode === 'function') {
    onProgress = progressOrMode;
  } else if (progressOrMode === 'student' || progressOrMode === 'teacher' || progressOrMode === 'both') {
    mode = progressOrMode;
  }

  if (typeof modeOrOptions === 'string') {
    mode = modeOrOptions;
  } else if (typeof modeOrOptions === 'object' && modeOrOptions !== null) {
    options = modeOrOptions;
  }

  const includeSolutions = options?.includeSolutionsInQuestions ?? (mode === 'both');
  const modeName = mode === 'teacher'
    ? 'Dap_An'
    : includeSolutions
      ? 'De_Thi_Kem_Loi_Giai'
      : 'De_Thi';
  const examTitle = exam.examTitle || (exam as any).title || 'De_Thi';
  const examCode = exam.examCode || (exam as any).code || 'De01';
  const fileName = `${modeName}_${sanitizeFileName(examTitle)}_${sanitizeFileName(examCode)}.pdf`;

  if (onProgress) onProgress('Đang chuẩn bị đề thi chuẩn A4...');

  // Tạo DOM element chuẩn A4 tại tọa độ (0, 0) ẩn dưới tầng z-index để canvas chụp chính xác, không bị trống
  const container = document.createElement('div');
  container.id = 'exam-pdf-export-temp';
  container.style.position = 'fixed';
  container.style.left = '0';
  container.style.top = '0';
  container.style.width = '750px';
  container.style.maxWidth = '750px';
  container.style.backgroundColor = '#ffffff';
  container.style.zIndex = '-99999';
  container.style.pointerEvents = 'none';
  container.style.opacity = '1';
  container.style.visibility = 'visible';
  container.innerHTML = `<style>${getSharedPrintStyles()}</style>${generateExamBodyHtml(exam, mode, options)}`;

  document.body.appendChild(container);

  try {
    if (onProgress) onProgress('Đang xử lý định dạng & công thức KaTeX...');
    // Chờ 300ms cho font chữ và KaTeX layout ổn định hoàn toàn
    await new Promise((resolve) => setTimeout(resolve, 300));

    const success = await exportElementToPdf(container, fileName, onProgress);
    if (success) return true;
  } catch (err) {
    console.warn('Container canvas PDF failed, trying element ref if available:', err);
    if (examElementRef) {
      try {
        const refSuccess = await exportElementToPdf(examElementRef, fileName, onProgress);
        if (refSuccess) return true;
      } catch (refErr) {
        console.warn('Element ref export also failed:', refErr);
      }
    }
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }

  if (onProgress) onProgress('Đang mở trang in / lưu PDF chuẩn A4...');
  printExamDirect(exam, mode);
  return true;
}

/**
 * Guarantees a 4-page (or exact N-page) structured lesson plan matching sample documents.
 * If the lesson plan does not have explicit pages, it cleanly partitions sections into 4 stations:
 * - Trang 1: TRẠM 1: KHÁM PHÁ (Kiến thức trọng tâm & Ví dụ mẫu)
 * - Trang 2: TRẠM 2: MỞ KHOÁ & TRẠM 3: TĂNG TỐC (Dạng toán trọng tâm)
 * - Trang 3: TRẠM 4: CHINH PHỤC (Bài toán vận dụng cao)
 * - Trang 4: TRẠM 5: TỰ RÈN LUYỆN & THỬ THÁCH (Bài tập về nhà)
 */
export function ensureFourPageLessonPlan(plan: TeacherLessonPlan): TeacherLessonPlan {
  let pagesItemCount = 0;
  if (plan.pages && plan.pages.length > 0) {
    plan.pages.forEach((p) => {
      if (Array.isArray(p.sections)) {
        p.sections.forEach((s) => {
          if (Array.isArray(s.items)) pagesItemCount += s.items.length;
        });
      }
      if (Array.isArray((p as any).items)) pagesItemCount += (p as any).items.length;
    });
  }

  if (plan.pages && plan.pages.length > 0 && pagesItemCount > 0) {
    const totalCount = plan.pages.length;
    return {
      ...plan,
      totalPageCount: totalCount,
      pages: plan.pages.map((p, idx) => ({
        ...p,
        pageNumber: p.pageNumber || idx + 1,
        totalPageCount: totalCount,
      })),
    };
  }

  const allSections = plan.sections || [];
  const page1Sections: LessonPlanSection[] = [];
  const page2Sections: LessonPlanSection[] = [];
  const page3Sections: LessonPlanSection[] = [];
  const page4Sections: LessonPlanSection[] = [];

  const hasStationKeywords = allSections.some((s) => {
    const t = (s.title || '').toLowerCase();
    return t.includes('trạm') || t.includes('khám phá') || t.includes('chinh phục');
  });

  if (hasStationKeywords) {
    allSections.forEach((sec, idx) => {
      const t = (sec.title || '').toLowerCase();
      const id = (sec.id || '').toLowerCase();
      if (t.includes('trạm 1') || t.includes('khám phá') || t.includes('lý thuyết') || idx === 0) {
        page1Sections.push(sec);
      } else if (t.includes('trạm 2') || t.includes('mở khoá') || t.includes('trạm 3') || t.includes('tăng tốc')) {
        page2Sections.push(sec);
      } else if (t.includes('trạm 4') || t.includes('chinh phục') || (t.includes('trạm 5') && (id.includes('p3') || id.includes('part_1') || t.includes('phần 1')))) {
        page3Sections.push(sec);
      } else {
        page4Sections.push(sec);
      }
    });
  } else {
    allSections.forEach((sec, idx) => {
      if (idx === 0) {
        page1Sections.push(sec);
      } else if (idx === 1) {
        if (sec.items && sec.items.length > 3) {
          const mid = Math.ceil(sec.items.length / 2);
          page2Sections.push({ ...sec, items: sec.items.slice(0, mid) });
          page3Sections.push({
            ...sec,
            id: `${sec.id}_p3`,
            title: `${sec.title} (tiếp theo)`,
            items: sec.items.slice(mid),
          });
        } else {
          page2Sections.push(sec);
        }
      } else if (idx === 2) {
        if (page3Sections.length === 0) {
          page3Sections.push(sec);
        } else {
          page4Sections.push(sec);
        }
      } else {
        page4Sections.push(sec);
      }
    });
  }

  const pages: LessonPlanPage[] = [
    {
      id: 'page_1',
      pageNumber: 1,
      totalPageCount: 4,
      stationTitle: 'TRẠM 1: KHÁM PHÁ',
      stationColor: 'blue',
      subHeader: 'LÝ THUYẾT NỀN TẢNG & VÍ DỤ MẪU',
      sections: page1Sections,
    },
    {
      id: 'page_2',
      pageNumber: 2,
      totalPageCount: 4,
      stationTitle: 'TRẠM 2: MỞ KHOÁ & TRẠM 3: TĂNG TỐC',
      stationColor: 'orange',
      subHeader: 'LUYỆN TẬP CÁC DẠNG TOÁN TRỌNG TÂM',
      sections: page2Sections,
    },
    {
      id: 'page_3',
      pageNumber: 3,
      totalPageCount: 4,
      stationTitle: 'TRẠM 4: CHINH PHỤC',
      stationColor: 'teal',
      subHeader: 'BÀI TOÁN TỔNG HỢP VẬN DỤNG CAO',
      sections: page3Sections,
    },
    {
      id: 'page_4',
      pageNumber: 4,
      totalPageCount: 4,
      stationTitle: 'TRẠM 5: TỰ RÈN LUYỆN & THỬ THÁCH',
      stationColor: 'red',
      subHeader: 'BÀI TẬP VỀ NHÀ & PHÁT TRIỂN TƯ DUY',
      sections: page4Sections,
    },
  ];

  return {
    ...plan,
    totalPageCount: 4,
    pages,
  };
}

/**
 * Generates high-fidelity HTML for Teacher Lesson Plan
 * Supports 'teacher' mode (full theory, new numbers, detailed step-by-step solutions)
 * and 'student' mode (full theory, new numbers, clean compact layout without ruled lines)
 */
export function generateLessonPlanBodyHtml(
  rawPlan: TeacherLessonPlan,
  mode: 'teacher' | 'student' = 'teacher'
): string {
  const plan = ensureFourPageLessonPlan(rawPlan);
  const isTeacher = mode === 'teacher';

  const renderSolutionSteps = (steps: any[]): string => {
    if (!steps || steps.length === 0) return '';
    return `
      <div style="margin-top: 6px; padding: 6px 10px; background-color: #f0fdf4; border: 1.2px solid #86efac; border-radius: 6px; font-size: 10.5pt; color: #064e3b; page-break-inside: avoid; break-inside: avoid;">
        <div style="font-weight: bold; color: #047857; margin-bottom: 3px; font-size: 10pt;">
          💡 BÀI GIẢI CHI TIẾT (CHUẨN SƯ PHẠM ${plan.gradeLevel.toUpperCase()} - KHÔNG DÙNG ẨN X VƯỢT LỚP):
        </div>
        ${steps
          .map(
            (step, sIdx) => `
          <div style="margin-bottom: 4px; line-height: 1.45;">
            <div style="color: #064e3b;"><strong>Bước ${step.stepNumber || sIdx + 1}:</strong> ${renderLatexToHtml(step.explanation)}</div>
            ${step.mathLatex ? `<div style="margin-left: 12px; font-weight: bold; color: #047857;">${renderLatexToHtml(step.mathLatex)}</div>` : ''}
          </div>
        `
          )
          .join('')}
      </div>
    `;
  };

  // Student mode does NOT render ruled lines as requested
  const renderWorkingLines = (_count: number = 6): string => {
    return '';
  };

  const cleanTitle = (rawTitle: string): string => {
    if (!rawTitle) return '';
    return rawTitle
      .replace(/\s*\((?:GIỮ NGUYÊN|BẢO TOÀN|GIỮ NGUYÊN 100%|BẢO TOÀN 100%)[^)]*FILE MẪU[^)]*\)/gi, '')
      .replace(/\s*\((?:GIỮ NGUYÊN|BẢO TOÀN)[^)]*TÀI LIỆU[^)]*\)/gi, '')
      .replace(/\s*\((?:ĐÃ ĐỔI SỐ LIỆU|ĐÃ ĐỔI SỐ|ĐỔI SỐ MỚI|ĐỔI SỐ)[^)]*\)/gi, '')
      .replace(/\s*-\s*ĐÃ ĐỔI SỐ/gi, '')
      .replace(/\s*\(?(?:theo\s*)?chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt|gdpt\s*2018|gdpt)\)?/gi, '')
      .replace(/\s*[-–—]?\s*(?:theo\s*)?chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt)/gi, '')
      .replace(/\s*\(?(?:thời lượng:?\s*\d+\s*phút)\)?/gi, '')
      .trim();
  };

  const cleanCurriculum = (rawCurriculum?: string): string => {
    if (!rawCurriculum) return 'Chương trình GDPT';
    const cleaned = rawCurriculum
      .replace(/chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt)/gi, '')
      .replace(/\(\s*\)/g, '')
      .trim();
    return cleaned || 'Chương trình GDPT';
  };

  // STUDENT MODE: If plan has explicit page-by-page breakdown (e.g. exactly 4 pages matching sample file)
  if (!isTeacher && plan.pages && plan.pages.length > 0) {
    const totalPages = plan.pages.length;
    const clubName = plan.branding?.clubName || plan.schoolName || 'Câu lạc bộ toán đồng hành';
    const hotline = plan.branding?.hotline || '0977.603.603';
    const teacherName = plan.branding?.teacherContact || plan.teacherName || 'Thầy Đức Thắng - 0977.603.603';

    return `
      <div class="lesson-plan-multi-page-container">
        ${plan.pages
          .map((page, pIdx) => {
            const isFirstPage = page.pageNumber === 1 || pIdx === 0;
            const pageNum = page.pageNumber || pIdx + 1;
            const totalNum = page.totalPageCount || totalPages;

            // Station color themes
            const stationColor = page.stationColor || (pageNum === 1 ? 'blue' : pageNum === 2 ? 'orange' : pageNum === 3 ? 'teal' : 'red');
            const badgeBg =
              stationColor === 'blue'
                ? '#1e3a8a'
                : stationColor === 'orange'
                ? '#c2410c'
                : stationColor === 'teal'
                ? '#0f766e'
                : '#b91c1c';

            const hasSectionTheory = (page.sections || []).some(
              (s) => s.theoryContent && s.theoryContent.trim().length > 15
            );

            return `
              <div class="lesson-plan-page-sheet" data-page-number="${pageNum}" style="page-break-after: ${pIdx < totalPages - 1 ? 'always' : 'auto'}; break-after: ${pIdx < totalPages - 1 ? 'page' : 'auto'}; box-sizing: border-box; width: 100%; min-height: 275mm; padding: 6mm 8mm 6mm 8mm; border: 2px dashed #3b82f6; border-radius: 10px; position: relative; margin-bottom: 20px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between;">
                
                <!-- Page Content Area -->
                <div>
                  <!-- Universal Page Header -->
                  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #2563eb; padding-bottom: 4px; margin-bottom: 6px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="display: inline-block; width: 9px; height: 9px; background: #2563eb; border-radius: 50%;"></span>
                      <span style="font-weight: 900; font-size: 10.5pt; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px;">${clubName}</span>
                    </div>
                    <div style="font-weight: bold; font-size: 9pt; color: #dc2626; text-transform: uppercase; letter-spacing: 0.5px;">
                      PHIẾU BÀI TẬP - NĂM HỌC: 2026 - 2027
                    </div>
                  </div>

                  ${
                    isFirstPage
                      ? `
                    <!-- Main Title on Page 1 -->
                    <div style="text-align: center; margin: 3px 0 6px 0;">
                      <div style="font-size: 9pt; font-weight: bold; color: #b45309; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 1px;">
                        👨‍🎓 PHIẾU HỌC TẬP CHUYÊN ĐỀ DÀNH CHO HỌC SINH (BẢN LUYỆN TẬP)
                      </div>
                      <div style="font-size: 13.5pt; font-weight: 900; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; line-height: 1.25;">
                        ${renderLatexToHtml(cleanTitle(plan.title))}
                      </div>
                      <div style="font-size: 9pt; color: #475569; font-style: italic;">
                        Môn: <strong>Toán - ${plan.gradeLevel}</strong> • Giáo viên: <strong>${renderLatexToHtml(teacherName)}</strong>
                      </div>
                    </div>

                    <!-- Student Info Row on Page 1 in Student View -->
                    <div style="border: 1px solid #94a3b8; border-radius: 5px; padding: 4px 8px; margin-bottom: 6px; background: #f8fafc; font-size: 8.5pt; line-height: 1.5;">
                      <div style="display: flex; justify-content: space-between;">
                        <div>Họ và tên học sinh: <strong>...........................................................................</strong></div>
                        <div>Ngày học: <strong>..... / ..... / 2026</strong></div>
                      </div>
                      <div style="display: flex; justify-content: space-between; margin-top: 2px;">
                        <div>Lớp: <strong>....................</strong></div>
                        <div>Trung tâm: <strong>${clubName}</strong></div>
                      </div>
                    </div>

                    <!-- Core Theory on Page 1 (Only if not already in section theory) -->
                    ${
                      plan.generalTheory && !hasSectionTheory
                        ? `
                      <div style="margin-bottom: 6px;">
                        <div style="background: #1e3a8a; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 9pt; margin-bottom: 3px;">
                          KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT
                        </div>
                        <div style="padding: 4px 8px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 9pt; line-height: 1.4; color: #0f172a;">
                          ${renderLatexToHtml(plan.generalTheory)}
                        </div>
                      </div>
                    `
                        : ''
                    }
                  `
                      : ''
                  }

                  <!-- Station Header Banner -->
                  ${
                    page.stationTitle
                      ? `
                    <div style="background: ${badgeBg}; color: #ffffff; padding: 3px 8px; border-radius: 5px; font-weight: 900; font-size: 10pt; text-transform: uppercase; letter-spacing: 0.5px; margin: 4px 0 6px 0; display: flex; justify-content: space-between; align-items: center;">
                      <span>${renderLatexToHtml(cleanTitle(page.stationTitle))}</span>
                      ${page.subHeader ? `<span style="font-size: 8.5pt; font-weight: normal; opacity: 0.95;">${renderLatexToHtml(cleanTitle(page.subHeader))}</span>` : ''}
                    </div>
                  `
                      : ''
                  }

                  <!-- Sections for this specific page -->
                  ${(page.sections || [])
                    .map((sec) => {
                      return `
                      <div style="margin-bottom: 6px;">
                        ${
                          sec.title && (!page.stationTitle || !page.stationTitle.includes(sec.title))
                            ? `
                          <div style="font-weight: bold; font-size: 9.5pt; color: #0f766e; margin-bottom: 3px; text-transform: uppercase;">
                            ${renderLatexToHtml(cleanTitle(sec.title))}
                          </div>
                        `
                            : ''
                        }

                        ${
                          sec.theoryContent
                            ? `
                          <div style="padding: 4px 8px; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 5px; margin-bottom: 5px; font-size: 9pt; color: #115e59; line-height: 1.4;">
                            ${renderLatexToHtml(sec.theoryContent)}
                          </div>
                        `
                            : ''
                        }

                        <!-- Problem Items (Clean, No Ruled Lines, No Solution Steps) -->
                        ${(sec.items || [])
                          .map((item, itemIdx) => {
                            return `
                            <div style="margin-bottom: 5px; padding: 4px 8px; border: 1px solid #e2e8f0; border-radius: 5px; background: #ffffff; page-break-inside: avoid; break-inside: avoid;">
                              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                                <div style="font-weight: bold; color: #1e3a8a; font-size: 9.5pt;">
                                  ${item.itemNumber ? `${item.itemNumber}.` : `Bài ${itemIdx + 1}.`} 
                                  ${item.itemTitle ? `<span style="color: #b45309; margin-left: 3px;">(${renderLatexToHtml(cleanTitle(item.itemTitle))})</span>` : ''}
                                </div>
                                ${item.problemType ? `<span style="font-size: 8pt; color: #64748b; background: #f1f5f9; padding: 1px 4px; border-radius: 3px;">${renderLatexToHtml(cleanTitle(item.problemType))}</span>` : ''}
                              </div>

                              <div style="font-size: 9.5pt; line-height: 1.4; color: #0f172a; margin-bottom: 2px;">
                                ${renderLatexToHtml(item.newProblemText)}
                              </div>

                              ${item.diagramSvg ? `<div style="margin: 3px 0; text-align: center;">${item.diagramSvg}</div>` : ''}
                            </div>
                          `;
                          })
                          .join('')}
                      </div>
                    `;
                    })
                    .join('')}
                </div>

                <!-- Bottom Footer for Student Page (Strictly 1:1 page count) -->
                <div style="margin-top: 6px; border-top: 1.5px solid #2563eb; padding-top: 4px; display: flex; justify-content: space-between; align-items: center; font-size: 8.5pt; color: #475569;">
                  <div>Giáo viên: <strong>${renderLatexToHtml(teacherName)}</strong></div>
                  <div style="font-style: italic; color: #1e3a8a; font-weight: bold;">« Toán học diệu kỳ - Ngại gì tư duy »</div>
                  <div>Hotline: <strong>${hotline}</strong> | Trang <strong>${pageNum} / ${totalNum}</strong></div>
                </div>

              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  // Format Teacher Mode into discrete A4 page sheets with solutions so it exports fast without freezing
  if (isTeacher) {
    const clubName = plan.branding?.clubName || plan.schoolName || 'CÂU LẠC BỘ TOÁN ĐỒNG HÀNH';
    const hotline = plan.branding?.hotline || '0977.603.603';
    const teacherName = plan.branding?.teacherContact || plan.teacherName || 'Thầy Đức Thắng - 0977.603.603';

    // Collect all stations and items
    interface TeacherPageData {
      pageNum: number;
      stationTitle?: string;
      stationColor?: string;
      subHeader?: string;
      isFirstPage?: boolean;
      generalTheory?: string;
      items: LessonPlanItem[];
      theoryContent?: string;
    }

    const teacherPages: TeacherPageData[] = [];

    if (plan.pages && plan.pages.length > 0) {
      plan.pages.forEach((page, pIdx) => {
        const allItems: LessonPlanItem[] = [];
        (page.sections || []).forEach((sec) => {
          (sec.items || []).forEach((item) => allItems.push(item));
        });

        const isP1 = pIdx === 0;

        if (isP1) {
          // Page 1: Header + Pedagogical Notes + General Theory + First 1-2 examples
          const p1Items = allItems.slice(0, 2);
          teacherPages.push({
            pageNum: 1,
            stationTitle: page.stationTitle || 'TRẠM 1: KHÁM PHÁ & LÝ THUYẾT',
            stationColor: page.stationColor || 'blue',
            subHeader: page.subHeader || 'KIẾN THỨC TRỌNG TÂM & VÍ DỤ MẪU',
            isFirstPage: true,
            generalTheory: plan.generalTheory,
            items: p1Items,
          });

          // Remaining items of Page 1 (if any)
          if (allItems.length > 2) {
            const rest = allItems.slice(2);
            for (let r = 0; r < rest.length; r += 2) {
              teacherPages.push({
                pageNum: teacherPages.length + 1,
                stationTitle: `${page.stationTitle || 'TRẠM 1'} (Tiếp theo)`,
                stationColor: page.stationColor || 'blue',
                subHeader: 'LUYỆN TẬP VÍ DỤ MẪU',
                items: rest.slice(r, r + 2),
              });
            }
          }
        } else {
          // Subsequent stations: 2 items per page to guarantee perfect A4 height with solutions
          if (allItems.length === 0) {
            teacherPages.push({
              pageNum: teacherPages.length + 1,
              stationTitle: page.stationTitle,
              stationColor: page.stationColor,
              subHeader: page.subHeader,
              items: [],
            });
          } else {
            for (let i = 0; i < allItems.length; i += 2) {
              const chunk = allItems.slice(i, i + 2);
              const isFirstChunk = i === 0;
              teacherPages.push({
                pageNum: teacherPages.length + 1,
                stationTitle: isFirstChunk ? page.stationTitle : `${page.stationTitle || 'TRẠM'} (Tiếp theo)`,
                stationColor: page.stationColor,
                subHeader: page.subHeader,
                items: chunk,
              });
            }
          }
        }
      });
    } else {
      // Fallback: chunk from sections
      const allItems: LessonPlanItem[] = [];
      (plan.sections || []).forEach((sec) => {
        (sec.items || []).forEach((item) => allItems.push(item));
      });

      // Page 1: General theory + first 2 items
      teacherPages.push({
        pageNum: 1,
        stationTitle: 'PHẦN 1: KIẾN THỨC TRỌNG TÂM & VÍ DỤ',
        stationColor: 'blue',
        subHeader: 'LÝ THUYẾT & VÍ DỤ MINH HỌA',
        isFirstPage: true,
        generalTheory: plan.generalTheory,
        items: allItems.slice(0, 2),
      });

      const rest = allItems.slice(2);
      for (let i = 0; i < rest.length; i += 2) {
        teacherPages.push({
          pageNum: teacherPages.length + 1,
          stationTitle: `PHẦN ${Math.floor(i / 2) + 2}: BÀI TẬP VẬN DỤNG & LỜI GIẢI`,
          stationColor: i % 4 === 0 ? 'orange' : i % 4 === 2 ? 'teal' : 'red',
          subHeader: 'HƯỚNG DẪN GIẢI CHI TIẾT',
          items: rest.slice(i, i + 2),
        });
      }
    }

    const totalTeacherPages = teacherPages.length;

    return `
      <div class="lesson-plan-multi-page-container">
        ${teacherPages
          .map((tp, tpIdx) => {
            const pageNum = tp.pageNum || tpIdx + 1;
            const stationColor = tp.stationColor || (pageNum === 1 ? 'blue' : pageNum % 3 === 0 ? 'teal' : 'orange');
            const badgeBg =
              stationColor === 'blue'
                ? '#1e3a8a'
                : stationColor === 'orange'
                ? '#c2410c'
                : stationColor === 'teal'
                ? '#0f766e'
                : '#b91c1c';

            return `
              <div class="lesson-plan-page-sheet" data-page-number="${pageNum}" style="page-break-after: ${tpIdx < totalTeacherPages - 1 ? 'always' : 'auto'}; break-after: ${tpIdx < totalTeacherPages - 1 ? 'page' : 'auto'}; box-sizing: border-box; width: 100%; min-height: 275mm; padding: 6mm 8mm 6mm 8mm; border: 2px dashed #1e3a8a; border-radius: 10px; position: relative; margin-bottom: 20px; background: #ffffff; display: flex; flex-direction: column; justify-content: space-between;">
                
                <!-- Main Content Area -->
                <div>
                  <!-- Page Header -->
                  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 6px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="display: inline-block; width: 9px; height: 9px; background: #1e3a8a; border-radius: 50%;"></span>
                      <span style="font-weight: 900; font-size: 10.5pt; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px;">${clubName}</span>
                    </div>
                    <div style="font-weight: bold; font-size: 9pt; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.5px; background: #fef2f2; padding: 1.5px 6px; border-radius: 4px; border: 1px solid #fecaca;">
                      🧑‍🏫 BẢN GIÁO VIÊN - CÓ LỜI GIẢI CHI TIẾT
                    </div>
                  </div>

                  ${
                    tp.isFirstPage
                      ? `
                    <!-- Title on First Page -->
                    <div style="text-align: center; margin: 3px 0 6px 0;">
                      <div style="font-size: 13.5pt; font-weight: 900; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; line-height: 1.25;">
                        ${renderLatexToHtml(cleanTitle(plan.title))}
                      </div>
                      <div style="font-size: 9pt; color: #475569; font-style: italic;">
                        Môn: <strong>Toán - ${plan.gradeLevel}</strong> • Giáo viên: <strong>${renderLatexToHtml(teacherName)}</strong> • Hotline: <strong>${hotline}</strong>
                      </div>
                    </div>

                    <!-- Pedagogical Guideline Note -->
                    <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 8px; margin-bottom: 6px; font-size: 8.5pt; color: #334155; line-height: 1.4;">
                      <div style="font-weight: bold; color: #1e3a8a; margin-bottom: 1px;">📋 NGUYÊN TẮC SƯ PHẠM (${plan.gradeLevel.toUpperCase()}):</div>
                      <div>• <strong>Bảo toàn số liệu & đổi mới ngữ cảnh:</strong> Giữ nguyên số liệu, đổi mới đề tài sinh động, chuẩn sư phạm.</div>
                      <div>• <strong>Phương pháp chuẩn cấp lớp:</strong> Dùng sơ đồ đoạn thẳng & số học, không dùng ẩn x giải phương trình.</div>
                    </div>

                    <!-- Core Theory preserved 100% from uploaded sample -->
                    ${
                      tp.generalTheory
                        ? `
                      <div style="margin-bottom: 6px;">
                        <div style="background: #1e3a8a; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 9pt; margin-bottom: 3px;">
                          KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT (BẢO TOÀN TỪ FILE GỐC)
                        </div>
                        <div style="padding: 4px 8px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 9pt; line-height: 1.4; color: #0f172a;">
                          ${renderLatexToHtml(tp.generalTheory)}
                        </div>
                      </div>
                    `
                        : ''
                    }
                  `
                      : ''
                  }

                  <!-- Station Banner -->
                  ${
                    tp.stationTitle
                      ? `
                    <div style="background: ${badgeBg}; color: #ffffff; padding: 3px 8px; border-radius: 5px; font-weight: 900; font-size: 10pt; text-transform: uppercase; letter-spacing: 0.5px; margin: 4px 0 6px 0; display: flex; justify-content: space-between; align-items: center;">
                      <span>${renderLatexToHtml(cleanTitle(tp.stationTitle))}</span>
                      ${tp.subHeader ? `<span style="font-size: 8.5pt; font-weight: normal; opacity: 0.95;">${renderLatexToHtml(cleanTitle(tp.subHeader))}</span>` : ''}
                    </div>
                  `
                      : ''
                  }

                  <!-- Problem Items with Step-by-Step Solutions -->
                  ${tp.items
                    .map((item, itemIdx) => {
                      return `
                      <div style="margin-bottom: 5px; padding: 4px 8px; border: 1px solid #cbd5e1; border-radius: 5px; background: #ffffff; page-break-inside: avoid; break-inside: avoid;">
                        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px;">
                          <div style="font-weight: bold; color: #1e3a8a; font-size: 9.5pt;">
                            ${item.itemNumber ? `${item.itemNumber}.` : `Bài ${itemIdx + 1}.`} 
                            ${item.itemTitle ? `<span style="color: #b45309; margin-left: 3px;">(${renderLatexToHtml(cleanTitle(item.itemTitle))})</span>` : ''}
                          </div>
                          ${item.problemType ? `<span style="font-size: 8pt; color: #64748b; background: #f1f5f9; padding: 1px 4px; border-radius: 3px;">${renderLatexToHtml(cleanTitle(item.problemType))}</span>` : ''}
                        </div>

                        <div style="font-size: 9.5pt; line-height: 1.4; color: #0f172a; margin-bottom: 2px;">
                          ${renderLatexToHtml(item.newProblemText)}
                        </div>

                        ${item.diagramSvg ? `<div style="margin: 3px 0; text-align: center;">${item.diagramSvg}</div>` : ''}

                        <!-- Teacher Solution Box -->
                        ${renderSolutionSteps(item.solutionSteps)}

                        ${
                          item.finalAnswer
                            ? `
                          <div style="margin-top: 3px; font-weight: bold; color: #047857; font-size: 9.5pt;">
                            🎯 Đáp số: ${renderLatexToHtml(item.finalAnswer)}
                          </div>
                        `
                            : ''
                        }

                        ${
                          item.verification
                            ? `
                          <div style="margin-top: 3px; padding: 3px 6px; background: #f0fdf4; border-left: 2.5px solid #10b981; font-size: 8.5pt; color: #065f46; border-radius: 2px;">
                            <strong>🔍 Thử lại (Kiểm tra nghiệm):</strong> ${renderLatexToHtml(item.verification)}
                          </div>
                        `
                            : ''
                        }
                      </div>
                    `;
                    })
                    .join('')}
                </div>

                <!-- Footer for Teacher Page -->
                <div style="margin-top: 6px; border-top: 1.5px solid #1e3a8a; padding-top: 4px; display: flex; justify-content: space-between; align-items: center; font-size: 8.5pt; color: #475569;">
                  <div>Giáo viên: <strong>${renderLatexToHtml(teacherName)}</strong></div>
                  <div style="font-style: italic; color: #1e3a8a; font-weight: bold;">« Toán học diệu kỳ - Ngại gì tư duy »</div>
                  <div>Hotline: <strong>${hotline}</strong> | Trang <strong>${pageNum} / ${totalTeacherPages}</strong> (Bản GV)</div>
                </div>

              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }
}

export function generateLessonPlanPrintHtml(
  plan: TeacherLessonPlan,
  mode: 'teacher' | 'student' = 'teacher'
): string {
  const isTeacher = mode === 'teacher';
  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <title>${isTeacher ? 'Giao_An_Giao_Vien' : 'Phieu_Hoc_Tap_Hoc_Sinh'} - ${sanitizeFileName(plan.title)}</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <style>
        ${getSharedPrintStyles()}
        .lesson-plan-page-sheet {
          box-sizing: border-box;
          page-break-after: always;
          break-after: page;
          min-height: 275mm;
          margin-bottom: 20px;
        }
        @media print {
          .lesson-plan-page-sheet {
            min-height: 285mm;
            border: 2px dashed #2563eb !important;
            page-break-after: always !important;
            break-after: page !important;
          }
        }
      </style>
    </head>
    <body>
      ${generateLessonPlanBodyHtml(plan, mode)}
    </body>
    </html>
  `;
}

export function printLessonPlanDirect(
  rawPlan: TeacherLessonPlan,
  mode: 'teacher' | 'student' = 'teacher'
): boolean {
  const plan = ensureFourPageLessonPlan(rawPlan);
  try {
    const htmlContent = generateLessonPlanPrintHtml(plan, mode);

    // Primary: Hidden iframe print avoids popup blockers in sandboxes/iframes
    const iframe = document.createElement('iframe');
    iframe.id = 'print-lesson-plan-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (printErr) {
          console.warn('Iframe print error, falling back to popup:', printErr);
          const printWindow = window.open('', '_blank');
          if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
          }
        }
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 2000);
      }, 450);
      return true;
    }
  } catch (error) {
    console.error('Direct print lesson plan failed:', error);
    window.print();
    return true;
  }
  return true;
}

export async function exportLessonPlanToPdf(
  rawPlan: TeacherLessonPlan,
  elementRef?: HTMLElement | null,
  onProgress?: (status: string) => void,
  mode: 'teacher' | 'student' = 'teacher'
): Promise<boolean> {
  const plan = ensureFourPageLessonPlan(rawPlan);
  const isTeacher = mode === 'teacher';
  const prefix = isTeacher ? 'Giao_An_Giao_Vien_Co_Loi_Giai' : 'Phieu_Hoc_Sinh_Doi_So';
  const fileName = `${prefix}_${sanitizeFileName(plan.title)}.pdf`;

  if (onProgress) onProgress('Đang chuẩn bị trang giáo án A4...');

  const container = document.createElement('div');
  container.id = 'lesson-plan-pdf-export-temp';
  container.style.position = 'fixed';
  container.style.left = '0';
  container.style.top = '0';
  container.style.width = '794px';
  container.style.maxWidth = '794px';
  container.style.backgroundColor = '#ffffff';
  container.style.zIndex = '-99999';
  container.style.pointerEvents = 'none';
  container.style.opacity = '1';
  container.style.visibility = 'visible';
  container.innerHTML = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"><style>${getSharedPrintStyles()}</style>${generateLessonPlanBodyHtml(plan, mode)}`;

  document.body.appendChild(container);

  try {
    if (onProgress) onProgress('Đang xử lý định dạng công thức & sơ đồ...');
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Unified Page-by-Page Sheet Renderer (Works for both Student 4-page mode and Teacher dynamic-page mode)
    const pageSheets = container.querySelectorAll<HTMLElement>('.lesson-plan-page-sheet');
    if (pageSheets.length > 0) {
      const modeLabel = isTeacher ? 'giáo viên (kèm lời giải)' : 'học sinh (chuẩn 1:1)';
      if (onProgress) onProgress(`Đang xử lý ${pageSheets.length} trang giáo án ${modeLabel}...`);
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = 210;
      const pdfHeight = 297;
      const marginX = 6;
      const marginY = 6;
      const printableWidth = pdfWidth - marginX * 2;
      const printableHeight = pdfHeight - marginY * 2;

      for (let i = 0; i < pageSheets.length; i++) {
        if (onProgress) onProgress(`Đang render trang ${i + 1} / ${pageSheets.length} (${isTeacher ? 'Bản Giáo Viên' : 'Bản Học Sinh'})...`);
        if (i > 0) {
          pdf.addPage('a4', 'p');
        }

        const pageEl = pageSheets[i];
        
        // Fast canvas rendering with skipFonts and anti-hang timeout protection
        const pageCanvas = await Promise.race([
          toCanvas(pageEl, {
            pixelRatio: 1.5,
            backgroundColor: '#ffffff',
            skipFonts: true,
            cacheBust: false,
            filter: (node: HTMLElement) => {
              if (node?.classList?.contains('no-print') || node?.getAttribute?.('data-no-print') === 'true') {
                return false;
              }
              return true;
            },
          }),
          new Promise<HTMLCanvasElement>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout render trang ${i + 1}`)), 8000)
          ),
        ]);

        const imgData = pageCanvas.toDataURL('image/jpeg', 0.94);
        const canvasAspect = pageCanvas.width / pageCanvas.height;

        const renderW = printableWidth;
        const calculatedH = printableWidth / canvasAspect;
        const renderH = Math.min(calculatedH, printableHeight);

        const posX = marginX;
        const posY = marginY;

        pdf.addImage(imgData, 'JPEG', posX, posY, renderW, renderH, undefined, 'FAST');

        // Allow event loop to breathe between pages to keep UI 100% responsive
        await new Promise((r) => setTimeout(r, 60));
      }

      if (onProgress) onProgress('Đang hoàn tất và lưu file PDF...');
      pdf.save(fileName);
      return true;
    }

    // Fallback: If no page sheets detected, direct print/save PDF
    if (onProgress) onProgress('Đang mở trang in trực tiếp...');
    printLessonPlanDirect(plan, mode);
    return true;
  } catch (err) {
    console.warn('Lesson plan canvas PDF failed, trying element ref or direct print:', err);
    if (elementRef) {
      try {
        const brandingText = `${plan.branding?.clubName || plan.schoolName || 'Câu lạc bộ toán đồng hành'} • Hotline: ${plan.branding?.hotline || '0977.603.603'}`;
        const refSuccess = await exportElementToPdf(elementRef, fileName, onProgress, brandingText);
        if (refSuccess) return true;
      } catch (refErr) {
        console.warn('Element ref export also failed:', refErr);
      }
    }
    // Reliable printing fallback via print dialog / save as PDF
    printLessonPlanDirect(plan, mode);
    return true;
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }

  if (onProgress) onProgress('Đang mở trang in / lưu PDF chuẩn A4...');
  printLessonPlanDirect(plan, mode);
  return true;
}

/**
 * Export Visual Math Topic interactive content directly into an A4 PDF document.
 */
export async function exportVisualMathTopicToPdf(
  element: HTMLElement,
  topicTitle: string,
  gradeLevel: string = 'Lớp 3-5',
  onProgress?: (status: string) => void
): Promise<boolean> {
  const fileName = `Hoc_Truc_Quan_${sanitizeFileName(topicTitle)}.pdf`;
  const brandingText = `CLB Toán Học Đồng Hành - Thầy Đức Thắng • Hotline: 0977.603.603`;

  try {
    if (onProgress) onProgress('Đang chuẩn bị trang in chuyên đề trực quan...');
    
    // Xuất trực tiếp từ element đang hiển thị để đảm bảo 100% hình ảnh, SVG và công thức được render đầy đủ
    const success = await exportElementToPdf(element, fileName, onProgress, brandingText);
    return success;
  } catch (error) {
    console.error('Error exporting visual math to PDF:', error);
    if (onProgress) onProgress('Đang mở trang in trực tiếp...');
    printVisualMathDirect(element, topicTitle, gradeLevel);
    return true;
  }
}

/**
 * Print Visual Math Topic directly via browser print dialog.
 */
export function printVisualMathDirect(
  element: HTMLElement,
  topicTitle: string,
  gradeLevel: string = 'Lớp 3-5'
): boolean {
  try {
    const clone = element.cloneNode(true) as HTMLElement;
    // Remove buttons or interactive-only controls from print clone
    clone.querySelectorAll('.no-print, [data-no-print="true"]').forEach((el) => {
      el.remove();
    });

    const printHtml = `
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="UTF-8">
        <title>Học Trực Quan - ${topicTitle} (${gradeLevel})</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
        <style>
          ${getSharedPrintStyles()}
          .visual-print-header {
            border-bottom: 2px solid #b45309;
            padding-bottom: 12px;
            margin-bottom: 20px;
            text-align: center;
          }
          .visual-print-club {
            font-size: 11pt;
            font-weight: bold;
            color: #92400e;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .visual-print-title {
            font-size: 16pt;
            font-weight: 800;
            color: #451a03;
            margin: 4px 0;
            text-transform: uppercase;
          }
          .visual-print-meta {
            font-size: 10pt;
            color: #78350f;
            font-style: italic;
          }
        </style>
      </head>
      <body>
        <div class="print-page-wrapper">
          <div class="visual-print-header">
            <div class="visual-print-club">CLB TOÁN HỌC ĐỒNG HÀNH - THẦY ĐỨC THẮNG (0977.603.603)</div>
            <div class="visual-print-title">CHUYÊN ĐỀ: ${topicTitle.toUpperCase()}</div>
            <div class="visual-print-meta">Dành cho học sinh: ${gradeLevel} • Tài liệu học tập trực quan & mô hình tư duy toán học</div>
          </div>
          ${clone.innerHTML}
        </div>
      </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(printHtml);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          const printWindow = window.open('', '_blank');
          if (printWindow) {
            printWindow.document.write(printHtml);
            printWindow.document.close();
          }
        }
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 2000);
      }, 500);
      return true;
    }
  } catch (err) {
    console.error('Print visual math direct failed:', err);
    window.print();
    return true;
  }
  return true;
}


