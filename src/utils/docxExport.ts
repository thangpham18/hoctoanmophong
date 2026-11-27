/**
 * Microsoft Word (.doc / .docx) & Document Export Utility
 * Generates beautifully formatted Microsoft Word documents adhering to Vietnamese Pedagogical Standards (GDPT 2018).
 * Compatible with Microsoft Word 2010+, Google Docs, LibreOffice, and WPS Office.
 */

import { ExamStructure, ExamQuestion, PersonalizedHomework, MathSolution, TeacherLessonPlan } from '../types';
import { cleanVietnameseText, cleanLatexMathString, isVietnameseText, cleanAndSyncHomeworkSolution, formatQuestionSentences } from './textSanitizer';
import { sanitizeFileName, downloadBlob, getHomeworkCreationDate, ensureFourPageLessonPlan } from './pdfExport';
import { asBlob } from 'html-docx-js-typescript';
import { enrichExamWithDiagrams } from './mathDiagramGenerator';

/**
 * Converts mathematical formulas and LaTeX expressions into clean, legible Word text and standard unicode symbols
 */
export function formatMathForWord(text: string | null | undefined): string {
  if (!text) return '';
  let s = formatQuestionSentences(text);
  s = cleanLatexMathString(s);
  s = s.replace(/chuẩn\s+phương\s+pháp\s+(?:bộ\s+gd\s*&?\s*đt|bgd\s*&?\s*đt)/gi, '');

  // 1. Convert nested LaTeX fractions or standard fractions to clean Word vertical fractions recursively
  let fractionLimit = 0;
  while ((s.includes('\\frac') || s.includes('\\dfrac')) && fractionLimit < 6) {
    const prev = s;
    s = s.replace(/\\(?:dfrac|frac)\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, '<span style="display:inline-block; vertical-align:middle; text-align:center; font-size:10.5pt; margin:0 2pt; line-height:1.1;"><span style="display:block; border-bottom:1pt solid #000000; padding:0 2pt;">$1</span><span style="display:block; padding:0 2pt;">$2</span></span>');
    if (prev === s) break;
    fractionLimit++;
  }

  // 2. Convert roots (nth root and square root)
  s = s.replace(/\\sqrt\[([^{}]+)\]\{((?:[^{}]|\{[^{}]*\})*)\}/g, '<sup>$1</sup>√<span style="text-decoration:overline; padding:0 2pt;">$2</span>');
  s = s.replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g, '√<span style="text-decoration:overline; padding:0 2pt;">$1</span>');

  // 3. Convert overline numbers (e.g. \overline{352a} -> 352a with overline)
  s = s.replace(/\\overline\{((?:[^{}]|\{[^{}]*\})*)\}/g, '<span style="text-decoration:overline; font-weight:bold; letter-spacing:0.5pt;">$1</span>');

  // 4. Convert superscripts & subscripts
  s = s.replace(/\^([0-9a-zA-Z]+|\{[^{}]+\})/g, (_m, p1) => `<sup>${p1.replace(/[{}]/g, '')}</sup>`);
  s = s.replace(/_([0-9a-zA-Z]+|\{[^{}]+\})/g, (_m, p1) => `<sub>${p1.replace(/[{}]/g, '').replace(/\\text\{([^{}]+)\}/g, '$1')}</sub>`);

  // 5. Convert LaTeX math symbols to rich Unicode symbols
  s = s.replace(/\\times\b|\\cdot\b/g, '×');
  s = s.replace(/\\div\b/g, ':');
  s = s.replace(/\\le\b/g, '≤');
  s = s.replace(/\\ge\b/g, '≥');
  s = s.replace(/\\neq\b/g, '≠');
  s = s.replace(/\\approx\b/g, '≈');
  s = s.replace(/\\pm\b/g, '±');
  s = s.replace(/\\dots\b|\\ldots\b|\\cdots\b/g, '...');
  s = s.replace(/\\degree\b|\\circ\b|\^\{\\circ\}/g, '°');
  s = s.replace(/\\square\b/g, '□');
  s = s.replace(/\\star\b/g, '⋆');
  s = s.replace(/\\triangle\b/g, '△');
  s = s.replace(/\\bigcirc\b/g, '◯');
  s = s.replace(/\\angle\b/g, '∠');
  s = s.replace(/\\oplus\b/g, '⊕');
  s = s.replace(/\\ominus\b/g, '⊖');
  s = s.replace(/\\otimes\b/g, '⊗');
  s = s.replace(/\\oslash\b/g, '⊘');
  s = s.replace(/\\odot\b/g, '⊙');
  s = s.replace(/\\pi\b/g, 'π');
  s = s.replace(/\\infty\b/g, '∞');
  s = s.replace(/\\alpha\b/g, 'α');
  s = s.replace(/\\beta\b/g, 'β');
  s = s.replace(/\\gamma\b/g, 'γ');
  s = s.replace(/\\Delta\b/g, 'Δ');
  s = s.replace(/\\theta\b/g, 'θ');
  s = s.replace(/\\text\{([^{}]+)\}/g, '$1');
  s = s.replace(/\\textbf\{([^{}]+)\}/g, '<b>$1</b>');
  s = s.replace(/\\textit\{([^{}]+)\}/g, '<i>$1</i>');
  s = s.replace(/\\mathrm\{([^{}]+)\}/g, '$1');
  s = s.replace(/\\le\s*ft\s*\(/gi, '(');
  s = s.replace(/\\le\s*ft\s*\[/gi, '[');
  s = s.replace(/\\le\s*ft\s*\\\{/gi, '{');
  s = s.replace(/\\le\s*ft\b/gi, '');
  s = s.replace(/\\left\(|\\right\)/g, (m) => m.includes('(') ? '(' : ')');
  s = s.replace(/\\left\[|\\right\]/g, (m) => m.includes('[') ? '[' : ']');
  s = s.replace(/\\left\\\{|\\right\\\}/g, (m) => m.includes('{') ? '{' : '}');
  s = s.replace(/\\left|\\right/g, '');

  // 6. Remove leftover LaTeX delimiters
  s = s.replace(/\$+/g, '');
  s = s.replace(/\\\[|\\\]|\\\(|\\\)/g, '');
  s = s.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '<br/>');
  s = s.replace(/\\\\/g, '<br/>');

  // 7. Eradicate any stray tab artifacts & broken ext
  s = s.replace(/(?:\\+\s*[tT]\s*)+(?:×|\*)/g, ' × ');
  s = s.replace(/(?:\\+\s*[tT]\s*){2,}/g, ' ');
  s = s.replace(/\\+[tT](?!(au\b|heta\b|vartheta\b|imes\b|ext\b|extbf\b|extit\b|exttt\b|extrm\b|extsf\b|an\b|anh\b|o\b|op\b|riangle\b|triangleq\b|ilde\b|ag\b|herefore\b|iny\b|frac\b|dfrac\b))/gi, ' ');
  s = s.replace(/\\[tT]\b/g, ' ');
  s = s.replace(/\bext\{([^{}]+)\}/g, '$1');
  s = s.replace(/[\t\f\v]+/g, ' ');

  // 8. Convert newlines to HTML line breaks so sub-parts (a, b, c) are separated cleanly
  s = s.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '<br/>');
  s = s.replace(/\n+/g, '<br/>');
  s = s.replace(/<br\/>\s+([a-zA-Z0-9][).:])/g, '<br/>$1');

  return s;
}

/**
 * Builds HTML container formatted with Word Office XML styles
 */
function buildWordDocumentHtml(title: string, bodyContent: string): string {
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" 
      xmlns:w="urn:schemas-microsoft-com:office:word" 
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page {
      size: 21.0cm 29.7cm; /* A4 */
      margin: 2.0cm 2.0cm 2.0cm 2.5cm; /* Top, Right, Bottom, Left */
      mso-page-orientation: portrait;
    }
    @page Section1 {
      size: 595.3pt 841.9pt;
      margin: 56.7pt 56.7pt 56.7pt 70.9pt;
      mso-header-margin: 35.4pt;
      mso-footer-margin: 35.4pt;
      mso-paper-source: 0;
    }
    div.Section1 {
      page: Section1;
    }
    body {
      font-family: Arial, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
      font-size: 12pt;
      line-height: 1.4;
      color: #000000;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }
    p, div {
      margin: 0 0 6pt 0;
      text-align: justify;
    }
    h1 {
      font-size: 16pt;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
      margin: 10pt 0 4pt 0;
    }
    h2 {
      font-size: 14pt;
      font-weight: bold;
      text-align: center;
      margin: 4pt 0 8pt 0;
    }
    h3 {
      font-size: 13pt;
      font-weight: bold;
      margin: 10pt 0 4pt 0;
      text-transform: uppercase;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6pt 0 10pt 0;
    }
    table.border-table, table.border-table th, table.border-table td {
      border: 1pt solid #000000;
    }
    table.header-table td {
      border: none;
      padding: 2pt 4pt;
      vertical-align: top;
    }
    th, td {
      padding: 5pt 6pt;
      font-size: 12pt;
    }
    th {
      background-color: #f2f2f2;
      font-weight: bold;
      text-align: center;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .font-bold { font-weight: bold; }
    .font-italic { font-style: italic; }
    .page-break { page-break-before: always; }
    .dotted-line {
      border-bottom: 1pt dotted #888888;
      height: 18pt;
      margin-bottom: 2pt;
    }
    .option-grid {
      display: table;
      width: 100%;
      margin: 4pt 0 8pt 0;
    }
    .option-row {
      display: table-row;
    }
    .option-cell {
      display: table-cell;
      width: 25%;
      padding: 2pt 4pt;
    }
  </style>
</head>
<body>
  <div class="Section1">
    ${bodyContent}
  </div>
</body>
</html>`;
}

/**
 * Converts an SVG string into a high-resolution PNG data URI suitable for Word documents.
 * Word documents generated via html-docx-js require inline raster images (<img src="data:image/png;base64,...">)
 * because raw inline <svg> tags are not recognized by Microsoft Word or html-docx-js image parser.
 */
export async function convertSvgToPngDataUri(
  svgString: string,
  targetDpiScale = 2
): Promise<{ dataUri: string; width: number; height: number } | null> {
  if (!svgString || typeof svgString !== 'string' || !svgString.includes('<svg')) {
    return null;
  }

  // Ensure valid SVG declaration with xmlns
  let cleanSvg = svgString.trim();
  if (!cleanSvg.includes('xmlns=')) {
    cleanSvg = cleanSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  // Extract dimensions
  let width = 240;
  let height = 160;

  const wMatch = cleanSvg.match(/\bwidth=["']?(\d+(?:\.\d+)?)/i);
  const hMatch = cleanSvg.match(/\bheight=["']?(\d+(?:\.\d+)?)/i);
  const vbMatch = cleanSvg.match(
    /\bviewBox=["']?\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/i
  );

  if (wMatch && hMatch) {
    width = parseFloat(wMatch[1]);
    height = parseFloat(hMatch[1]);
  } else if (vbMatch) {
    width = parseFloat(vbMatch[3]);
    height = parseFloat(vbMatch[4]);
  }

  if (isNaN(width) || width <= 0) width = 240;
  if (isNaN(height) || height <= 0) height = 160;

  // Ensure SVG has explicit width and height attributes matching dimensions for canvas rasterizer
  if (!cleanSvg.match(/<svg\b[^>]*\bwidth=/i)) {
    cleanSvg = cleanSvg.replace('<svg', `<svg width="${width}"`);
  }
  if (!cleanSvg.match(/<svg\b[^>]*\bheight=/i)) {
    cleanSvg = cleanSvg.replace('<svg', `<svg height="${height}"`);
  }

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(null);
      return;
    }

    const img = new Image();
    let objectUrl = '';
    let isResolved = false;

    const cleanup = () => {
      if (objectUrl && objectUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch (_) {}
      }
    };

    const done = (result: { dataUri: string; width: number; height: number } | null) => {
      if (isResolved) return;
      isResolved = true;
      cleanup();
      resolve(result);
    };

    // Safety timeout: 2500ms max per image
    const timer = setTimeout(() => {
      done(null);
    }, 2500);

    img.onload = () => {
      clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        const scale = Math.max(1, targetDpiScale);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          done(null);
          return;
        }

        // Fill crisp solid white background to avoid dark/black transparency artifacts in Microsoft Word
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw image scaled
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUri = canvas.toDataURL('image/png');
        done({ dataUri, width, height });
      } catch (err) {
        console.warn('Canvas toDataURL failed for SVG diagram:', err);
        done(null);
      }
    };

    img.onerror = () => {
      clearTimeout(timer);
      // Fallback with direct data URI if blob URL failed
      if (objectUrl && objectUrl.startsWith('blob:')) {
        cleanup();
        try {
          const fallbackImg = new Image();
          fallbackImg.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              const scale = Math.max(1, targetDpiScale);
              canvas.width = Math.round(width * scale);
              canvas.height = Math.round(height * scale);
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(fallbackImg, 0, 0, canvas.width, canvas.height);
                done({ dataUri: canvas.toDataURL('image/png'), width, height });
                return;
              }
            } catch (_) {}
            done(null);
          };
          fallbackImg.onerror = () => done(null);
          fallbackImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanSvg);
          return;
        } catch (_) {}
      }
      done(null);
    };

    try {
      const blob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
      objectUrl = URL.createObjectURL(blob);
      img.src = objectUrl;
    } catch (e) {
      try {
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanSvg);
      } catch (_) {
        clearTimeout(timer);
        done(null);
      }
    }
  });
}

/**
 * Scans an HTML string for any remaining raw <svg>...</svg> blocks and converts them
 * into <img> tags with inline PNG data URIs so that html-docx-js and Microsoft Word can display them.
 */
export async function convertAllSvgsInHtmlToImages(html: string): Promise<string> {
  if (!html || !html.includes('<svg')) return html;

  const svgRegex = /<svg\b[\s\S]*?<\/svg>/gi;
  const matches = html.match(svgRegex);
  if (!matches || matches.length === 0) return html;

  let result = html;
  for (const svgCode of matches) {
    try {
      const raster = await convertSvgToPngDataUri(svgCode);
      if (raster) {
        const imgTag = `<div align="center" style="text-align: center; margin: 4pt 0 6pt 0;"><img src="${raster.dataUri}" width="${Math.round(raster.width)}" height="${Math.round(raster.height)}" style="width: ${Math.round(raster.width)}px; height: ${Math.round(raster.height)}px; max-width: 350pt; margin: 0 auto; display: block;" alt="Hình vẽ minh họa" /></div>`;
        result = result.replace(svgCode, imgTag);
      }
    } catch (e) {
      console.warn('Failed to convert SVG to image:', e);
    }
  }

  return result;
}

/**
 * Generates Word HTML content for an Exam Paper (Student format, Teacher format, or Both)
 */
export async function generateExamWordHtml(
  examInput: ExamStructure,
  mode: 'student' | 'teacher' | 'both' = 'student',
  options?: { includeSolutionsInQuestions?: boolean }
): Promise<string> {
  const exam = enrichExamWithDiagrams(examInput);
  let html = '';

  const includeSolutionsInQuestions = options?.includeSolutionsInQuestions ?? (mode === 'both');

  // Pre-convert all questions with svgDiagram into raster PNG images for Word format compatibility
  const rasterMap = new Map<string, { dataUri: string; width: number; height: number }>();
  await Promise.all(
    exam.questions.map(async (q, idx) => {
      if (q.svgDiagram) {
        const raster = await convertSvgToPngDataUri(q.svgDiagram);
        if (raster) {
          rasterMap.set(`${q.questionNumber}_${idx}`, raster);
        }
      }
    })
  );

  const getQuestionDiagramHtml = (q: ExamQuestion, idx: number): string => {
    const raster = rasterMap.get(`${q.questionNumber}_${idx}`);
    if (raster) {
      return `<div align="center" style="text-align: center; margin: 4pt 0 6pt 0;"><img src="${raster.dataUri}" width="${Math.round(raster.width)}" height="${Math.round(raster.height)}" style="width: ${Math.round(raster.width)}px; height: ${Math.round(raster.height)}px; max-width: 350pt; margin: 0 auto; display: block;" alt="Hình vẽ minh họa" /></div>`;
    }
    if (q.svgDiagram) {
      return `<div align="center" style="text-align: center; margin: 4pt 0 6pt 0;">${q.svgDiagram}</div>`;
    }
    return '';
  };

  // Helper to render question solution box in Word format
  const renderWordSolutionBox = (q: ExamQuestion): string => {
    const isMc = Array.isArray(q.options) && q.options.length > 0;
    const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [];
    
    return `
    <table style="width: 100%; border: 1pt solid #10b981; background-color: #f0fdf4; margin: 4pt 0 8pt 0; border-radius: 4pt;">
      <tr>
        <td style="padding: 6pt 8pt;">
          <p style="color: #065f46; font-weight: bold; margin-bottom: 2pt; font-size: 10.5pt;">
            ✔ ${isMc ? 'Đáp án đúng:' : 'Đáp án & Kết quả:'} <b>${formatMathForWord(q.correctAnswer)}</b> ${q.points ? `<span style="float: right; color: #059669; font-size: 9.5pt;">THANG ĐIỂM: ${q.points}Đ</span>` : ''}
          </p>
          ${steps.length > 0 ? `
            <div style="margin-top: 3pt;">
              <p style="font-weight: bold; color: #047857; font-size: 10pt; margin-bottom: 2pt;">💡 LỜI GIẢI & CÁC BƯỚC CHI TIẾT:</p>
              ${steps.filter(st => st && st.trim()).map(step => `<p style="margin: 2pt 0 2pt 8pt; font-size: 10pt; color: #064e3b; line-height: 1.4;">• ${formatMathForWord(step).replace(/\n/g, '<br/>')}</p>`).join('')}
            </div>
          ` : q.explanation ? `
            <p style="margin: 2pt 0; color: #064e3b; font-size: 10pt;">
              💡 <b>Lời giải chi tiết:</b> ${formatMathForWord(q.explanation).replace(/\n/g, '<br/>')}
            </p>
          ` : ''}
          ${q.correctAnswer ? `
            <p style="margin-top: 4pt; font-weight: bold; color: #047857; font-size: 10pt;">
              🎯 Đáp số chính xác: ${formatMathForWord(q.correctAnswer)}
            </p>
          ` : ''}
        </td>
      </tr>
    </table>
    `;
  };

  const includeStudentSection = mode === 'student' || mode === 'both';
  const includeTeacherSection = mode === 'teacher' || mode === 'both';

  const isStationExam = exam.questions.some(
    (q) => q.section && q.section !== 'Trắc nghiệm' && q.section !== 'Tự luận'
  );

  const mcQuestions = exam.questions.filter((q) => q.section === 'Trắc nghiệm');
  const essayQuestions = exam.questions.filter((q) => q.section === 'Tự luận');

  if (includeStudentSection) {
    // 1. Official Header Table
    html += `
    <table class="header-table">
      <tr>
        <td style="width: 55%; text-align: center;">
          <p class="font-bold" style="text-transform: uppercase; font-size: 12pt; margin-bottom: 2pt;">
            ${formatMathForWord(exam.schoolName || 'TRƯỜNG TIỂU HỌC & THCS')}
          </p>
          <p class="font-bold" style="font-size: 13pt; text-transform: uppercase; margin-bottom: 2pt;">
            ${formatMathForWord(exam.examTitle)}
          </p>
          <p style="font-size: 11pt; margin-bottom: 2pt;">
            Năm học: ${exam.academicYear || '2025 - 2026'} • Môn: TOÁN - ${exam.gradeLevel}
          </p>
          <p class="font-italic" style="font-size: 11pt;">
            Thời gian làm bài: ${exam.durationMinutes} phút (Không kể thời gian phát đề)
          </p>
        </td>
        <td style="width: 45%; border-left: 1pt solid #000000; padding-left: 10pt;">
          <div style="text-align: right; margin-bottom: 4pt;">
            <span class="font-bold" style="border: 1.5pt solid #000000; padding: 2pt 8pt; font-size: 12pt;">
              MÃ ĐỀ: ${exam.examCode || 'Đề 01'}
            </span>
          </div>
          <p style="margin-top: 6pt; margin-bottom: 4pt;">
            <b>Họ và tên:</b> ............................................................
          </p>
          <p style="margin-bottom: 4pt;">
            <b>Lớp:</b> .................... <b>SBD:</b> ....................................
          </p>
        </td>
      </tr>
    </table>

    <!-- Scoring and Teacher Comments Box -->
    <table class="border-table" style="margin-top: 6pt; margin-bottom: 12pt;">
      <tr>
        <td style="width: 35%; text-align: center; vertical-align: middle; height: 50pt;">
          <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; margin-bottom: 2pt;">ĐIỂM SỐ</p>
          <p style="font-size: 14pt; color: #888888;">/ 10</p>
        </td>
        <td style="width: 65%; vertical-align: top; padding: 4pt 8pt;">
          <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; text-align: center; margin-bottom: 4pt;">
            LỜI PHÊ CỦA THẦY/CÔ GIÁO
          </p>
          <p class="font-italic" style="color: #666666; font-size: 11pt;">
            ............................................................................................................................................
          </p>
        </td>
      </tr>
    </table>

    <!-- Exam Instructions -->
    <p class="font-italic" style="font-size: 11pt; border-bottom: 0.5pt solid #cccccc; padding-bottom: 4pt; margin-bottom: 10pt;">
      * <b>Hướng dẫn làm bài:</b> Thí sinh làm bài trực tiếp vào đề thi này. Chữ viết rõ ràng, cẩn thận.
    </p>
    `;

    // CASE 1: Station-based Exam (Trạm 1..5)
    if (isStationExam) {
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

      exam.questions.forEach((q) => {
        const sec = q.section || 'Nội dung bài tập';
        if (!stationMap.has(sec)) {
          stationOrder.push(sec);
          stationMap.set(sec, []);
        }
        stationMap.get(sec)!.push(q);
      });

      stationOrder.forEach((stationName) => {
        const qs = stationMap.get(stationName) || [];
        if (qs.length === 0) return;

        const customDef = exam.customSections?.find(
          (cs) => cs.name.toLowerCase().trim() === stationName.toLowerCase().trim()
        );
        const stationPoints = Math.round(qs.reduce((sum, item) => sum + (Number(item.points) || 0), 0) * 10) / 10;

        html += `
        <div style="background-color: #f1f5f9; border-left: 4pt solid #0284c7; padding: 5pt 8pt; margin-top: 12pt; margin-bottom: 8pt;">
          <table style="width: 100%; border: none;">
            <tr>
              <td style="border: none; padding: 0;">
                <span style="font-size: 12pt; font-weight: bold; color: #0369a1; text-transform: uppercase;">
                  ${formatMathForWord(stationName)}
                </span>
                ${customDef?.subtitle ? `<span style="font-size: 10.5pt; font-style: italic; color: #475569; margin-left: 6pt;">— ${formatMathForWord(customDef.subtitle)}</span>` : ''}
              </td>
              <td style="border: none; padding: 0; text-align: right; width: 80pt;">
                <span style="font-size: 11pt; font-weight: bold; color: #0369a1;">${stationPoints > 0 ? `(${stationPoints} điểm)` : ''}</span>
              </td>
            </tr>
          </table>
        </div>
        `;

        qs.forEach((q) => {
          const origIdx = exam.questions.indexOf(q);
          const isMc = Array.isArray(q.options) && q.options.length > 0;
          const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);
          const lineCount = q.workingLines !== undefined ? q.workingLines : (isMc ? 0 : 4);

          html += `
          <div style="margin-bottom: 10pt;">
            <p style="margin-bottom: 3pt;">
              <b>${label} (${q.points} điểm):</b> ${formatMathForWord(q.question).replace(/\n/g, '<br/>')}
            </p>
            ${getQuestionDiagramHtml(q, origIdx)}
          `;

          if (isMc && q.options) {
            const maxOptLen = Math.max(...q.options.map((o) => o.length));
            if (maxOptLen < 15 && q.options.length === 4) {
              html += `
              <table style="width: 100%; border: none; margin: 2pt 0 4pt 0;">
                <tr>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[0])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[1])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[2])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[3])}</td>
                </tr>
              </table>`;
            } else if (maxOptLen < 30 && q.options.length === 4) {
              html += `
              <table style="width: 100%; border: none; margin: 2pt 0 4pt 0;">
                <tr>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[0])}</td>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[1])}</td>
                </tr>
                <tr>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[2])}</td>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[3])}</td>
                </tr>
              </table>`;
            } else {
              q.options.forEach((opt) => {
                html += `<p style="margin-left: 15pt; margin-bottom: 2pt;">${formatMathForWord(opt)}</p>`;
              });
            }
          }

          // Render Solution Box if requested (Displaying both question & solution)
          if (includeSolutionsInQuestions) {
            html += renderWordSolutionBox(q);
          } else if (lineCount > 0) {
            html += `
            <p class="font-italic" style="font-size: 10.5pt; color: #555555; margin-top: 3pt; margin-bottom: 2pt;">Bài làm:</p>
            <div style="padding-left: 8pt;">
            `;
            for (let i = 0; i < lineCount; i++) {
              html += `<div class="dotted-line">...................................................................................................................................................................</div>`;
            }
            html += `</div>`;
          }

          html += `</div>`;
        });
      });
    } else {
      // CASE 2: Traditional Parts (Part I Multiple Choice & Part II Essay)
      // Part I: Multiple Choice
      if (mcQuestions.length > 0) {
        const mcPoints = exam.structureSummary?.multipleChoicePoints || 3.0;
        html += `
        <p class="font-bold" style="font-size: 13pt; text-transform: uppercase; margin-top: 10pt; margin-bottom: 6pt; border-bottom: 1pt solid #000000; padding-bottom: 2pt;">
          PHẦN I. TRẮC NGHIỆM (${mcPoints} điểm) - <i>Khoanh tròn vào chữ cái đặt trước câu trả lời đúng</i>
        </p>
        `;

        mcQuestions.forEach((q) => {
          const origIdx = exam.questions.indexOf(q);
          html += `
          <div style="margin-bottom: 8pt;">
            <p style="margin-bottom: 3pt;">
              <b>Câu ${q.questionNumber} (${q.points} điểm):</b> ${formatMathForWord(q.question)}
            </p>
            ${getQuestionDiagramHtml(q, origIdx)}
          `;

          if (q.options && q.options.length > 0) {
            const maxOptLen = Math.max(...q.options.map((o) => o.length));
            if (maxOptLen < 15 && q.options.length === 4) {
              html += `
              <table style="width: 100%; border: none; margin: 2pt 0 4pt 0;">
                <tr>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[0])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[1])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[2])}</td>
                  <td style="width: 25%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[3])}</td>
                </tr>
              </table>`;
            } else if (maxOptLen < 30 && q.options.length === 4) {
              html += `
              <table style="width: 100%; border: none; margin: 2pt 0 4pt 0;">
                <tr>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[0])}</td>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[1])}</td>
                </tr>
                <tr>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[2])}</td>
                  <td style="width: 50%; border: none; padding: 2pt 4pt;">${formatMathForWord(q.options[3])}</td>
                </tr>
              </table>`;
            } else {
              q.options.forEach((opt) => {
                html += `<p style="margin-left: 15pt; margin-bottom: 2pt;">${formatMathForWord(opt)}</p>`;
              });
            }
          }

          if (includeSolutionsInQuestions) {
            html += renderWordSolutionBox(q);
          }

          html += `</div>`;
        });
      }

      // Part II: Essay
      if (essayQuestions.length > 0) {
        const essayPoints = exam.structureSummary?.essayPoints || 7.0;
        html += `
        <p class="font-bold" style="font-size: 13pt; text-transform: uppercase; margin-top: 14pt; margin-bottom: 6pt; border-bottom: 1pt solid #000000; padding-bottom: 2pt;">
          PHẦN II. TỰ LUẬN (${essayPoints} điểm) - <i>Trình bày chi tiết các bước giải</i>
        </p>
        `;

        essayQuestions.forEach((q) => {
          const origIdx = exam.questions.indexOf(q);
          const lineCount = q.workingLines || 6;
          html += `
          <div style="margin-bottom: 14pt;">
            <p style="margin-bottom: 4pt;">
              <b>Bài ${q.questionNumber} (${q.points} điểm):</b> ${formatMathForWord(q.question).replace(/\n/g, '<br/>')}
            </p>
            ${getQuestionDiagramHtml(q, origIdx)}
          `;

          if (includeSolutionsInQuestions) {
            html += renderWordSolutionBox(q);
          } else {
            html += `
            <p class="font-italic" style="font-size: 11pt; color: #555555; margin-bottom: 2pt;">Bài làm:</p>
            <div style="padding-left: 10pt;">
            `;
            for (let i = 0; i < lineCount; i++) {
              html += `<div class="dotted-line">...................................................................................................................................................................</div>`;
            }
            html += `</div>`;
          }

          html += `</div>`;
        });
      }
    }

    html += `
    <div style="text-align: center; margin-top: 15pt; margin-bottom: 10pt;">
      <p class="font-bold font-italic" style="font-size: 11pt;">--- HẾT ---</p>
      <p style="font-size: 10pt; color: #777777;">(Cán bộ coi thi không giải thích gì thêm)</p>
    </div>
    `;
  }

  // Teacher Answer Key & Scoring Guide
  if (includeTeacherSection) {
    if (includeStudentSection) {
      html += `<div class="page-break"></div>`;
    }

    html += `
    <div style="text-align: center; margin-bottom: 14pt;">
      <p class="font-bold" style="font-size: 12pt; text-transform: uppercase;">
        ${formatMathForWord(exam.schoolName || 'TRƯỜNG TIỂU HỌC & THCS')}
      </p>
      <h1 style="font-size: 15pt; margin-bottom: 4pt;">ĐÁP ÁN & HƯỚNG DẪN CHẤM CHI TIẾT</h1>
      <p style="font-size: 12pt; font-weight: bold;">
        ${formatMathForWord(exam.examTitle)} - MÃ ĐỀ: ${exam.examCode || 'Đề 01'}
      </p>
      <p style="font-size: 11pt; color: #444444;">
        Môn: Toán - ${exam.gradeLevel} • Năm học: ${exam.academicYear}
      </p>
    </div>
    `;

    if (isStationExam) {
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

      exam.questions.forEach((q) => {
        const sec = q.section || 'Nội dung bài tập';
        if (!stationMap.has(sec)) {
          stationOrder.push(sec);
          stationMap.set(sec, []);
        }
        stationMap.get(sec)!.push(q);
      });

      stationOrder.forEach((stationName) => {
        const qs = stationMap.get(stationName) || [];
        if (qs.length === 0) return;

        const stationPoints = Math.round(qs.reduce((sum, item) => sum + (Number(item.points) || 0), 0) * 10) / 10;

        html += `
        <p class="font-bold" style="font-size: 12pt; text-transform: uppercase; margin-top: 14pt; margin-bottom: 4pt; color: #0284c7;">
          ĐÁP ÁN: ${formatMathForWord(stationName)} (${stationPoints} ĐIỂM)
        </p>
        <table class="border-table" style="margin-bottom: 12pt;">
          <thead>
            <tr>
              <th style="width: 18%;">Bài / Câu</th>
              <th style="width: 67%;">Nội dung đáp án & Các bước giải chi tiết</th>
              <th style="width: 15%;">Thang điểm</th>
            </tr>
          </thead>
          <tbody>
        `;

        qs.forEach((q) => {
          const origIdx = exam.questions.indexOf(q);
          const isMc = Array.isArray(q.options) && q.options.length > 0;
          const label = q.questionLabel || (isMc ? `Câu ${q.questionNumber}` : `Bài ${q.questionNumber}`);
          const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [q.correctAnswer || ''];

          html += `
          <tr>
            <td class="text-center font-bold" style="vertical-align: top;">
              ${label}<br/>
              <span style="font-size: 10pt; font-weight: normal; color: #666;">(${q.points} điểm)</span>
            </td>
            <td style="vertical-align: top;">
              <p class="font-bold" style="margin-bottom: 4pt; color: #003366;">
                ${formatMathForWord(q.question).replace(/\n/g, '<br/>')}
              </p>
              ${getQuestionDiagramHtml(q, origIdx)}
              <div style="padding-left: 6pt;">
                ${isMc ? `<p style="margin-bottom: 3pt; color: #c00000; font-weight: bold; font-size: 12pt;">Đáp án: ${q.correctAnswer}</p>` : ''}
                ${steps.filter((st) => st && st.trim()).map((step) => `<p style="margin-bottom: 3pt; line-height: 1.4;">• ${formatMathForWord(step).replace(/\n/g, '<br/>')}</p>`).join('')}
                <p style="margin-top: 4pt; color: #990000;">
                  <b>Đáp số chính xác:</b> ${formatMathForWord(q.correctAnswer)}
                </p>
              </div>
            </td>
            <td class="text-center font-bold" style="vertical-align: top; color: #006600;">
              ${q.points}đ
            </td>
          </tr>
          `;
        });

        html += `
          </tbody>
        </table>
        `;
      });
    } else {
      // 1. Multiple choice answer grid
      if (mcQuestions.length > 0) {
        html += `
        <p class="font-bold" style="font-size: 12pt; text-transform: uppercase; margin-bottom: 4pt;">
          I. BẢNG ĐÁP ÁN PHẦN TRẮC NGHIỆM
        </p>
        <table class="border-table">
          <tr>
            <th style="width: 20%;">Câu</th>
            ${mcQuestions.map((q) => `<th>Câu ${q.questionNumber}</th>`).join('')}
          </tr>
          <tr>
            <td class="text-center font-bold">Đáp án</td>
            ${mcQuestions
              .map((q) => `<td class="text-center font-bold" style="color: #c00000; font-size: 13pt;">${q.correctAnswer || 'A'}</td>`)
              .join('')}
          </tr>
          <tr>
            <td class="text-center font-bold">Điểm</td>
            ${mcQuestions.map((q) => `<td class="text-center">${q.points}đ</td>`).join('')}
          </tr>
        </table>
        `;
      }

      // 2. Essay scoring steps
      if (essayQuestions.length > 0) {
        html += `
        <p class="font-bold" style="font-size: 12pt; text-transform: uppercase; margin-top: 14pt; margin-bottom: 4pt;">
          II. HƯỚNG DẪN CHẤM CHI TIẾT PHẦN TỰ LUẬN
        </p>
        <table class="border-table">
          <thead>
            <tr>
              <th style="width: 15%;">Bài / Câu</th>
              <th style="width: 70%;">Nội dung đáp án & Các bước giải chi tiết</th>
              <th style="width: 15%;">Thang điểm</th>
            </tr>
          </thead>
          <tbody>
        `;

        essayQuestions.forEach((q) => {
          const origIdx = exam.questions.indexOf(q);
          const steps = q.solutionSteps && q.solutionSteps.length > 0 ? q.solutionSteps : [q.correctAnswer || ''];
          html += `
          <tr>
            <td class="text-center font-bold" style="vertical-align: top;">
              Bài ${q.questionNumber}<br/>
              <span style="font-size: 10pt; font-weight: normal; color: #666;">(${q.points} điểm)</span>
            </td>
            <td style="vertical-align: top;">
              <p class="font-bold" style="margin-bottom: 4pt; color: #003366;">
                ${formatMathForWord(q.question).replace(/\n/g, '<br/>')}
              </p>
              ${getQuestionDiagramHtml(q, origIdx)}
              <div style="padding-left: 6pt;">
                ${steps
                  .filter((st) => st && st.trim())
                  .map(
                    (step) =>
                      `<p style="margin-bottom: 3pt; line-height: 1.4;">• ${formatMathForWord(step).replace(/\n/g, '<br/>')}</p>`
                  )
                  .join('')}
                <p style="margin-top: 4pt; color: #990000;">
                  <b>Đáp số:</b> ${formatMathForWord(q.correctAnswer)}
                </p>
              </div>
            </td>
            <td class="text-center font-bold" style="vertical-align: top; color: #006600;">
              ${q.points} điểm
            </td>
          </tr>
          `;
        });

        html += `
          </tbody>
        </table>
        `;
      }
    }

    // 3. Matrix Table
    if (exam.matrix && exam.matrix.length > 0) {
      html += `
      <p class="font-bold" style="font-size: 12pt; text-transform: uppercase; margin-top: 14pt; margin-bottom: 4pt;">
        III. MA TRẬN ĐỀ THI
      </p>
      <table class="border-table">
        <thead>
          <tr>
            <th style="width: 30%;">Chủ đề / Dạng kiến thức</th>
            <th style="width: 15%;">Nhận biết</th>
            <th style="width: 15%;">Thông hiểu</th>
            <th style="width: 15%;">Vận dụng</th>
            <th style="width: 15%;">Vận dụng cao</th>
            <th style="width: 10%;">Tổng</th>
          </tr>
        </thead>
        <tbody>
          ${exam.matrix
            .map(
              (m) => `
            <tr>
              <td><b>${formatMathForWord(m.topic)}</b></td>
              <td class="text-center">${m.recognitionPoints || 0}đ</td>
              <td class="text-center">${m.understandingPoints || 0}đ</td>
              <td class="text-center">${m.applicationPoints || 0}đ</td>
              <td class="text-center">${m.advancedPoints || 0}đ</td>
              <td class="text-center font-bold">${m.totalPoints || 0}đ</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
      `;
    }
  }

  return html;
}

/**
 * Saves and triggers download of a .docx file generated from HTML content
 */
async function saveWordDocument(htmlContent: string, fileName: string): Promise<void> {
  try {
    const docxBlob = await asBlob(htmlContent);
    downloadBlob(docxBlob as Blob, fileName);
  } catch (err) {
    console.warn('html-docx-js conversion failed, falling back to msword blob with docx mime-type:', err);
    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    downloadBlob(blob, fileName);
  }
}

/**
 * Downloads an Exam Structure as a clean Microsoft Word (.docx) document
 */
export async function exportExamToWord(
  exam: ExamStructure,
  mode: 'student' | 'teacher' | 'both' = 'student',
  options?: { includeSolutionsInQuestions?: boolean }
): Promise<void> {
  const includeSolutions = options?.includeSolutionsInQuestions ?? (mode === 'both');
  const modeName = mode === 'teacher'
    ? 'Dap_An'
    : includeSolutions
      ? 'De_Thi_Kem_Loi_Giai'
      : 'De_Thi';
  const fileName = `${sanitizeFileName(exam.examTitle)}_${modeName}_${exam.examCode || 'De01'}.docx`;

  const bodyContent = await generateExamWordHtml(exam, mode, options);
  let fullHtml = buildWordDocumentHtml(exam.examTitle, bodyContent);
  // Guarantee all SVGs in document are converted to Word raster images (<img src="data:image/png;base64,...">)
  fullHtml = await convertAllSvgsInHtmlToImages(fullHtml);

  await saveWordDocument(fullHtml, fileName);
}

/**
 * Downloads Personalized Homework as a Microsoft Word (.docx) document
 */
export async function exportHomeworkToWord(
  homework: PersonalizedHomework,
  mode: 'worksheet' | 'answerKey' | 'solution' | 'both' = 'worksheet'
): Promise<void> {
  const { day, month, year } = getHomeworkCreationDate(homework);
  const modeSuffix = mode === 'answerKey' || mode === 'solution' ? '_Dap_An' : mode === 'both' ? '_Tron_Bo' : '';
  const fileName = `${day}_${month}_${year}_Phieu_BTVN${modeSuffix}.docx`;

  let bodyHtml = `
  <table class="header-table">
    <tr>
      <td style="width: 60%;">
        <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; margin-bottom: 2pt;">
          ${formatMathForWord(homework.schoolName || 'TRƯỜNG TIỂU HỌC & THCS')}
        </p>
        <p style="font-size: 10pt; color: #555;">CLB Toán học Đồng hành cùng con</p>
      </td>
      <td style="width: 40%; text-align: right;">
        <p class="font-bold" style="font-size: 11pt; margin-bottom: 2pt;">HỌC TOÁN CÙNG THẦY THẮNG</p>
        <p style="font-size: 10pt; color: #c00000; font-weight: bold;">Hotline/Zalo: 0977.603.603</p>
      </td>
    </tr>
  </table>

  <h1>${formatMathForWord(homework.title)}</h1>
  <h2>Chủ đề: ${formatMathForWord(homework.topic)} • ${homework.gradeLevel}</h2>
  `;

  // Problems
  bodyHtml += `<h3>DANH SÁCH BÀI TẬP</h3>`;

  homework.problems.forEach((p, idx) => {
    bodyHtml += `
    <div style="margin-bottom: 14pt;">
      <p style="margin-bottom: 4pt;">
        <b>Bài ${p.questionNumber || idx + 1} (${p.points || 2} điểm) [Mức: ${p.difficulty}]:</b> ${formatMathForWord(p.question).replace(/\n/g, '<br/>')}
      </p>
    `;

    if (mode === 'worksheet' || mode === 'both') {
      if (p.showHint !== false && p.hint) {
        bodyHtml += `<p class="font-italic" style="font-size: 10.5pt; color: #666; margin-bottom: 4pt;">👉 Gợi ý: ${formatMathForWord(p.hint)}</p>`;
      }
      // Đã bỏ dòng kẻ dưới chữ bài giải ở phiếu bài tập về nhà - Phiếu chỉ có đề bài
    }

    if ((mode === 'answerKey' || mode === 'solution' || mode === 'both')) {
      const synced = cleanAndSyncHomeworkSolution(p.solutionSteps, p.finalAnswer);
      bodyHtml += `
      <div style="background-color: #f0f7f0; border-left: 3pt solid #008000; padding: 6pt; margin-top: 6pt;">
        <p class="font-bold" style="color: #008000; font-size: 11pt; margin-bottom: 3pt;">Hướng dẫn giải & Đáp án chi tiết:</p>
        ${p.keyFormula ? `<p style="margin-bottom: 2pt;"><b>Công thức:</b> ${formatMathForWord(p.keyFormula)}</p>` : ''}
        ${(synced.calculationSteps || [])
          .map((st) => `<p style="margin-bottom: 2pt;">• ${formatMathForWord(st)}</p>`)
          .join('')}
        <p style="font-weight: bold; color: #990000; margin-top: 4pt;">Đáp số: ${formatMathForWord(synced.finalAnswer)}</p>
      </div>
      `;
    }

    bodyHtml += `</div>`;
  });

  let fullHtml = buildWordDocumentHtml(homework.title, bodyHtml);
  fullHtml = await convertAllSvgsInHtmlToImages(fullHtml);
  await saveWordDocument(fullHtml, fileName);
}

/**
 * Downloads Math Solution as a Microsoft Word (.docx) document
 */
export async function exportMathSolutionToWord(solution: MathSolution): Promise<void> {
  const fileName = `Huong_Dan_Giai_${sanitizeFileName(solution.problemTitle || 'Bai_Giai')}.docx`;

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

  let bodyHtml = `
  <table class="header-table">
    <tr>
      <td style="width: 60%;">
        <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; margin-bottom: 2pt; color: #b45309;">
          CLB TOÁN HỌC THẦY THẮNG
        </p>
        <p style="font-size: 10pt; color: #555;">Rèn Kỹ Năng & Tư Duy Giải Toán Tiểu Học</p>
      </td>
      <td style="width: 40%; text-align: right;">
        <p class="font-bold" style="font-size: 11pt; margin-bottom: 2pt; color: #1e3a8a;">HỌC TOÁN CÙNG THẦY THẮNG</p>
        <p style="font-size: 10pt; color: #c00000; font-weight: bold;">Hotline/Zalo: 0977.603.603</p>
      </td>
    </tr>
  </table>

  <h1>HƯỚNG DẪN GIẢI CHI TIẾT</h1>
  <p style="text-align: center; font-size: 11pt; text-transform: uppercase; color: #4b5563; margin-bottom: 12pt;">
    ${headerMeta}
  </p>

  <p style="font-size: 13pt; margin-bottom: 10pt;">
    <b>${solution.problemTitle || 'Đề bài'}:</b> ${formatMathForWord(solution.recognizedProblemText)}
  </p>
  `;

  if (solution.givenAndTarget) {
    bodyHtml += `
    <div style="background-color: #f8fafc; border: 1pt solid #e2e8f0; padding: 6pt; margin-bottom: 10pt;">
      <p style="margin-bottom: 3pt;"><b>Tóm tắt:</b></p>
      ${(solution.givenAndTarget.given || []).map((g) => `<p style="margin-bottom: 2pt; margin-left: 10pt;">- ${formatMathForWord(g)}</p>`).join('')}
      <p style="margin-bottom: 0; margin-left: 10pt;">- Cần tìm: ${formatMathForWord(solution.givenAndTarget.toFind)}</p>
    </div>
    `;
  }

  if (cleanedMethodName || solution.coreFormula) {
    bodyHtml += `
    <div style="margin-bottom: 10pt;">
      ${cleanedMethodName ? `<p style="margin-bottom: 3pt;"><b>Phương pháp:</b> ${formatMathForWord(cleanedMethodName)}</p>` : ''}
      ${solution.coreFormula ? `<p style="margin-bottom: 3pt;"><b>Công thức:</b> ${formatMathForWord(solution.coreFormula)}</p>` : ''}
    </div>
    `;
  }

  bodyHtml += `
  <h2 style="color: #b91c1c; text-align: center; margin: 12pt 0 8pt 0; text-transform: uppercase; font-size: 14pt;">BÀI GIẢI</h2>
  <div style="margin-bottom: 14pt;">
    ${solution.diagramSvg && !solution.steps.some((s) => s.diagramSvg)
      ? `<div style="text-align: center; margin: 8pt 0;">${solution.diagramSvg}</div>`
      : ''}
    ${solution.steps
      .map(
        (step) => `
      <div style="margin-bottom: 8pt;">
        ${(step.explanation || step.title) ? `<p style="margin-bottom: 3pt; font-weight: 500;">${formatMathForWord(step.explanation || step.title)}</p>` : ''}
        ${step.diagramSvg ? `<div style="text-align: center; margin: 6pt 0;">${step.diagramSvg}</div>` : ''}
        ${step.mathLatex ? `<p style="margin-left: 20pt; font-weight: bold; margin-bottom: 3pt; color: #0f172a;">${formatMathForWord(step.mathLatex)}</p>` : ''}
      </div>
    `
      )
      .join('')}

    <p style="font-weight: bold; color: #b91c1c; margin-top: 12pt; font-size: 13pt; text-align: right;">
      Đáp số: ${formatMathForWord(solution.finalAnswer)}
    </p>
  </div>
  `;

  if (solution.verificationMethod) {
    bodyHtml += `
    <div style="border-top: 1pt dashed #ccc; padding-top: 8pt; margin-top: 10pt; color: #4b5563;">
      <p><b>* Kiểm tra lại:</b> ${formatMathForWord(solution.verificationMethod)}</p>
    </div>
    `;
  }

  bodyHtml += `
  <div style="text-align: center; margin-top: 20pt; font-size: 10pt; color: #6b7280; border-top: 1pt solid #e2e8f0; padding-top: 8pt;">
    Học Toán Cùng Thầy Thắng • Hotline/Zalo: 0977.603.603 • Rèn Kỹ Năng & Tư Duy Giải Toán Tiểu Học
  </div>
  `;

  let fullHtml = buildWordDocumentHtml(solution.problemTitle || 'Huong Dan Giai', bodyHtml);
  fullHtml = await convertAllSvgsInHtmlToImages(fullHtml);
  await saveWordDocument(fullHtml, fileName);
}

/**
 * Downloads Teacher Lesson Plan as a Microsoft Word (.docx) document
 * Supports 'teacher' mode (with detailed solution steps) and 'student' mode (with answer writing lines)
 */
export async function exportLessonPlanToWord(
  rawPlan: TeacherLessonPlan,
  mode: 'teacher' | 'student' = 'teacher'
): Promise<void> {
  const plan = ensureFourPageLessonPlan(rawPlan);
  const isTeacher = mode === 'teacher';
  const prefix = isTeacher ? 'Giao_An_Giao_Vien' : 'Phieu_Hoc_Sinh';
  const fileName = `${prefix}_${sanitizeFileName(plan.title)}.docx`;
  const clubName = plan.branding?.clubName || plan.schoolName || 'CÂU LẠC BỘ TOÁN ĐỒNG HÀNH';
  const hotline = plan.branding?.hotline || '0977.603.603';
  const teacherContact = plan.branding?.teacherContact || plan.teacherName || 'Thầy Đức Thắng - 0977.603.603';

  const cleanWordTitle = (rawTitle: string): string => {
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

  const cleanWordCurriculum = (rawCurriculum?: string): string => {
    if (!rawCurriculum) return 'Chương trình GDPT';
    const cleaned = rawCurriculum
      .replace(/chuẩn\s*(?:bộ\s*gd&?đt|bộ\s*gd\s*và\s*đt|bộ\s*gd|bgd&?đt)/gi, '')
      .replace(/\(\s*\)/g, '')
      .trim();
    return cleaned || 'Chương trình GDPT';
  };

  let bodyHtml = '';

  // If plan has pages (e.g. 4 pages matching sample)
  if (plan.pages && plan.pages.length > 0) {
    plan.pages.forEach((page, pIdx) => {
      const isFirstPage = page.pageNumber === 1 || pIdx === 0;
      const pageNum = page.pageNumber || pIdx + 1;
      const totalNum = page.totalPageCount || plan.pages!.length;

      if (pIdx > 0) {
        bodyHtml += `<br clear="all" style="page-break-before:always; mso-break-type:section-break;" />`;
      }

      bodyHtml += `
      <table class="header-table">
        <tr>
          <td style="width: 60%;">
            <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; margin-bottom: 2pt; color: #1e3a8a;">
              ● ${formatMathForWord(clubName)}
            </p>
            <p style="font-size: 10pt; color: #555;">Chương trình: ${formatMathForWord(cleanWordCurriculum(plan.curriculum))}</p>
          </td>
          <td style="width: 40%; text-align: right;">
            <p class="font-bold" style="font-size: 10.5pt; margin-bottom: 2pt; color: #dc2626;">PHIẾU BÀI TẬP - NĂM HỌC 2026-2027</p>
            <p style="font-size: 9.5pt; color: #475569;">Trang <b>${pageNum} / ${totalNum}</b></p>
          </td>
        </tr>
      </table>
      `;

      if (isFirstPage) {
        bodyHtml += `
        <h1>${formatMathForWord(cleanWordTitle(plan.title))}</h1>
        <h2>Môn: Toán - ${plan.gradeLevel} • Giáo viên: ${formatMathForWord(teacherContact)}</h2>
        `;

        if (isTeacher) {
          bodyHtml += `
          <div style="background-color: #f8fafc; border: 1pt solid #cbd5e1; padding: 6pt 10pt; margin-bottom: 10pt; font-size: 10pt; color: #334155;">
            <p><b>* Ghi chú sư phạm:</b> Phương pháp giải chuẩn cấp lớp (không dùng ẩn x vượt lớp).</p>
          </div>
          `;
        }

        if (!isTeacher) {
          bodyHtml += `
          <table class="border-table" style="margin-bottom: 10pt;">
            <tr>
              <td style="width: 60%;"><b>Họ và tên học sinh:</b> ................................................................</td>
              <td style="width: 40%;"><b>Lớp:</b> .................... <b>Trung tâm:</b> ${formatMathForWord(clubName)}</td>
            </tr>
          </table>
          `;
        }

        if (plan.generalTheory) {
          bodyHtml += `
          <div style="background-color: #1e3a8a; color: #ffffff; padding: 4pt 8pt; font-weight: bold; font-size: 10.5pt; margin-bottom: 4pt;">
            KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT
          </div>
          <div style="border: 1pt solid #cbd5e1; padding: 8pt 10pt; margin-bottom: 12pt; font-size: 10.5pt; line-height: 1.5; background-color: #ffffff;">
            ${formatMathForWord(plan.generalTheory).replace(/\n/g, '<br/>')}
          </div>
          `;
        }
      }

      if (page.stationTitle) {
        bodyHtml += `
        <div style="background-color: #1e3a8a; color: #ffffff; padding: 5pt 10pt; font-weight: bold; font-size: 11pt; text-transform: uppercase; margin: 8pt 0 6pt 0;">
          ${formatMathForWord(cleanWordTitle(page.stationTitle))} ${page.subHeader ? `- ${formatMathForWord(cleanWordTitle(page.subHeader))}` : ''}
        </div>
        `;
      }

      (page.sections || []).forEach((sec) => {
        if (sec.title && (!page.stationTitle || !page.stationTitle.includes(sec.title))) {
          bodyHtml += `<h2 style="color: #0f766e; text-align: left; margin: 8pt 0 4pt 0;">${formatMathForWord(cleanWordTitle(sec.title))}</h2>`;
        }
        if (sec.theoryContent) {
          bodyHtml += `
          <div style="background-color: #f0fdfa; border: 1pt solid #99f6e4; padding: 5pt 8pt; margin-bottom: 8pt; font-size: 10pt; color: #115e59;">
            <p><b>📌 Lý thuyết chuyên đề:</b> ${formatMathForWord(sec.theoryContent)}</p>
          </div>
          `;
        }

        (sec.items || []).forEach((item, itemIdx) => {
          bodyHtml += `
          <div style="border: 1pt solid #e2e8f0; padding: 6pt 8pt; margin-bottom: 8pt; background-color: #ffffff;">
            <p style="font-weight: bold; color: #1e3a8a; font-size: 10.5pt; margin-bottom: 3pt;">
              ${item.itemNumber || `Bài ${itemIdx + 1}`} ${item.itemTitle ? ` - ${formatMathForWord(cleanWordTitle(item.itemTitle))}` : ''} 
              <span style="font-size: 9pt; color: #64748b; font-weight: normal;">[${formatMathForWord(cleanWordTitle(item.problemType || ''))}]</span>
            </p>
            <p style="font-size: 10.5pt; margin-bottom: 5pt; line-height: 1.45;">${formatMathForWord(item.newProblemText)}</p>
          `;

          if (isTeacher) {
            if (item.solutionSteps && item.solutionSteps.length > 0) {
              bodyHtml += `
              <div style="background-color: #f0fdf4; border: 1pt solid #86efac; padding: 5pt 8pt; margin-top: 5pt;">
                <p style="font-weight: bold; color: #047857; margin-bottom: 3pt; font-size: 9.5pt;">💡 LỜI GIẢI CHI TIẾT (CHUẨN TIỂU HỌC - KHÔNG DÙNG ẨN X):</p>
                ${item.solutionSteps
                  .map(
                    (step, stepIdx) => `
                  <p style="margin-bottom: 2pt; font-size: 10pt;"><b>Bước ${step.stepNumber || stepIdx + 1}:</b> ${formatMathForWord(step.explanation)}</p>
                  ${step.mathLatex ? `<p style="margin-left: 12pt; font-weight: bold; color: #047857; font-size: 10pt;">${formatMathForWord(step.mathLatex)}</p>` : ''}
                `
                  )
                  .join('')}
                ${item.finalAnswer ? `<p style="font-weight: bold; color: #047857; margin-top: 4pt; font-size: 10pt;">🎯 Đáp số: ${formatMathForWord(item.finalAnswer)}</p>` : ''}
                ${item.verification ? `<p style="margin-top: 4pt; font-size: 9.5pt; color: #065f46; background-color: #ecfdf5; padding: 3pt 6pt; border-left: 2pt solid #10b981;"><b>🔍 Thử lại (Kiểm tra nghiệm):</b> ${formatMathForWord(item.verification)}</p>` : ''}
              </div>
              `;
            }
          }

          bodyHtml += `</div>`;
        });
      });

      bodyHtml += `
      <div style="text-align: center; margin-top: 10pt; font-size: 9pt; color: #64748b; border-top: 1pt solid #cbd5e1; padding-top: 5pt;">
        ${formatMathForWord(clubName)} • Hotline: ${hotline} • Trang ${pageNum} / ${totalNum}
      </div>
      `;
    });
  } else {
    // Linear sections export
    bodyHtml = `
    <table class="header-table">
      <tr>
        <td style="width: 60%;">
          <p class="font-bold" style="text-transform: uppercase; font-size: 11pt; margin-bottom: 2pt;">
            ${formatMathForWord(clubName)}
          </p>
          <p style="font-size: 10pt; color: #555;">Chương trình: ${formatMathForWord(cleanWordCurriculum(plan.curriculum))}</p>
        </td>
        <td style="width: 40%; text-align: right;">
          <p class="font-bold" style="font-size: 11pt; margin-bottom: 2pt;">GIÁO ÁN CHUYÊN ĐỀ</p>
          <p style="font-size: 10pt; color: #c00000; font-weight: bold;">Hotline: ${hotline}</p>
        </td>
      </tr>
    </table>

    <h1>${formatMathForWord(cleanWordTitle(plan.title))}</h1>
    <h2>Môn: Toán - ${plan.gradeLevel} • ${isTeacher ? 'BẢN GIÁO VIÊN' : 'BẢN HỌC SINH'}</h2>
    ${
      isTeacher
        ? `
    <div style="background-color: #f8fafc; border: 1pt solid #cbd5e1; padding: 6pt 10pt; margin-bottom: 12pt; font-size: 10pt; color: #334155;">
      <p><b>* Ghi chú sư phạm:</b> Phương pháp giải chuẩn cấp lớp (không dùng ẩn x vượt lớp).</p>
    </div>
    `
        : ''
    }
    `;

    if (!isTeacher) {
      bodyHtml += `
      <table class="border-table" style="margin-bottom: 12pt;">
        <tr>
          <td style="width: 60%;"><b>Họ và tên học sinh:</b> ................................................................</td>
          <td style="width: 40%;"><b>Lớp:</b> .................... <b>Trường:</b> ....................................</td>
        </tr>
      </table>
      `;
    }

    // Objectives
    if (plan.learningObjectives && (plan.learningObjectives.knowledge?.length || plan.learningObjectives.skills?.length)) {
      bodyHtml += `
      <h2 style="color: #1e3a8a; text-align: left; margin: 12pt 0 6pt 0;">I. MỤC TIÊU BÀI DẠY</h2>
      <div style="background-color: #f8fafc; border-left: 3pt solid #1e3a8a; padding: 6pt 10pt; margin-bottom: 10pt; font-size: 10.5pt;">
        ${plan.learningObjectives.knowledge?.length ? `<p><b>1. Về kiến thức:</b></p><ul>${plan.learningObjectives.knowledge.map((k) => `<li>${formatMathForWord(k)}</li>`).join('')}</ul>` : ''}
        ${plan.learningObjectives.skills?.length ? `<p><b>2. Về kỹ năng & năng lực:</b></p><ul>${plan.learningObjectives.skills.map((s) => `<li>${formatMathForWord(s)}</li>`).join('')}</ul>` : ''}
      </div>
      `;
    }

    // Theory
    if (plan.generalTheory) {
      bodyHtml += `
      <h2 style="color: #1e3a8a; text-align: left; margin: 12pt 0 6pt 0;">II. KIẾN THỨC TRỌNG TÂM & LÝ THUYẾT</h2>
      <div style="border: 1pt solid #cbd5e1; padding: 8pt 12pt; margin-bottom: 14pt; font-size: 11pt; line-height: 1.6; background-color: #ffffff;">
        ${formatMathForWord(plan.generalTheory).replace(/\n/g, '<br/>')}
      </div>
      `;
    }

    // Sections
    (plan.sections || []).forEach((sec, sIdx) => {
      bodyHtml += `
      <h2 style="color: #0f766e; text-align: left; margin: 14pt 0 6pt 0;">${formatMathForWord(cleanWordTitle(sec.title || `PHẦN ${sIdx + 1}`))}</h2>
      `;

      if (sec.theoryContent) {
        bodyHtml += `
        <div style="background-color: #f0fdfa; border: 1pt solid #99f6e4; padding: 6pt 10pt; margin-bottom: 10pt; font-size: 10.5pt; color: #115e59;">
          <p><b>📌 Lưu ý sư phạm & Lý thuyết:</b> ${formatMathForWord(sec.theoryContent)}</p>
        </div>
        `;
      }

      (sec.items || []).forEach((item, itemIdx) => {
        bodyHtml += `
        <div style="border: 1pt solid #e2e8f0; padding: 8pt 10pt; margin-bottom: 10pt; background-color: #ffffff;">
          <p style="font-weight: bold; color: #1e3a8a; font-size: 11pt; margin-bottom: 4pt;">
            ${item.itemNumber || `Bài ${itemIdx + 1}`} ${item.itemTitle ? ` - ${formatMathForWord(cleanWordTitle(item.itemTitle))}` : ''} 
            <span style="font-size: 9.5pt; color: #64748b; font-weight: normal;">[${formatMathForWord(cleanWordTitle(item.problemType || ''))}]</span>
          </p>
          <p style="font-size: 11pt; margin-bottom: 6pt; line-height: 1.5;">${formatMathForWord(item.newProblemText)}</p>
        `;

        if (isTeacher) {
          if (item.solutionSteps && item.solutionSteps.length > 0) {
            bodyHtml += `
            <div style="background-color: #f0fdf4; border: 1pt solid #86efac; padding: 6pt 10pt; margin-top: 6pt;">
              <p style="font-weight: bold; color: #047857; margin-bottom: 4pt; font-size: 10pt;">💡 BÀI GIẢI CHI TIẾT (KHÔNG DÙNG ẨN X VƯỢT LỚP):</p>
              ${item.solutionSteps
                .map(
                  (step, stepIdx) => `
                <p style="margin-bottom: 3pt; font-size: 10.5pt;"><b>Bước ${step.stepNumber || stepIdx + 1}:</b> ${formatMathForWord(step.explanation)}</p>
                ${step.mathLatex ? `<p style="margin-left: 15pt; font-weight: bold; color: #047857;">${formatMathForWord(step.mathLatex)}</p>` : ''}
              `
                )
                .join('')}
              ${item.finalAnswer ? `<p style="font-weight: bold; color: #047857; margin-top: 6pt;">🎯 Đáp số: ${formatMathForWord(item.finalAnswer)}</p>` : ''}
              ${item.verification ? `<p style="margin-top: 5pt; font-size: 10pt; color: #065f46; background-color: #ecfdf5; padding: 4pt 8pt; border-left: 2pt solid #10b981;"><b>🔍 Thử lại (Kiểm tra nghiệm):</b> ${formatMathForWord(item.verification)}</p>` : ''}
            </div>
            `;
          }
        }

        bodyHtml += `</div>`;
      });
    });

    bodyHtml += `
    <div style="text-align: center; margin-top: 24pt; font-size: 9.5pt; color: #64748b; border-top: 1pt solid #cbd5e1; padding-top: 8pt;">
      ${formatMathForWord(clubName)} • Hotline: ${hotline} • Rèn luyện kỹ năng và phát triển tư duy toán học
    </div>
    `;
  }

  let fullHtml = buildWordDocumentHtml(plan.title || 'Giao An Giao Vien', bodyHtml);
  fullHtml = await convertAllSvgsInHtmlToImages(fullHtml);
  await saveWordDocument(fullHtml, fileName);
}

