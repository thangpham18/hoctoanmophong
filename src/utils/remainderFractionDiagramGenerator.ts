/**
 * Remainder Fraction Tape Diagram Generator for Primary School Mathematics (Grade 4 & Grade 5)
 * Phương pháp Sơ đồ đoạn thẳng cho dạng toán:
 * "Phân số của số còn lại" / "Tính ngược từ cuối"
 * (Bài toán bán trứng, đọc sách, bán vải, tiêu tiền, xuất kho hàng hóa...)
 * 
 * Thiết kế chuẩn sư phạm MathExpress / SGK Toán Tiểu học GDPT 2018.
 */

export interface RemainderFractionStep {
  parts: number; // số phần bán/đọc/tiêu (ví dụ: 1 trong 1/4)
  totalParts: number; // tổng số phần chia (ví dụ: 4 trong 1/4)
  label: string; // ví dụ: "buổi sáng", "ngày thứ nhất", "lần 1"
  color?: string; // màu sắc ngoặc (mặc định xanh dương #2563eb)
}

export interface RemainderFractionConfig {
  initialLabel: string; // ví dụ: "Số trứng:", "Số trang sách:", "Số mét vải:"
  remainderLineLabel?: string; // ví dụ: "Số trứng còn lại\nsau buổi sáng:"
  step1: RemainderFractionStep;
  step2: RemainderFractionStep;
  remainderValue: number | string; // ví dụ: 24, 18, 40, 50000
  remainderUnit: string; // ví dụ: "quả", "trang", "m", "đồng", "tấn"
  remainderLabel?: string; // ví dụ: "24 quả", "30 trang"
}

/**
 * Vẽ dấu ngoặc nhọn nằm ngang chỉ xuống dưới { (Horizontal curly bracket pointing down)
 */
function drawHorizontalBracketDown(x1: number, x2: number, y: number, color: string): string {
  const midX = (x1 + x2) / 2;
  const tipY = y + 10;
  const hY = y + 5;
  const r = Math.min(8, Math.max(3, (x2 - x1) * 0.08));
  return `
    <path d="M ${x1} ${y}
             Q ${x1} ${hY}, ${x1 + r} ${hY}
             L ${midX - r} ${hY}
             Q ${midX - r * 0.4} ${hY}, ${midX} ${tipY}
             Q ${midX + r * 0.4} ${hY}, ${midX + r} ${hY}
             L ${x2 - r} ${hY}
             Q ${x2} ${hY}, ${x2} ${y}"
          fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  `.trim();
}

/**
 * Sinh mã SVG Sơ đồ đoạn thẳng chuẩn sư phạm cho bài toán Phân số của số còn lại
 */
export function generateRemainderFractionDiagramSvg(config: RemainderFractionConfig): string {
  const svgWidth = 720;
  const svgHeight = 185;

  const y1 = 35; // Tọa độ Y của dòng 1 (Số ban đầu)
  const y2 = 125; // Tọa độ Y của dòng 2 (Số còn lại sau lần 1)

  const line1StartX = 200;
  const line1EndX = 620;
  const line1TotalWidth = line1EndX - line1StartX;

  const step1TotalParts = Math.max(2, Math.min(10, config.step1.totalParts || 4));
  const step1UsedParts = Math.max(1, Math.min(step1TotalParts - 1, config.step1.parts || 1));
  const step1PartWidth = line1TotalWidth / step1TotalParts;

  // Điểm cắt của bước 1 trên dòng 1 (nơi bắt đầu phần còn lại)
  const step1CutX = line1StartX + step1UsedParts * step1PartWidth;

  // Dòng 2 bắt đầu tại đúng step1CutX và kết thúc tại line1EndX
  const line2StartX = step1CutX;
  const line2EndX = line1EndX;
  const line2TotalWidth = line2EndX - line2StartX;

  const step2TotalParts = Math.max(2, Math.min(10, config.step2.totalParts || 5));
  const step2UsedParts = Math.max(1, Math.min(step2TotalParts - 1, config.step2.parts || 3));
  const step2PartWidth = line2TotalWidth / step2TotalParts;

  // Điểm cắt của bước 2 trên dòng 2
  const step2CutX = line2StartX + step2UsedParts * step2PartWidth;

  const strokeMain = '#1e293b'; // Màu đen xanh đậm nét cho đoạn thẳng và vạch chia
  const blueColor = config.step1.color || '#2563eb';
  const orangeColor = config.step2.color || '#ea580c';
  const greenColor = '#16a34a';

  let svgElements = '';

  // 1. DÒNG 1: Nhãn đại lượng ban đầu
  svgElements += `
    <!-- Nhãn dòng 1 -->
    <text x="${line1StartX - 14}" y="${y1 + 5}" text-anchor="end" 
          font-family="'Times New Roman', Georgia, serif" 
          font-size="15" font-weight="bold" fill="${strokeMain}">${config.initialLabel || 'Số trứng:'}</text>
  `;

  // Đoạn thẳng chính dòng 1
  svgElements += `
    <!-- Đoạn thẳng dòng 1 -->
    <line x1="${line1StartX}" y1="${y1}" x2="${line1EndX}" y2="${y1}" 
          stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>
  `;

  // Các vạch đứng chia phần trên dòng 1
  for (let i = 0; i <= step1TotalParts; i++) {
    const xNode = line1StartX + i * step1PartWidth;
    svgElements += `
      <line x1="${xNode}" y1="${y1 - 7.5}" x2="${xNode}" y2="${y1 + 7.5}" 
            stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  }

  // Dấu ngoặc nhọn dòng 1 (Bước 1: ví dụ buổi sáng)
  svgElements += `
    <!-- Ngoặc và chữ bước 1 -->
    ${drawHorizontalBracketDown(line1StartX, step1CutX, y1 + 10, blueColor)}
    <text x="${(line1StartX + step1CutX) / 2}" y="${y1 + 33}" text-anchor="middle" 
          font-family="'Times New Roman', Georgia, serif" 
          font-size="14" font-style="italic" fill="${blueColor}">${config.step1.label || 'buổi sáng'}</text>
  `;

  // 2. ĐƯỜNG GIÓNG NÉT ĐỨT (Vertical Dashed Drop Lines)
  // Gióng từ vị trí còn lại của dòng 1 xuống đúng điểm bắt đầu và kết thúc của dòng 2
  svgElements += `
    <!-- Đường gióng nét đứt từ dòng 1 xuống dòng 2 -->
    <line x1="${step1CutX}" y1="${y1}" x2="${step1CutX}" y2="${y2}" 
          stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4"/>
    <line x1="${line1EndX}" y1="${y1}" x2="${line1EndX}" y2="${y2}" 
          stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4"/>
  `;

  // 3. DÒNG 2: Nhãn số còn lại
  const remLabel = config.remainderLineLabel || `Số còn lại\nsau ${config.step1.label || 'lần 1'}:`;
  const labelLines = remLabel.split('\n');

  svgElements += `
    <!-- Nhãn dòng 2 -->
    <text x="${line2StartX - 14}" y="${y2 - 6}" text-anchor="end" 
          font-family="'Times New Roman', Georgia, serif" 
          font-size="14" font-weight="bold" fill="${strokeMain}">
      ${labelLines.map((line, idx) => `<tspan x="${line2StartX - 14}" dy="${idx === 0 ? 0 : 18}">${line}</tspan>`).join('')}
    </text>
  `;

  // Đoạn thẳng chính dòng 2
  svgElements += `
    <!-- Đoạn thẳng dòng 2 -->
    <line x1="${line2StartX}" y1="${y2}" x2="${line2EndX}" y2="${y2}" 
          stroke="${strokeMain}" stroke-width="2.6" stroke-linecap="round"/>
  `;

  // Các vạch đứng chia phần trên dòng 2
  for (let j = 0; j <= step2TotalParts; j++) {
    const xNode = line2StartX + j * step2PartWidth;
    svgElements += `
      <line x1="${xNode}" y1="${y2 - 7.5}" x2="${xNode}" y2="${y2 + 7.5}" 
            stroke="${strokeMain}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  }

  // Dấu ngoặc nhọn bước 2 (ví dụ: buổi chiều)
  svgElements += `
    <!-- Ngoặc và chữ bước 2 -->
    ${drawHorizontalBracketDown(line2StartX, step2CutX, y2 + 10, orangeColor)}
    <text x="${(line2StartX + step2CutX) / 2}" y="${y2 + 33}" text-anchor="middle" 
          font-family="'Times New Roman', Georgia, serif" 
          font-size="14" font-style="italic" fill="${orangeColor}">${config.step2.label || 'buổi chiều'}</text>
  `;

  // Dấu ngoặc nhọn phần còn lại (ví dụ: 24 quả)
  const remainderText = config.remainderLabel || `${config.remainderValue} ${config.remainderUnit || ''}`.trim();
  svgElements += `
    <!-- Ngoặc và chữ phần còn lại -->
    ${drawHorizontalBracketDown(step2CutX, line2EndX, y2 + 10, greenColor)}
    <text x="${(step2CutX + line2EndX) / 2}" y="${y2 + 33}" text-anchor="middle" 
          font-family="'Times New Roman', Georgia, serif" 
          font-size="14.5" font-weight="bold" fill="${greenColor}">${remainderText}</text>
  `;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgHeight}" 
     width="${Math.min(svgWidth, 680)}" height="${Math.round(svgHeight * (Math.min(svgWidth, 680) / svgWidth))}" 
     class="mx-auto block select-none my-3" style="max-width: 100%; height: auto;">
  ${svgElements}
</svg>`.trim();
}

/**
 * Bộ nhận diện thông minh bài toán "Phân số của số còn lại" / "Tính ngược từ cuối"
 */
export function detectRemainderFractionConfig(
  questionText: string,
  solutionText: string = ''
): RemainderFractionConfig | null {
  if (!questionText && !solutionText) return null;
  const combined = (questionText + ' ' + solutionText).toLowerCase();

  // Bắt buộc phải có yếu tố "còn lại" hoặc "số còn lại"
  const hasRemainderKeyword =
    combined.includes('còn lại') ||
    combined.includes('số còn lại') ||
    combined.includes('phần còn lại') ||
    combined.includes('bán nốt') ||
    combined.includes('đọc nốt');

  if (!hasRemainderKeyword) return null;

  // 1. Trích xuất tên đại lượng và nhãn
  let initialLabel = 'Số ban đầu:';
  let entityWord = '';
  let unit = '';

  if (combined.includes('trứng')) {
    initialLabel = 'Số trứng:';
    entityWord = 'trứng';
    unit = 'quả';
  } else if (combined.includes('vải') || combined.includes('tấm vải')) {
    initialLabel = 'Số mét vải:';
    entityWord = 'vải';
    unit = 'm';
  } else if (combined.includes('sách') || combined.includes('trang')) {
    initialLabel = 'Số trang sách:';
    entityWord = 'trang sách';
    unit = 'trang';
  } else if (combined.includes('tiền')) {
    initialLabel = 'Số tiền:';
    entityWord = 'tiền';
    unit = 'đồng';
  } else if (combined.includes('gạo')) {
    initialLabel = 'Số bao gạo:';
    entityWord = 'gạo';
    unit = 'bao';
  } else if (combined.includes('dầu') || combined.includes('nước')) {
    initialLabel = 'Số lít dầu:';
    entityWord = 'dầu';
    unit = 'lít';
  }

  // 2. Nhận diện Phân số Lần 1 (Step 1)
  let step1Parts = 0;
  let step1TotalParts = 0;
  let step1Label = 'buổi sáng';

  const frac1Match =
    combined.match(/(buổi\s+sáng|ngày\s+thứ\s+nhất|ngày\s+đầu|lần\s+thứ\s+nhất|lần\s+1|ngày\s+1)[^\d]*?(\d+)\s*[/:]\s*(\d+)/i) ||
    combined.match(/(\d+)\s*[/:]\s*(\d+)[^.]*?(buổi\s+sáng|ngày\s+thứ\s+nhất|ngày\s+đầu|lần\s+thứ\s+nhất|lần\s+1|ngày\s+1)/i) ||
    combined.match(/(?:bán|đọc|tiêu|dùng|xuất)\s*(\d+)\s*[/:]\s*(\d+)\s*(?:số|tổng)/i);

  if (frac1Match) {
    if (frac1Match[2] && frac1Match[3]) {
      step1Parts = parseInt(frac1Match[2], 10);
      step1TotalParts = parseInt(frac1Match[3], 10);
      if (frac1Match[1] && isNaN(parseInt(frac1Match[1], 10))) {
        step1Label = frac1Match[1].trim();
      }
    } else if (frac1Match[1] && frac1Match[2]) {
      step1Parts = parseInt(frac1Match[1], 10);
      step1TotalParts = parseInt(frac1Match[2], 10);
    }
  }

  // 3. Nhận diện Phân số Lần 2 (Step 2 - Phân số của số còn lại)
  let step2Parts = 0;
  let step2TotalParts = 0;
  let step2Label = 'buổi chiều';

  const frac2Match =
    combined.match(/(buổi\s+chiều|ngày\s+thứ\s+hai|lần\s+thứ\s+hai|lần\s+2|ngày\s+2)[^\d]*?(\d+)\s*[/:]\s*(\d+)[^.]*?còn\s+lại/i) ||
    combined.match(/(\d+)\s*[/:]\s*(\d+)[^.]*?còn\s+lại[^.]*?(buổi\s+chiều|ngày\s+thứ\s+hai|lần\s+thứ\s+hai|lần\s+2|ngày\s+2)/i) ||
    combined.match(/(\d+)\s*[/:]\s*(\d+)\s*số\s+[a-zà-ỹ\s]*còn\s+lại/i);

  if (frac2Match) {
    if (frac2Match[2] && frac2Match[3]) {
      step2Parts = parseInt(frac2Match[2], 10);
      step2TotalParts = parseInt(frac2Match[3], 10);
      if (frac2Match[1] && isNaN(parseInt(frac2Match[1], 10))) {
        step2Label = frac2Match[1].trim();
      }
    } else if (frac2Match[1] && frac2Match[2]) {
      step2Parts = parseInt(frac2Match[1], 10);
      step2TotalParts = parseInt(frac2Match[2], 10);
    }
  }

  // 4. Nhận diện Số lượng còn lại cuối cùng (Remainder)
  let remainderValue: number | string = 0;
  let remUnit = unit;

  const remMatch =
    combined.match(/(?:buổi\s+tối|ngày\s+thứ\s+ba|lần\s+thứ\s+ba|lần\s+3|cuối\s+cùng|còn\s+lại|bán\s+nốt|đọc\s+nốt)[^\d]*?(\d+(?:[\s.,]\d+)?)\s*(quả|trang|m|mét|đồng|tấn|tạ|kg|lít|bao)?/i) ||
    combined.match(/(\d+(?:[\s.,]\d+)?)\s*(quả|trang|m|mét|đồng|tấn|kg|lít|bao)\s*(?:thì\s+vừa\s+hết|thì\s+hết|vừa\s+hết|còn\s+lại)/i);

  if (remMatch) {
    if (remMatch[1] && !isNaN(parseFloat(remMatch[1].replace(/\s/g, '').replace(',', '.')))) {
      remainderValue = remMatch[1].trim();
      if (remMatch[2]) remUnit = remMatch[2].trim();
    }
  }

  // Nếu không đủ cả 2 phân số của số còn lại thì không phải dạng này
  if (step1TotalParts <= 0 || step2TotalParts <= 0 || !remainderValue) {
    return null;
  }

  // Chuẩn hóa nhãn dòng 2
  const remainderLineLabel = entityWord
    ? `Số ${entityWord} còn lại\nsau ${step1Label}:`
    : `Số còn lại\nsau ${step1Label}:`;

  return {
    initialLabel,
    remainderLineLabel,
    step1: {
      parts: step1Parts,
      totalParts: step1TotalParts,
      label: step1Label,
    },
    step2: {
      parts: step2Parts,
      totalParts: step2TotalParts,
      label: step2Label,
    },
    remainderValue,
    remainderUnit: remUnit || 'quả',
    remainderLabel: `${remainderValue} ${remUnit || ''}`.trim(),
  };
}

/**
 * Tự động gắn sơ đồ đoạn thẳng "Phân số của số còn lại" vào đối tượng lời giải
 */
export function enrichSolutionWithRemainderFractionDiagram(solution: any, questionText: string = ''): any {
  if (!solution) return solution;

  const stepsText = Array.isArray(solution.steps)
    ? solution.steps.map((s: any) => (s?.title || '') + ' ' + (s?.explanation || '')).join(' ')
    : Array.isArray(solution.solutionSteps)
    ? solution.solutionSteps.join(' ')
    : '';

  const qText = questionText || solution.question || solution.recognizedProblemText || solution.problemTitle || '';
  const config = detectRemainderFractionConfig(qText, stepsText);
  if (!config) return solution;

  const svg = generateRemainderFractionDiagramSvg(config);
  if (!svg) return solution;

  // 1. Dạng mảng đối tượng steps (MathSolverView)
  if (Array.isArray(solution.steps)) {
    const rawSteps = [...solution.steps];
    const filteredSteps: any[] = [];
    let attached = false;

    for (let i = 0; i < rawSteps.length; i++) {
      const st = rawSteps[i];
      if (!st || typeof st !== 'object') continue;
      const combined = ((st.title || '') + ' ' + (st.explanation || '')).toLowerCase();
      const isDiagram = combined.includes('sơ đồ') || combined.includes('ta có sơ đồ') || !!st.diagramSvg;

      if (isDiagram) {
        if (!attached) {
          filteredSteps.push({
            ...st,
            title: 'Ta có sơ đồ:',
            explanation: 'Ta có sơ đồ:',
            diagramSvg: svg,
            mathLatex: '',
          });
          attached = true;
        }
        continue;
      }
      filteredSteps.push(st);
    }

    if (!attached) {
      filteredSteps.unshift({
        stepNumber: 1,
        title: 'Ta có sơ đồ:',
        explanation: 'Ta có sơ đồ:',
        mathLatex: '',
        diagramSvg: svg,
        pedagogicalNote: `Quan sát sơ đồ đoạn thẳng: coi toàn bộ là ${config.step1.totalParts} phần bằng nhau, phần còn lại sau ${config.step1.label} chia thành ${config.step2.totalParts} phần bằng nhau.`,
      });
    }

    // Đánh lại số thứ tự bước
    for (let i = 0; i < filteredSteps.length; i++) {
      filteredSteps[i].stepNumber = i + 1;
    }

    return {
      ...solution,
      methodName: 'Phương pháp Sơ đồ đoạn thẳng (Phân số của số còn lại)',
      diagramSvg: svg,
      svgDiagram: svg,
      steps: filteredSteps,
    };
  }

  // 2. Dạng chuỗi (Exam / Homework)
  if (Array.isArray(solution.solutionSteps)) {
    const updatedSteps = [...solution.solutionSteps];
    const diagramText = `Ta có sơ đồ:\n${svg}`;
    let foundIdx = -1;
    for (let i = 0; i < updatedSteps.length; i++) {
      const s = updatedSteps[i] || '';
      if (s.toLowerCase().includes('sơ đồ') || s.toLowerCase().includes('ta có sơ đồ')) {
        foundIdx = i;
        break;
      }
    }

    if (foundIdx >= 0) {
      if (!updatedSteps[foundIdx].includes('<svg')) {
        updatedSteps[foundIdx] = `${updatedSteps[foundIdx]}\n${svg}`;
      }
    } else {
      updatedSteps.unshift(diagramText);
    }

    return {
      ...solution,
      diagramSvg: svg,
      svgDiagram: svg,
      solutionSteps: updatedSteps,
    };
  }

  return {
    ...solution,
    diagramSvg: svg,
    svgDiagram: svg,
  };
}
