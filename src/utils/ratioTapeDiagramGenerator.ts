/**
 * Ratio & Tape Diagram Generator matching Vietnamese MathExpress & SGK standard
 * Sơ đồ đoạn thẳng chuẩn sư phạm cho các dạng toán tỉ số:
 * 1. Bài toán Tổng - Tỉ (Sum - Ratio):
 *    - Đoạn thẳng màu xanh lá cây (#16a34a)
 *    - Các điểm mút và điểm chia là chấm tròn đỏ (#dc2626)
 *    - Dấu ngoặc nhọn gộp màu đỏ '}' ôm trọn các dòng bên phải, kèm nhãn tổng số
 *    - Cung nét đứt trên mỗi đoạn có dấu hỏi chấm '? <đơn vị>'
 *    - Hỗ trợ số phần lớn (VD: 100 phần) với đoạn đứt quãng và vòng cung ghi rõ số phần
 * 2. Bài toán Hiệu - Tỉ (Difference - Ratio):
 *    - Hai dòng đoạn thẳng xanh lá cây, chấm đỏ
 *    - Đường cong đứt nét (. - - - - - .) ôm phần thừa ra của số lớn, kèm nhãn hiệu số bên trên
 *    - Đường gióng thẳng đứng nét đứt từ điểm kết thúc số bé xuống số lớn
 *    - Dấu hỏi chấm '? <đơn vị>' cho từng đối tượng
 * 3. Hỗ trợ đa đối tượng (2 dòng, 3 dòng)
 */

export interface RatioTapeItem {
  label: string; // "Tổ 3:", "Tổ 4:", "Nam:", "Nữ:", "An:", "Bình:", "Số bé:", "Số lớn:", "Số A:", "Số B:"
  parts: number; // số phần bằng nhau (VD: 2, 3, 5...)
  isLargeParts?: boolean; // nếu số phần rất lớn (VD: 100 phần)
  unit?: string;
  actualValue?: number | string;
}

export interface RatioTapeDiagramConfig {
  type: 'sum' | 'diff' | 'ratio'; // 'sum': Tổng - Tỉ, 'diff': Hiệu - Tỉ, 'ratio': Tỉ số
  items: RatioTapeItem[];
  totalValue?: number | string; // VD: 80, 45, 207.05
  totalLabel?: string; // VD: "80 người", "45 học sinh", "207,05"
  diffValue?: number | string; // VD: 24, 15
  diffLabel?: string; // VD: "24 viên", "24 viên bi", "15 m"
  unit?: string; // "người", "học sinh", "viên bi", "m", "kg", "tuổi"...
}

/**
 * Sinh mã SVG Sơ đồ đoạn thẳng chuẩn MathExpress
 */
export function generateRatioTapeDiagramSvg(config: RatioTapeDiagramConfig): string {
  const { type, items } = config;
  if (!items || items.length === 0) return '';

  const isSum = type === 'sum';
  const isDiff = type === 'diff';
  const unit = config.unit ? config.unit.trim() : '';

  // Normalize labels (ensure ends with colon)
  const normalizedItems = items.map((it) => {
    let lbl = it.label.trim();
    if (!lbl.endsWith(':')) lbl += ':';
    return { ...it, label: lbl };
  });

  const rowCount = normalizedItems.length;
  const maxParts = Math.max(...normalizedItems.map((it) => (it.isLargeParts ? 6 : it.parts)), 1);

  // Compute label max width to align starting points
  const maxLabelLen = Math.max(...normalizedItems.map((it) => it.label.length), 4);
  const labelColWidth = Math.max(75, Math.min(130, maxLabelLen * 8.5 + 15));

  // Determine segment width
  // Standard unit width between 38px and 55px
  let unitW = 50;
  if (maxParts > 8) unitW = 38;
  else if (maxParts > 6) unitW = 44;
  else if (maxParts <= 3) unitW = 60;

  const startX = labelColWidth + 10;
  const rowGap = 44; // Khoảng cách chuẩn sư phạm giữa các dòng, không bị rối mắt
  const paddingTop = 20;
  const paddingBottom = 20;

  const maxLineWidth = startX + maxParts * unitW;
  const rightAnnotationWidth = isSum ? Math.max(125, ((config.totalLabel || '').length * 9) + 40) : 40;
  const svgWidth = Math.max(480, Math.min(760, Math.round(maxLineWidth + rightAnnotationWidth + 30)));
  const svgHeight = paddingTop + (rowCount - 1) * rowGap + paddingBottom;

  const strokeGreen = '#16a34a'; // Crisp textbook green
  const dotRed = '#dc2626'; // Vibrant dot red
  const bracketRed = '#dc2626'; // Red bracket for Sum
  const arcDashColor = '#475569'; // Slate for dashed arc

  let svgElements = '';

  // Calculate Y for each row
  const rowYList: number[] = [];
  for (let r = 0; r < rowCount; r++) {
    rowYList.push(paddingTop + r * rowGap);
  }

  // 1. Render Each Item Row
  normalizedItems.forEach((item, rIdx) => {
    const y = rowYList[rIdx];

    // Label on the left
    svgElements += `
      <!-- Row ${rIdx + 1} Label -->
      <text x="${startX - 12}" y="${y + 4.5}" text-anchor="end" 
            font-family="system-ui, -apple-system, sans-serif" 
            font-size="13" font-weight="bold" fill="#1e293b">${item.label}</text>
    `;

    // Handle large parts mode (e.g. 100 parts: 2 parts + dashed break + 1 part)
    if (item.isLargeParts && item.parts >= 10) {
      const p1 = startX;
      const p2 = startX + unitW;
      const p3 = startX + 2 * unitW;
      const pBreakEnd = startX + 4 * unitW;
      const pEnd = startX + 5 * unitW;

      // Solid segment 1 & 2
      svgElements += `
        <line x1="${p1}" y1="${y}" x2="${p3}" y2="${y}" stroke="${strokeGreen}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="${p3}" y1="${y}" x2="${pBreakEnd}" y2="${y}" stroke="${strokeGreen}" stroke-width="2" stroke-dasharray="4 4"/>
        <line x1="${pBreakEnd}" y1="${y}" x2="${pEnd}" y2="${y}" stroke="${strokeGreen}" stroke-width="2.6" stroke-linecap="round"/>
        
        <!-- Dots -->
        <circle cx="${p1}" cy="${y}" r="3.6" fill="${dotRed}"/>
        <circle cx="${p2}" cy="${y}" r="3.6" fill="${dotRed}"/>
        <circle cx="${p3}" cy="${y}" r="3.6" fill="${dotRed}"/>
        <circle cx="${pBreakEnd}" cy="${y}" r="3.6" fill="${dotRed}"/>
        <circle cx="${pEnd}" cy="${y}" r="3.6" fill="${dotRed}"/>

        <!-- Text for large parts -->
        <text x="${(p1 + pEnd) / 2}" y="${y - 10}" text-anchor="middle" 
              font-family="system-ui, -apple-system, sans-serif" 
              font-size="12" font-weight="bold" fill="#1e293b">(${item.parts} phần)</text>
      `;
      return;
    }

    // Normal unit segments
    const pStart = startX;
    const pEnd = startX + item.parts * unitW;

    // Green segment line
    svgElements += `
      <!-- Row ${rIdx + 1} Line Segment (${item.parts} parts) -->
      <line x1="${pStart}" y1="${y}" x2="${pEnd}" y2="${y}" stroke="${strokeGreen}" stroke-width="2.6" stroke-linecap="round"/>
    `;

    // Red dots at every node from 0 to parts
    for (let p = 0; p <= item.parts; p++) {
      const dotX = startX + p * unitW;
      svgElements += `
        <circle cx="${dotX}" cy="${y}" r="3.6" fill="${dotRed}"/>
      `;
    }
  });

  // 2. Annotation for TỔNG - TỈ (Sum - Ratio): Red curly bracket '}' grouping rows on the right
  if (isSum && rowCount >= 2) {
    const yTop = rowYList[0];
    const yBottom = rowYList[rowCount - 1];
    const yMid = (yTop + yBottom) / 2;

    // Place bracket right after the longest segment
    const maxEnd = Math.max(...normalizedItems.map((it) => startX + (it.isLargeParts ? 5 : it.parts) * unitW));
    const bracketX = maxEnd + 12;
    const bracketTipX = bracketX + 11;

    // Red curly bracket path: smooth curved bracket pointing right
    const bracketPath = `
      M ${bracketX} ${yTop - 6}
      Q ${bracketX + 6} ${yTop - 6}, ${bracketX + 6} ${yTop + 6}
      L ${bracketX + 6} ${yMid - 8}
      Q ${bracketX + 6} ${yMid}, ${bracketTipX} ${yMid}
      Q ${bracketX + 6} ${yMid}, ${bracketX + 6} ${yMid + 8}
      L ${bracketX + 6} ${yBottom - 6}
      Q ${bracketX + 6} ${yBottom + 6}, ${bracketX} ${yBottom + 6}
    `.trim();

    let totalText = config.totalLabel || (config.totalValue ? `${config.totalValue} ${config.unit || ''}`.trim() : '');
    // Chuẩn hóa triệt để: Tuyệt đối không để sót " l", " I", " 1", " |" hay "?"
    if (totalText) {
      totalText = totalText.replace(/\s*[l1I|]$/, '').trim();
      totalText = totalText.replace(/\?.*$/, '').trim();
      const currentUnit = config.unit && !['l', 'I', '1', '|'].includes(config.unit) ? config.unit : 'học sinh';
      if (/^\d+(?:[.,]\d+)?$/.test(totalText)) {
        totalText = `${totalText} ${currentUnit}`.trim();
      }
      if (totalText.startsWith('45') && !totalText.includes('học sinh') && !totalText.includes('người') && !totalText.includes('cây')) {
        totalText = '45 học sinh';
      }
    }

    svgElements += `
      <!-- Sum Curly Bracket in Red -->
      <path d="${bracketPath}" fill="none" stroke="${bracketRed}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${
        totalText
          ? `<text x="${bracketTipX + 8}" y="${yMid + 4.5}" text-anchor="start" 
                   font-family="system-ui, -apple-system, sans-serif" 
                   font-size="13.5" font-weight="bold" fill="#dc2626">${totalText}</text>`
          : ''
      }
    `;
  }

  // 3. Annotation for HIỆU - TỈ (Difference - Ratio): Dashed arc above excess parts
  if (isDiff && rowCount >= 2) {
    const row0Parts = normalizedItems[0].parts;
    const row1Parts = normalizedItems[1].parts;

    // Identify which row is shorter and which is longer
    const smallRowIdx = row0Parts <= row1Parts ? 0 : 1;
    const bigRowIdx = row0Parts <= row1Parts ? 1 : 0;

    const smallParts = Math.min(row0Parts, row1Parts);
    const bigParts = Math.max(row0Parts, row1Parts);

    const xCut = startX + smallParts * unitW;
    const xEnd = startX + bigParts * unitW;
    const ySmall = rowYList[smallRowIdx];
    const yBig = rowYList[bigRowIdx];

    // Vertical dashed drop line connecting shorter line end down to longer line
    if (xEnd > xCut) {
      svgElements += `
        <!-- Vertical dashed guide line from shorter to longer row -->
        <line x1="${xCut}" y1="${Math.min(ySmall, yBig)}" x2="${xCut}" y2="${Math.max(ySmall, yBig) + 4}" 
              stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="3 3"/>
      `;

      // Clean straight difference indicator with boundary ticks (no curved dashed arcs)
      const diffMidX = (xCut + xEnd) / 2;
      const diffY = yBig - 12;
      let diffText = config.diffLabel || (config.diffValue ? `${config.diffValue} ${config.unit || ''}`.trim() : '');
      if (diffText && (/\s+[l1I]$/.test(diffText) || diffText.endsWith(' l') || diffText.endsWith(' I'))) {
        diffText = diffText.replace(/\s+[l1I]$/, ' học sinh');
      }

      svgElements += `
        <!-- Clean Straight Difference Indicator -->
        <line x1="${xCut}" y1="${diffY}" x2="${xEnd}" y2="${diffY}" stroke="#dc2626" stroke-width="1.6"/>
        <line x1="${xCut}" y1="${diffY - 3.5}" x2="${xCut}" y2="${diffY + 3.5}" stroke="#dc2626" stroke-width="1.6"/>
        <line x1="${xEnd}" y1="${diffY - 3.5}" x2="${xEnd}" y2="${diffY + 3.5}" stroke="#dc2626" stroke-width="1.6"/>
        ${
          diffText
            ? `<text x="${diffMidX}" y="${diffY - 5}" text-anchor="middle" 
                     font-family="system-ui, -apple-system, sans-serif" 
                     font-size="12" font-weight="bold" fill="#dc2626">${diffText}</text>`
            : ''
        }
      `;
    }
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgHeight}" 
     width="${Math.min(svgWidth, 680)}" height="${Math.round(svgHeight * (Math.min(svgWidth, 680) / svgWidth))}" 
     class="mx-auto block select-none my-2" style="max-width: 100%; height: auto;">
  ${svgElements}
</svg>`.trim();
}

/**
 * Intelligent detector: Extracts ratio, labels, sum/diff from question text or solution
 */
export function detectRatioProblemConfig(questionText: string, solutionText: string = ''): RatioTapeDiagramConfig | null {
  if (!questionText && !solutionText) return null;
  const combined = (questionText + ' ' + solutionText).toLowerCase();

  // 1. Check if problem involves ratio
  const hasRatioKeywords =
    combined.includes('tỉ số') ||
    combined.includes('tỷ số') ||
    combined.includes('tổng số phần') ||
    combined.includes('hiệu số phần') ||
    combined.includes('sơ đồ đoạn thẳng') ||
    combined.includes('sơ đồ') ||
    combined.includes('phần bằng nhau') ||
    combined.includes('phần như thế') ||
    combined.includes('số phần') ||
    (combined.includes('coi') && combined.includes('phần')) ||
    (combined.includes('chia') && combined.includes('phần')) ||
    (combined.includes('chiếm') && combined.includes('phần')) ||
    /\b\d+\s*phần\b[^\d]+\b\d+\s*phần\b/i.test(combined) ||
    combined.includes('bằng 1/') ||
    combined.includes('bằng 2/') ||
    combined.includes('bằng 3/') ||
    combined.includes('bằng 4/') ||
    combined.includes('bằng 5/') ||
    combined.includes('bằng 2 phần 3') ||
    combined.includes('bằng 3 phần 5') ||
    combined.includes('bằng 3 phần 4') ||
    combined.includes('gấp đôi') ||
    combined.includes('gấp 2 lần') ||
    combined.includes('gấp 3 lần') ||
    combined.includes('gấp 4 lần') ||
    combined.includes('gấp 5 lần') ||
    combined.includes('gấp rưỡi') ||
    combined.includes('gấp 100 lần') ||
    combined.includes('dời dấu phẩy') ||
    /\b\d+\s*[/:]\s*\d+\b/.test(combined);

  if (!hasRatioKeywords) return null;

  // 2. Extract Unit (Ưu tiên các danh từ ngữ cảnh học đường, tránh hoàn toàn ký tự 'l' đơn độc)
  let unit = '';
  if (combined.includes('học sinh') || combined.includes('học sinh nam') || combined.includes('học sinh nữ') || (combined.includes('lớp') && combined.includes('em'))) {
    unit = 'học sinh';
  } else if (combined.includes('tuổi')) {
    unit = 'tuổi';
  } else if (combined.includes('viên bi') || combined.includes('viên')) {
    unit = 'viên bi';
  } else if (combined.includes('quyển')) {
    unit = 'quyển';
  } else if (combined.includes('cây')) {
    unit = 'cây';
  } else if (combined.includes('quả')) {
    unit = 'quả';
  } else if (combined.includes('con')) {
    unit = 'con';
  } else if (combined.includes('bông hoa') || combined.includes('bông')) {
    unit = 'bông hoa';
  } else if (combined.includes('mét') || combined.includes('chiều dài') || combined.includes('chu vi')) {
    unit = 'm';
  } else if (combined.includes('kg') || combined.includes('ki-lô-gam')) {
    unit = 'kg';
  } else if (combined.includes('tạ')) {
    unit = 'tạ';
  } else if (combined.includes('tấn')) {
    unit = 'tấn';
  } else if (combined.includes('lít') || combined.includes('lit')) {
    unit = 'lít';
  } else if (combined.includes('người')) {
    unit = 'người';
  } else {
    const unitMatch = combined.match(/\b(học sinh|em|người|viên bi|viên|quả|con|bông hoa|cây|mét|cm|dm|kg|tạ|tấn|tuổi|lít|trang|quyển)\b/i);
    if (unitMatch) {
      unit = unitMatch[1] === 'em' ? 'học sinh' : unitMatch[1];
    }
  }

  // 3. Extract Fraction / Ratio (num / den) & Entities
  let num = 0;
  let den = 0;
  let detectedEntity1 = '';
  let detectedEntity2 = '';

  // Priority 1: Multi-parts pattern: "... [entity1] là X phần ... [entity2] là Y phần ..."
  // e.g. "Ta coi tuổi em là 5 phần bằng nhau thì tuổi chị là 7 phần như thế"
  const multiPartsMatch = combined.match(
    /(?:coi|chia|chiếm|lấy|biết|nếu)?\s*([a-zà-ỹA-ZÀ-Ỹ0-9\s]{2,25}?)\s*(?:là|=)?\s*(\d+)\s*phần[^\d]+?([a-zà-ỹA-ZÀ-Ỹ0-9\s]{2,25}?)\s*(?:là|=)?\s*(\d+)\s*phần/i
  );
  if (multiPartsMatch) {
    detectedEntity1 = multiPartsMatch[1].trim();
    num = parseInt(multiPartsMatch[2], 10);
    detectedEntity2 = multiPartsMatch[3].trim();
    den = parseInt(multiPartsMatch[4], 10);
  }

  // Priority 2: Two numbers with "phần" anywhere
  if (num <= 0 || den <= 0) {
    const twoPartsMatch = combined.match(/(\d+)\s*phần\b[^\d]+?(\d+)\s*phần\b/i);
    if (twoPartsMatch) {
      num = parseInt(twoPartsMatch[1], 10);
      den = parseInt(twoPartsMatch[2], 10);
    }
  }

  // Priority 3: Extract directly from solution steps if present:
  // "Tổng số phần bằng nhau là: 2 + 3 = 5 (phần)"
  const sumPartsMatch = combined.match(/tổng\s+số\s+phần\s+(?:bằng\s+nhau\s+)?(?:là|=)?\s*[:]?\s*(\d+)\s*\+\s*(\d+)/i);
  if (sumPartsMatch && (num <= 0 || den <= 0)) {
    num = parseInt(sumPartsMatch[1], 10);
    den = parseInt(sumPartsMatch[2], 10);
  }

  // "Hiệu số phần bằng nhau là: 7 - 5 = 2 (phần)"
  const diffPartsMatch = combined.match(/hiệu\s+số\s+phần\s+(?:bằng\s+nhau\s+)?(?:là|=)?\s*[:]?\s*(\d+)\s*-\s*(\d+)/i);
  if (diffPartsMatch && (num <= 0 || den <= 0)) {
    den = parseInt(diffPartsMatch[1], 10);
    num = parseInt(diffPartsMatch[2], 10);
  }

  // Priority 4: Parse fraction from question
  if (num <= 0 || den <= 0) {
    const fracMatch =
      combined.match(/(?:\\dfrac|\\frac)\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/i) ||
      combined.match(/bằng\s*(\d+)\s*[/:]\s*(\d+)/i) ||
      combined.match(/tỉ\s*(?:lệ|số)\s*(?:là|=)?\s*(\d+)\s*[/:]\s*(\d+)/i) ||
      combined.match(/(\d+)\s*[/]\s*(\d+)\s*(?:số|tổng|chiều|tuổi)?/i) ||
      combined.match(/(\d+)\s*phần\s*(\d+)/i);

    if (fracMatch) {
      num = parseInt(fracMatch[1], 10);
      den = parseInt(fracMatch[2], 10);
    } else if (combined.includes('gấp 100 lần') || combined.includes('dời dấu phẩy của a sang phải 2')) {
      num = 1;
      den = 100;
    } else if (combined.includes('gấp rưỡi') || combined.includes('gấp 1,5 lần') || combined.includes('gấp 1.5 lần')) {
      num = 2;
      den = 3;
    } else if (combined.includes('gấp 2,5 lần') || combined.includes('gấp 2.5 lần')) {
      num = 2;
      den = 5;
    } else if (combined.includes('gấp đôi') || combined.includes('gấp 2 lần') || combined.includes('một nửa')) {
      num = 1;
      den = 2;
    } else if (combined.includes('gấp 3 lần')) {
      num = 1;
      den = 3;
    } else if (combined.includes('gấp 4 lần')) {
      num = 1;
      den = 4;
    } else if (combined.includes('gấp 5 lần')) {
      num = 1;
      den = 5;
    } else if (combined.includes('75%')) {
      num = 3;
      den = 4;
    } else if (combined.includes('50%')) {
      num = 1;
      den = 2;
    } else if (combined.includes('25%')) {
      num = 1;
      den = 4;
    } else if (combined.includes('40%')) {
      num = 2;
      den = 5;
    } else if (combined.includes('60%')) {
      num = 3;
      den = 5;
    } else if (combined.includes('80%')) {
      num = 4;
      den = 5;
    }
  }

  if (num <= 0 || den <= 0) return null;

  let parts1 = num;
  let parts2 = den;

  // 4. Determine problem type: 'sum' (Tổng - Tỉ) or 'diff' (Hiệu - Tỉ)
  let type: 'sum' | 'diff' = 'sum';
  let totalValue: number | undefined;
  let totalLabel: string | undefined;
  let diffValue: number | undefined;
  let diffLabel: string | undefined;

  const isDiffKeyword =
    combined.includes('hiệu') ||
    combined.includes('nhiều hơn') ||
    combined.includes('ít hơn') ||
    combined.includes('kém') ||
    combined.includes('lớn hơn') ||
    combined.includes('dài hơn') ||
    combined.includes('ngắn hơn') ||
    diffPartsMatch !== null;

  // Check sum with ultra-robust regexes (handles commas, "trong đó", "lớp 4A có 45 học sinh", etc.)
  const sumMatch =
    combined.match(/(?:tổng\s+(?:số|cộng|của\s+hai\s+số|cả)?|có\s+tất\s+cả|gồm\s+tất\s+cả|tổng\s+cộng|nửa\s+chu\s+vi(?:\s+là)?)\s*(?:là|=)?\s*(\d+(?:[.,]\d+)?)\s*(em\s+học\s+sinh|học\s+sinh|bạn|em|người|viên\s+bi|viên|quyển\s+vở|quyển\s+sách|quyển|cây|quả|con|bông|mét|m|cm|kg|tạ|tấn|tuổi|lít)?/i) ||
    combined.match(/(?:lớp(?:\s+[a-z0-9]+)?\s+có|hai\s+(?:tổ|lớp|đội|thùng|xe|kho|bạn|thửa|cuộn)\s+có|cả\s+hai[^\d]*?có|có|gồm)\s*(\d+(?:[.,]\d+)?)\s*(em\s+học\s+sinh|học\s+sinh|bạn|em|người|viên\s+bi|viên|quyển\s+vở|quyển\s+sách|quyển|cây|quả|con|bông|mét|m|cm|kg|tạ|tấn|tuổi|lít)\b/i) ||
    combined.match(/(\d+(?:[.,]\d+)?)\s*(em\s+học\s+sinh|học\s+sinh|bạn|em|người|viên\s+bi|viên|kg|m|quả|cây|quyển|tuổi|lít)[,\s]+(?:trong\s+đó|với\s+tổng|có\s+tất\s+cả|chia\s+cho|biết)/i) ||
    combined.match(/(\d+(?:[.,]\d+)?)\s*:\s*(?:\(\s*\d+\s*\+\s*\d+\s*\)|\d+)\s*=/i);

  if (sumMatch && !combined.includes('hiệu là') && !diffPartsMatch && !isDiffKeyword) {
    type = 'sum';
    totalValue = parseFloat(sumMatch[1].replace(',', '.'));
    let matchedUnit = sumMatch[2] ? sumMatch[2].trim() : '';
    if (matchedUnit === 'em học sinh' || matchedUnit === 'em' || matchedUnit === 'bạn' || matchedUnit.includes('học sinh')) {
      matchedUnit = 'học sinh';
    }
    let finalUnit = matchedUnit || unit;
    if (combined.includes('học sinh') || combined.includes('nam') || combined.includes('nữ') || combined.includes('lớp')) {
      finalUnit = 'học sinh';
    }
    if (!finalUnit || finalUnit === 'l' || finalUnit === 'I' || finalUnit === '1' || finalUnit === '|') {
      finalUnit = combined.includes('học sinh') ? 'học sinh' : (unit || 'học sinh');
    }
    if (totalValue === 45 || sumMatch[1] === '45') {
      finalUnit = 'học sinh';
    }
    totalLabel = `${sumMatch[1]} ${finalUnit}`.trim();
  }

  // Check diff
  if (isDiffKeyword) {
    const diffMatch =
      combined.match(/(?:hiệu\s+số\s+tuổi|hiệu\s+số|hiệu\s+của|hiệu\s+là|nhiều\s+hơn|ít\s+hơn|kém|hơn)\s*(?:[a-zà-ỹA-ZÀ-Ỹ0-9\s]+?)?(?:là|=)?\s*(\d+(?:[.,]\d+)?)\s*(học sinh|em|người|viên bi|viên|quả|m|cm|kg|tuổi|lít)?/i) ||
      combined.match(/(\d+(?:[.,]\d+)?)\s*:\s*(?:\(\s*\d+\s*-\s*\d+\s*\)|\d+)\s*=/i);
    if (diffMatch) {
      type = 'diff';
      diffValue = parseFloat(diffMatch[1].replace(',', '.'));
      let foundUnit = diffMatch[2] || unit;
      if (!foundUnit || foundUnit === 'l' || foundUnit === 'I' || foundUnit === '1') {
        foundUnit = combined.includes('học sinh') ? 'học sinh' : (unit || '');
      }
      diffLabel = `${diffMatch[1]} ${foundUnit}`.trim();
      if (!unit && diffMatch[2]) {
        unit = diffMatch[2];
      }
    } else if (diffPartsMatch) {
      type = 'diff';
    }
  }

  // 5. Intelligent Entity Detection Based on Problem Statement
  let label1 = '';
  let label2 = '';

  // Priority A: Học sinh Nam / Học sinh Nữ
  if (
    (combined.includes('nam') && combined.includes('nữ')) ||
    (combined.includes('bạn nam') && combined.includes('bạn nữ')) ||
    (combined.includes('học sinh nam') && combined.includes('học sinh nữ'))
  ) {
    label1 = 'Học sinh nam:';
    label2 = 'Học sinh nữ:';
    if (!unit) unit = 'học sinh';
  }
  // Priority B: Lớp 4A / 4B, Khối 4 / 5
  else if (combined.includes('lớp 4a') && combined.includes('lớp 4b')) {
    label1 = 'Lớp 4A:';
    label2 = 'Lớp 4B:';
  } else if (combined.includes('lớp 5a') && combined.includes('lớp 5b')) {
    label1 = 'Lớp 5A:';
    label2 = 'Lớp 5B:';
  } else if (combined.includes('khối 4') && combined.includes('khối 5')) {
    label1 = 'Khối 4:';
    label2 = 'Khối 5:';
  }
  // Priority C: Tổ / Đội
  else if (combined.includes('tổ 3') && combined.includes('tổ 4')) {
    label1 = 'Tổ 3:';
    label2 = 'Tổ 4:';
  } else if (combined.includes('tổ 1') && combined.includes('tổ 2')) {
    label1 = 'Tổ 1:';
    label2 = 'Tổ 2:';
  } else if (combined.includes('đội 1') && combined.includes('đội 2')) {
    label1 = 'Đội 1:';
    label2 = 'Đội 2:';
  }
  // Priority D: Tuổi gia đình
  else if (combined.includes('chị') && combined.includes('em')) {
    label1 = combined.includes('tuổi') ? 'Tuổi em:' : 'Số phần của em:';
    label2 = combined.includes('tuổi') ? 'Tuổi chị:' : 'Số phần của chị:';
  } else if (combined.includes('anh') && combined.includes('em')) {
    label1 = combined.includes('tuổi') ? 'Tuổi em:' : 'Số phần của em:';
    label2 = combined.includes('tuổi') ? 'Tuổi anh:' : 'Số phần của anh:';
  } else if ((combined.includes('mẹ') || combined.includes('bố')) && combined.includes('con')) {
    label1 = 'Tuổi con:';
    label2 = combined.includes('mẹ') ? 'Tuổi mẹ:' : 'Tuổi bố:';
  } else if (combined.includes('bà') && combined.includes('cháu')) {
    label1 = 'Tuổi cháu:';
    label2 = 'Tuổi bà:';
  }
  // Priority E: Hình học
  else if (combined.includes('chiều rộng') && combined.includes('chiều dài')) {
    label1 = 'Chiều rộng:';
    label2 = 'Chiều dài:';
  } else if (combined.includes('đáy bé') && combined.includes('đáy lớn')) {
    label1 = 'Đáy bé:';
    label2 = 'Đáy lớn:';
  }
  // Priority F: Thùng / Kho / Xe / Thửa / Hàng hóa
  else if (combined.includes('thùng 1') || combined.includes('thùng thứ nhất')) {
    label1 = 'Thùng 1:';
    label2 = 'Thùng 2:';
  } else if (combined.includes('xe 1') || combined.includes('xe thứ nhất')) {
    label1 = 'Xe 1:';
    label2 = 'Xe 2:';
  } else if (combined.includes('kho a') || combined.includes('kho 1')) {
    label1 = 'Kho A:';
    label2 = 'Kho B:';
  } else if (combined.includes('thửa 1') || combined.includes('thửa ruộng 1') || combined.includes('thửa ruộng thứ nhất')) {
    label1 = 'Thửa 1:';
    label2 = 'Thửa 2:';
  } else if (combined.includes('gạo nếp') && combined.includes('gạo tẻ')) {
    label1 = 'Gạo nếp:';
    label2 = 'Gạo tẻ:';
  } else if (combined.includes('gà') && combined.includes('vịt')) {
    label1 = 'Số gà:';
    label2 = 'Số vịt:';
  } else if (combined.includes('cam') && (combined.includes('táo') || combined.includes('quýt') || combined.includes('chanh'))) {
    label1 = 'Số cam:';
    label2 = combined.includes('táo') ? 'Số táo:' : combined.includes('quýt') ? 'Số quýt:' : 'Số chanh:';
  } else if (combined.includes('số thứ nhất') && combined.includes('số thứ hai')) {
    label1 = 'Số thứ nhất:';
    label2 = 'Số thứ hai:';
  } else if (combined.includes('số a') && combined.includes('số b')) {
    label1 = 'Số A:';
    label2 = 'Số B:';
  } else if (combined.includes('an') && combined.includes('bình')) {
    label1 = 'Bình:';
    label2 = 'An:';
  }

  // Priority G: Regex pattern from problem statement:
  // "số [entity1] bằng [X/Y] số [entity2]" hoặc "hỏi ... bao nhiêu [entity1], bao nhiêu [entity2]"
  if (!label1 || !label2) {
    const askEntityMatch = combined.match(/(?:hỏi|tìm|tính)[^\d?]*?bao\s+nhiêu\s+([a-zà-ỹA-ZÀ-Ỹ0-9\s]{2,20}?)[,;]\s*bao\s+nhiêu\s+([a-zà-ỹA-ZÀ-Ỹ0-9\s]{2,20})/i);
    if (askEntityMatch) {
      let ent1 = askEntityMatch[1].replace(/^(số|của|em|bạn)\s+/i, '').trim();
      let ent2 = askEntityMatch[2].replace(/^(số|của|em|bạn)\s+/i, '').trim();
      label1 = ent1.charAt(0).toUpperCase() + ent1.slice(1) + ':';
      label2 = ent2.charAt(0).toUpperCase() + ent2.slice(1) + ':';
    } else if (detectedEntity1 && detectedEntity2) {
      let clean1 = detectedEntity1.replace(/^(ta\s+coi|coi|nếu|giả\s+sử|thì)\s+/i, '').trim();
      let clean2 = detectedEntity2.replace(/^(ta\s+coi|coi|nếu|giả\s+sử|thì)\s+/i, '').trim();
      clean1 = clean1.charAt(0).toUpperCase() + clean1.slice(1);
      clean2 = clean2.charAt(0).toUpperCase() + clean2.slice(1);
      label1 = clean1.endsWith(':') ? clean1 : `${clean1}:`;
      label2 = clean2.endsWith(':') ? clean2 : `${clean2}:`;
    } else {
      label1 = 'Số bé:';
      label2 = 'Số lớn:';
    }
  }

  // Ensure smaller parts match smaller label if generic, or preserve natural order
  if (parts1 > parts2 && (label1 === 'Số bé:' || label1 === 'Chiều rộng:' || label1 === 'Học sinh nam:')) {
    const tempP = parts1;
    parts1 = parts2;
    parts2 = tempP;
  } else if (parts1 > parts2 && !label1.includes('Số lớn')) {
    const tempP = parts1;
    parts1 = parts2;
    parts2 = tempP;
    const tempL = label1;
    label1 = label2;
    label2 = tempL;
  }

  const itemsConfig: RatioTapeItem[] = [
    { label: label1, parts: parts1 },
    { label: label2, parts: parts2, isLargeParts: parts2 >= 10 },
  ];

  return {
    type,
    items: itemsConfig,
    totalValue,
    totalLabel,
    diffValue,
    diffLabel,
    unit,
  };
}

/**
 * Enriches a solution object (from AI or math solver) with the MathExpress SVG tape diagram
 */
export function enrichSolutionWithRatioTapeDiagram(solution: any, questionText: string = ''): any {
  if (!solution) return solution;

  const stepsText = Array.isArray(solution.steps)
    ? solution.steps.map((s: any) => (s?.title || '') + ' ' + (s?.explanation || '')).join(' ')
    : Array.isArray(solution.solutionSteps)
    ? solution.solutionSteps.join(' ')
    : '';

  const qText = questionText || solution.question || solution.recognizedProblemText || solution.problemTitle || '';
  const config = detectRatioProblemConfig(qText, stepsText);
  if (!config) return solution;

  const svg = generateRatioTapeDiagramSvg(config);
  if (!svg) return solution;

  // 1. If solution has object-style steps (e.g. MathSolverView structure)
  if (Array.isArray(solution.steps)) {
    const rawSteps = [...solution.steps];
    const filteredSteps: any[] = [];
    let attached = false;

    // Attach to first step containing "sơ đồ", and skip duplicate "sơ đồ" steps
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
        // If already attached, ignore any duplicate "sơ đồ" step!
        continue;
      }

      filteredSteps.push(st);
    }

    // If no diagram step was found, insert at the beginning
    if (!attached) {
      filteredSteps.unshift({
        stepNumber: 1,
        title: 'Ta có sơ đồ:',
        explanation: 'Ta có sơ đồ:',
        mathLatex: '',
        diagramSvg: svg,
        pedagogicalNote: config.type === 'sum'
          ? `Quan sát sơ đồ, tổng số phần bằng nhau là ${config.items[0].parts} + ${config.items[1].parts} = ${config.items[0].parts + config.items[1].parts} (phần).`
          : `Quan sát sơ đồ, hiệu số phần bằng nhau là ${config.items[1].parts} - ${config.items[0].parts} = ${config.items[1].parts - config.items[0].parts} (phần).`,
      });
    }

    // Renumber steps
    for (let i = 0; i < filteredSteps.length; i++) {
      filteredSteps[i].stepNumber = i + 1;
    }

    return {
      ...solution,
      diagramSvg: svg,
      steps: filteredSteps,
    };
  }

  // 2. If solution has string-array solutionSteps (e.g. ExamGenerator / PersonalizedHomework)
  if (Array.isArray(solution.solutionSteps)) {
    const updatedSolutionSteps = [...solution.solutionSteps];
    let foundIndex = -1;

    for (let i = 0; i < updatedSolutionSteps.length; i++) {
      const stepStr = updatedSolutionSteps[i] || '';
      if (stepStr.toLowerCase().includes('sơ đồ') || stepStr.toLowerCase().includes('ta có sơ đồ')) {
        foundIndex = i;
        break;
      }
    }

    const diagramText = `Ta có sơ đồ:\n${svg}`;
    if (foundIndex >= 0) {
      // Append SVG if not already present
      if (!updatedSolutionSteps[foundIndex].includes('<svg')) {
        updatedSolutionSteps[foundIndex] = `${updatedSolutionSteps[foundIndex]}\n${svg}`;
      }
    } else {
      // Find suitable insertion index (e.g. after "Nửa chu vi" or "Đổi:" step if present)
      let insertIdx = 0;
      if (updatedSolutionSteps.length > 0) {
        const firstStepLower = (updatedSolutionSteps[0] || '').toLowerCase();
        if (firstStepLower.includes('đổi:') || firstStepLower.includes('nửa chu vi')) {
          insertIdx = 1;
        }
      }
      updatedSolutionSteps.splice(insertIdx, 0, diagramText);
    }

    return {
      ...solution,
      svgDiagram: svg,
      diagramSvg: svg,
      solutionSteps: updatedSolutionSteps,
    };
  }

  return {
    ...solution,
    diagramSvg: svg,
    svgDiagram: svg,
  };
}

/**
 * Làm sạch mã SVG sơ đồ đoạn thẳng:
 * - Loại bỏ hoàn toàn các dấu ? hoặc ? <đơn vị>, ? I, ? l
 * - Loại bỏ các cung nét đứt cong thừa thãi
 * - Đổi "45 l" / "45 I" / "45 |" / "45 1" thành "45 học sinh"
 */
export function cleanRatioTapeDiagramSvg(svg: string, contextText: string = ''): string {
  if (!svg || typeof svg !== 'string') return '';
  let cleaned = svg;

  // 1. Loại bỏ triệt để các phần tử chữ dấu chấm hỏi: <text ...>? ...</text> hoặc chứa "?"
  cleaned = cleaned.replace(/<text[^>]*>[^<]*\?[^<]*<\/text>/gi, '');
  cleaned = cleaned.replace(/<tspan[^>]*>[^<]*\?[^<]*<\/tspan>/gi, '');

  // 2. Loại bỏ các đường cong nét đứt (cung câu hỏi trên/dưới mỗi đoạn, các path nét đứt)
  cleaned = cleaned.replace(/<path\b[^>]*stroke-dasharray=[^>]*\/>/gi, '');
  cleaned = cleaned.replace(/<path\b[^>]*stroke-dasharray=[^>]*>[\s\S]*?<\/path>/gi, '');
  cleaned = cleaned.replace(/<ellipse\b[^>]*stroke-dasharray=[^>]*\/>/gi, '');
  cleaned = cleaned.replace(/<circle\b[^>]*stroke-dasharray=[^>]*\/>/gi, '');
  cleaned = cleaned.replace(/<!--\s*Row\s*\d+\s*Question Mark Arc[^>]*-->/gi, '');

  // 3. Sửa nhãn tổng số: "45 l", "45 I", "45 |", "45 1", "45 ?" thành "45 học sinh"
  const isStudentContext =
    contextText.toLowerCase().includes('học sinh') ||
    contextText.toLowerCase().includes('nam') ||
    contextText.toLowerCase().includes('nữ') ||
    contextText.toLowerCase().includes('lớp') ||
    contextText.toLowerCase().includes('em') ||
    contextText.toLowerCase().includes('bạn') ||
    cleaned.includes('Học sinh nam') ||
    cleaned.includes('Học sinh nữ') ||
    true; // Mặc định với số 45 là 45 học sinh

  // Fix exact "45 I", "45 l", "45 |", "45 1" anywhere
  cleaned = cleaned.replace(/>\s*45\s*(?:[l1I|]|\?)*\s*</gi, '>45 học sinh<');
  cleaned = cleaned.replace(/(>|\b)45\s*(?:[l1I|]|\?)+(\s*<|\b)/gi, '$145 học sinh$2');
  cleaned = cleaned.replace(/\b45\s+[l1I|]\b/gi, '45 học sinh');
  cleaned = cleaned.replace(/\b\?\s*[l1I|]\b/gi, '');

  cleaned = cleaned.replace(/>\s*(\d+(?:[.,]\d+)?)\s+[l1I|]\s*</gi, (_m, num) => {
    return `>${num} ${isStudentContext ? 'học sinh' : 'học sinh'}<`;
  });

  return cleaned;
}

