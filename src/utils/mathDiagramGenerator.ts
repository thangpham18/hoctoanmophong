/**
 * Math & Geometry Diagram Generator for Primary and Secondary Math Exams
 * Generates crisp, pedagogical, standards-compliant SVG diagrams for geometry,
 * shape counting, analog clocks, number lines, fractions, and isometric block counting.
 */

import { normalizeComparisonOptions, cleanAndSyncHomeworkSolution } from './textSanitizer';
import {
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
  enrichSolutionWithRatioTapeDiagram,
} from './ratioTapeDiagramGenerator';

export {
  normalizeComparisonOptions,
  cleanAndSyncHomeworkSolution,
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
  enrichSolutionWithRatioTapeDiagram,
};

export interface DiagramParams {
  question: string;
  options?: string[];
  correctAnswer?: string;
  topic?: string;
}

/**
 * Checks if an exam question implies or requires an illustration / diagram.
 */
export function isQuestionRequiringDiagram(questionText: string, topic?: string): boolean {
  if (!questionText || typeof questionText !== 'string') return false;
  const q = questionText.toLowerCase();
  const t = (topic || '').toLowerCase();

  // Explicit mention of a drawing/figure
  if (
    q.includes('hình vẽ dưới đây') ||
    q.includes('hình dưới đây') ||
    q.includes('hình vẽ bên') ||
    q.includes('hình bên') ||
    q.includes('quan sát hình') ||
    q.includes('nhìn hình') ||
    q.includes('theo hình vẽ') ||
    q.includes('như hình vẽ') ||
    q.includes('trong hình vẽ') ||
    q.includes('cho hình vẽ') ||
    q.includes('dựa vào hình') ||
    q.includes('sơ đồ đoạn thẳng') ||
    q.includes('sơ đồ dưới đây') ||
    q.includes('sơ đồ bên') ||
    q.includes('quan sát sơ đồ') ||
    q.includes('dựa vào sơ đồ') ||
    q.includes('theo sơ đồ')
  ) {
    return true;
  }

  // Counting shapes questions (tam giác, tứ giác, chữ nhật, khối lập phương, góc vuông, đoạn thẳng)
  if (
    /(?:bao nhiêu|mấy|đếm|tổng số|có tất cả)\s+(?:hình\s+)?(?:tam giác|tứ giác|chữ nhật|vuông|khối lập phương|góc vuông|đoạn thẳng)/i.test(q)
  ) {
    return true;
  }

  // Clock questions
  if (
    q.includes('đồng hồ') &&
    (q.includes('mấy giờ') || q.includes('chỉ mấy giờ') || q.includes('thời gian') || q.includes('khoảng thời gian') || q.includes('buổi'))
  ) {
    return true;
  }

  // Number line questions
  if (
    (q.includes('tia số') || q.includes('trục số')) &&
    (q.includes('điền') || q.includes('chỗ chấm') || q.includes('thích hợp') || q.includes('số nào'))
  ) {
    return true;
  }

  // Geometric area/perimeter/dimensions (Hình chữ nhật, Hình vuông, Hình thang, Tam giác...)
  if (
    (/(?:cho hình|tam giác|hình chữ nhật|hình vuông|hình thang|hình bình hành|hình thoi)\s+[A-Z]{3,4}/i.test(q) ||
      ((q.includes('hình chữ nhật') || q.includes('hình vuông') || q.includes('hình thang') || q.includes('hình bình hành')) &&
        (q.includes('diện tích') || q.includes('chu vi') || q.includes('chiều dài') || q.includes('chiều rộng') || q.includes('độ dài') || q.includes('nửa chu vi')))) &&
    (t.includes('hình học') || q.includes('diện tích') || q.includes('chu vi') || q.includes('chiều cao') || q.includes('đáy') || q.includes('chiều dài') || q.includes('chiều rộng'))
  ) {
    return true;
  }

  return false;
}

/**
 * Extracts embedded SVG if present in text and returns cleaned text and SVG string.
 */
export function extractSvgFromText(text: string): { cleanedText: string; svg: string | null } {
  if (!text || typeof text !== 'string') return { cleanedText: '', svg: null };
  const svgMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
  if (svgMatch) {
    const svg = svgMatch[0];
    const cleanedText = text.replace(svgMatch[0], '').replace(/<div[^>]*>\s*<\/div>/gi, '').trim();
    return { cleanedText, svg: sanitizeSvg(svg) };
  }
  return { cleanedText: text, svg: null };
}

/**
 * Sanitizes SVG code to ensure proper XML attributes, viewBox, styling, and responsiveness.
 */
export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg) return '';
  let svg = rawSvg.trim();

  // Strip markdown code fences if model accidentally emitted ```xml or ```html
  svg = svg.replace(/^```(?:xml|html|svg)?\s*/i, '').replace(/\s*```$/i, '').trim();

  if (!svg.startsWith('<svg')) {
    const start = svg.indexOf('<svg');
    const end = svg.lastIndexOf('</svg>');
    if (start !== -1 && end !== -1) {
      svg = svg.substring(start, end + 6);
    }
  }

  // Ensure xmlns is present
  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  // Ensure standard styling and responsive display
  if (!svg.includes('class=') && !svg.includes('className=')) {
    svg = svg.replace('<svg', '<svg class="mx-auto block"');
  }

  // Auto-repair misplaced geometry labels (e.g. A, B, C, D placed at edge midpoints)
  if (hasMisplacedGeometryLabels(svg)) {
    svg = repairMisplacedGeometryLabels(svg);
  }

  return svg;
}

/**
 * Helper to get bounding box of a rectangle in SVG
 */
function getRectBounds(svg: string): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const rectTagMatch = svg.match(/<rect\b([^>]+)>/i);
  if (!rectTagMatch) return null;
  const attrs = rectTagMatch[1];
  const xMatch = attrs.match(/\bx=["']?(-?\d+(?:\.\d+)?)["']?/i);
  const yMatch = attrs.match(/\by=["']?(-?\d+(?:\.\d+)?)["']?/i);
  const wMatch = attrs.match(/\bwidth=["']?(-?\d+(?:\.\d+)?)["']?/i);
  const hMatch = attrs.match(/\bheight=["']?(-?\d+(?:\.\d+)?)["']?/i);
  if (xMatch && yMatch && wMatch && hMatch) {
    const x = parseFloat(xMatch[1]);
    const y = parseFloat(yMatch[1]);
    const w = parseFloat(wMatch[1]);
    const h = parseFloat(hMatch[1]);
    if (w > 20 && h > 20) {
      return { minX: x, minY: y, maxX: x + w, maxY: y + h };
    }
  }
  return null;
}

/**
 * Helper to get bounding box of polygon in SVG
 */
function getPolygonBounds(svg: string): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const polyMatch = svg.match(/<polygon\b[^>]*\bpoints=["']([^"']+)["']/i);
  if (!polyMatch) return null;
  const numbers = polyMatch[1].trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n));
  if (numbers.length >= 8) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < numbers.length - 1; i += 2) {
      minX = Math.min(minX, numbers[i]);
      maxX = Math.max(maxX, numbers[i]);
      minY = Math.min(minY, numbers[i + 1]);
      maxY = Math.max(maxY, numbers[i + 1]);
    }
    if (maxX - minX > 20 && maxY - minY > 20) {
      return { minX, minY, maxX, maxY };
    }
  }
  return null;
}

/**
 * Helper to get bounding box from line elements in SVG
 */
function getLinesBounds(svg: string): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const lineRegex = /<line\b([^>]+)>/gi;
  let match;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let count = 0;
  while ((match = lineRegex.exec(svg)) !== null) {
    const attrs = match[1];
    const x1 = parseFloat(attrs.match(/\bx1=["']?(-?\d+(?:\.\d+)?)["']?/i)?.[1] || '');
    const y1 = parseFloat(attrs.match(/\by1=["']?(-?\d+(?:\.\d+)?)["']?/i)?.[1] || '');
    const x2 = parseFloat(attrs.match(/\bx2=["']?(-?\d+(?:\.\d+)?)["']?/i)?.[1] || '');
    const y2 = parseFloat(attrs.match(/\by2=["']?(-?\d+(?:\.\d+)?)["']?/i)?.[1] || '');
    if (!isNaN(x1) && !isNaN(y1) && !isNaN(x2) && !isNaN(y2)) {
      count++;
      minX = Math.min(minX, x1, x2);
      maxX = Math.max(maxX, x1, x2);
      minY = Math.min(minY, y1, y2);
      maxY = Math.max(maxY, y1, y2);
    }
  }
  if (count >= 3 && maxX - minX > 20 && maxY - minY > 20) {
    return { minX, minY, maxX, maxY };
  }
  return null;
}

/**
 * Extract single letter text tags from SVG
 */
function extractTextLabels(svg: string): Record<string, { tag: string; x: number; y: number }> {
  const map: Record<string, { tag: string; x: number; y: number }> = {};
  const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  let match;
  while ((match = textRegex.exec(svg)) !== null) {
    const fullTag = match[0];
    const attrs = match[1];
    const content = match[2].trim().toUpperCase();
    if (/^[A-Z]$/.test(content)) {
      const xMatch = attrs.match(/\bx=["']?(-?\d+(?:\.\d+)?)["']?/i);
      const yMatch = attrs.match(/\by=["']?(-?\d+(?:\.\d+)?)["']?/i);
      if (xMatch && yMatch) {
        map[content] = {
          tag: fullTag,
          x: parseFloat(xMatch[1]),
          y: parseFloat(yMatch[1]),
        };
      }
    }
  }
  return map;
}

/**
 * Detects if geometry vertex labels (A, B, C, D) are misplaced at edge midpoints
 * instead of the corners of a rectangle/square/polygon.
 */
export function hasMisplacedGeometryLabels(svg: string): boolean {
  if (!svg || typeof svg !== 'string') return false;
  const lower = svg.toLowerCase();
  if (!lower.includes('<text')) return false;

  const labels = extractTextLabels(svg);
  if (!labels['A'] || !labels['B'] || !labels['C'] || !labels['D']) {
    return false;
  }

  const bounds = getRectBounds(svg) || getPolygonBounds(svg) || getLinesBounds(svg);
  if (!bounds) return false;

  const { minX, minY, maxX, maxY } = bounds;
  const w = maxX - minX;
  const h = maxY - minY;
  if (w < 25 || h < 25) return false;

  const midX = minX + w / 2;
  const midY = minY + h / 2;

  // A near top edge midpoint: x near midX, y near minY
  const aNearTopMid = Math.abs(labels['A'].x - midX) < w * 0.28 && Math.abs(labels['A'].y - minY) < h * 0.35;
  // B near right edge midpoint: x near maxX, y near midY
  const bNearRightMid = Math.abs(labels['B'].x - maxX) < w * 0.35 && Math.abs(labels['B'].y - midY) < h * 0.28;
  // C near bottom edge midpoint: x near midX, y near maxY
  const cNearBottomMid = Math.abs(labels['C'].x - midX) < w * 0.28 && Math.abs(labels['C'].y - maxY) < h * 0.35;
  // D near left edge midpoint: x near minX, y near midY
  const dNearLeftMid = Math.abs(labels['D'].x - minX) < w * 0.35 && Math.abs(labels['D'].y - midY) < h * 0.28;

  const edgeMatches = (aNearTopMid ? 1 : 0) + (bNearRightMid ? 1 : 0) + (cNearBottomMid ? 1 : 0) + (dNearLeftMid ? 1 : 0);
  return edgeMatches >= 2;
}

/**
 * Automatically repairs misplaced geometry labels by relocating A, B, C, D to the
 * 4 proper corners (top-left, top-right, bottom-right, bottom-left) and O to center.
 */
export function repairMisplacedGeometryLabels(svg: string): string {
  if (!hasMisplacedGeometryLabels(svg)) return svg;

  const bounds = getRectBounds(svg) || getPolygonBounds(svg) || getLinesBounds(svg);
  if (!bounds) return svg;

  const { minX, minY, maxX, maxY } = bounds;
  const midX = minX + (maxX - minX) / 2;
  const midY = minY + (maxY - minY) / 2;
  const labels = extractTextLabels(svg);

  let updated = svg;

  const cornerA = { x: Math.round(minX - 10), y: Math.round(minY - 6) };
  const cornerB = { x: Math.round(maxX + 10), y: Math.round(minY - 6) };
  const cornerC = { x: Math.round(maxX + 10), y: Math.round(maxY + 16) };
  const cornerD = { x: Math.round(minX - 10), y: Math.round(maxY + 16) };
  const centerO = { x: Math.round(midX + 12), y: Math.round(midY - 6) };

  if (labels['A']) {
    const newTagA = `<text x="${cornerA.x}" y="${cornerA.y}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">A</text>`;
    updated = updated.replace(labels['A'].tag, newTagA);
  }
  if (labels['B']) {
    const newTagB = `<text x="${cornerB.x}" y="${cornerB.y}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">B</text>`;
    updated = updated.replace(labels['B'].tag, newTagB);
  }
  if (labels['C']) {
    const newTagC = `<text x="${cornerC.x}" y="${cornerC.y}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">C</text>`;
    updated = updated.replace(labels['C'].tag, newTagC);
  }
  if (labels['D']) {
    const newTagD = `<text x="${cornerD.x}" y="${cornerD.y}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">D</text>`;
    updated = updated.replace(labels['D'].tag, newTagD);
  }
  if (labels['O']) {
    const newTagO = `<text x="${centerO.x}" y="${centerO.y}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="start">O</text>`;
    updated = updated.replace(labels['O'].tag, newTagO);
  }

  // If no corner point dots exist, add them before </svg>
  if (!updated.includes('<circle cx=') && !updated.includes('<circle  cx=')) {
    const dots = `
  <circle cx="${Math.round(minX)}" cy="${Math.round(minY)}" r="2.5" fill="#0f172a"/>
  <circle cx="${Math.round(maxX)}" cy="${Math.round(minY)}" r="2.5" fill="#0f172a"/>
  <circle cx="${Math.round(maxX)}" cy="${Math.round(maxY)}" r="2.5" fill="#0f172a"/>
  <circle cx="${Math.round(minX)}" cy="${Math.round(maxY)}" r="2.5" fill="#0f172a"/>
  ${labels['O'] ? `<circle cx="${Math.round(midX)}" cy="${Math.round(midY)}" r="2.5" fill="#0f172a"/>` : ''}
`;
    const lastSvgEnd = updated.lastIndexOf('</svg>');
    if (lastSvgEnd !== -1) {
      updated = updated.slice(0, lastSvgEnd) + dots + updated.slice(lastSvgEnd);
    }
  }

  return updated;
}

/**
 * Generates an SVG for a Square ABCD with Diagonals AC and BD intersecting at O.
 * Total of 8 triangles (4 small + 4 large composite triangles).
 * Canonical figure in Vietnamese primary school textbooks.
 * Ensures points A, B, C, D are at the 4 CORNERS (vertices) with distinct dots,
 * and O is at the diagonal intersection point with comfortable offset.
 */
export function generateSquareWithDiagonalsSvg(): string {
  const strokeColor = '#1e3a8a';
  const pointColor = '#0f172a';
  const labelColor = '#1e293b';

  // Coordinate geometry: 130x130 square centered in 230x190 canvas
  const x1 = 45;
  const y1 = 28;
  const x2 = 175;
  const y2 = 158;
  const cx = 110;
  const cy = 93;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 190" width="210" height="175" class="mx-auto block" style="max-width: 100%; height: auto;">
  <!-- Square ABCD boundary -->
  <rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2"/>
  
  <!-- Diagonals AC and BD -->
  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="${x1}" y1="${y2}" x2="${x2}" y2="${y1}" stroke="${strokeColor}" stroke-width="1.8"/>
  
  <!-- Point dots at vertices and center -->
  <circle cx="${x1}" cy="${y1}" r="3" fill="${pointColor}"/>
  <circle cx="${x2}" cy="${y1}" r="3" fill="${pointColor}"/>
  <circle cx="${x2}" cy="${y2}" r="3" fill="${pointColor}"/>
  <circle cx="${x1}" cy="${y2}" r="3" fill="${pointColor}"/>
  <circle cx="${cx}" cy="${cy}" r="3" fill="${pointColor}"/>
  
  <!-- Labels A, B, C, D strictly at the 4 corners, and O at center -->
  <text x="${x1 - 10}" y="${y1 - 6}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">A</text>
  <text x="${x2 + 10}" y="${y1 - 6}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="${x2 + 10}" y="${y2 + 16}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
  <text x="${x1 - 10}" y="${y2 + 16}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">D</text>
  <text x="${cx + 12}" y="${cy - 6}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="start">O</text>
</svg>`.trim();
}

/**
 * Generates an appropriate SVG diagram based on the question context, options, and correct answer.
 */
export function generateMathDiagramSvg(params: DiagramParams): string | null {
  const { question = '', options = [], correctAnswer = '', topic = '' } = params;
  const q = question.toLowerCase();

  // Geometric calculation indicator: questions calculating area, perimeter, side dimensions
  const isGeometryCalculation =
    q.includes('diện tích') ||
    q.includes('chu vi') ||
    q.includes('nửa chu vi') ||
    (q.includes('chiều dài') && q.includes('chiều rộng')) ||
    q.includes('độ dài cạnh') ||
    q.includes('cạnh là') ||
    q.includes('chiều cao');

  // 0. RATIO / TAPE DIAGRAMS ("Dạng toán Tổng - Tỉ, Hiệu - Tỉ, Sơ đồ đoạn thẳng")
  if (
    q.includes('sơ đồ') ||
    q.includes('tỉ số') ||
    q.includes('tỷ số') ||
    q.includes('tổng số phần') ||
    q.includes('hiệu số phần') ||
    (q.includes('đoạn thẳng') && (q.includes('gấp') || q.includes('bằng') || q.includes('hơn')))
  ) {
    const ratioConfig = detectRatioProblemConfig(question);
    if (ratioConfig) {
      return generateRatioTapeDiagramSvg(ratioConfig);
    }
  }

  // 1. COUNTING TRIANGLES ("Hình vẽ dưới đây có bao nhiêu hình tam giác?")
  if (
    !isGeometryCalculation &&
    q.includes('tam giác') &&
    (/(?:bao nhiêu|mấy|đếm|tổng số)\s+(?:hình\s+)?tam giác/i.test(q) ||
      /có\s+(?:tất cả\s+)?(?:bao nhiêu|mấy)\s+(?:hình\s+)?tam giác/i.test(q) ||
      ((q.includes('hình vẽ dưới đây') || q.includes('hình bên')) && !q.includes('diện tích') && !q.includes('chu vi')))
  ) {
    // If it mentions square, rectangle, quadrilateral, diagonals, or has 8 triangles
    if (
      q.includes('vuông') ||
      q.includes('chữ nhật') ||
      q.includes('đường chéo') ||
      q.includes('cắt nhau') ||
      q.includes('giao điểm') ||
      q.includes('abcd') ||
      options.some(opt => /\b8\b/.test(opt)) ||
      correctAnswer.includes('8')
    ) {
      return generateSquareWithDiagonalsSvg();
    }
    const targetCount = resolveTargetCount(params, [3, 4, 5, 6, 8, 10], 6);
    return generateCountingTrianglesSvg(targetCount);
  }

  // 2. COUNTING RECTANGLES / QUADRILATERALS ("Có bao nhiêu hình tứ giác / hình chữ nhật / hình vuông?")
  // CRITICAL: Strictly exclude geometry calculations like "Một hình chữ nhật có chiều dài 8 cm..."
  const isCountingRectangles =
    !isGeometryCalculation &&
    (/(?:bao nhiêu|mấy|đếm|tổng số)\s+(?:hình\s+)?(?:tứ giác|chữ nhật|hình vuông)/i.test(q) ||
      /có\s+(?:tất cả\s+)?(?:bao nhiêu|mấy)\s+(?:hình\s+)?(?:tứ giác|chữ nhật|hình vuông)/i.test(q));

  if (isCountingRectangles) {
    const isSquareCounting = q.includes('hình vuông') && !q.includes('chữ nhật');
    const targetCount = resolveTargetCount(params, [3, 4, 5, 6, 9], 6);
    return generateCountingRectanglesSvg(targetCount, isSquareCounting);
  }

  // 3. COUNTING CUBES ("Khối hình bên được xếp từ các khối lập phương nhỏ nhất...")
  if (q.includes('khối lập phương') || q.includes('hình lập phương')) {
    // Check if it's a solid NxNxN cube block (e.g. 3x3x3 or 2x2x2)
    // Common in: "xếp từ các khối lập phương nhỏ nhất", "tính tất cả các kích thước", "hình bên", "36", "27"
    const isSolidBlock =
      q.includes('nhỏ nhất') ||
      q.includes('tất cả các kích thước') ||
      q.includes('khối hình bên') ||
      q.includes('hình bên') ||
      q.includes('xếp từ') ||
      q.includes('sơn') ||
      q.includes('chẻ') ||
      q.includes('cắt thành') ||
      q.includes('36') ||
      q.includes('27') ||
      options.some(opt => /\b(?:27|36|35|30|14)\b/.test(opt)) ||
      !q.includes('còn thiếu');

    if (isSolidBlock) {
      const is2x2 =
        (q.includes('2x2') || options.some(opt => /\b(?:8|9)\b/.test(opt))) &&
        !options.some(opt => /\b(?:27|36)\b/.test(opt));
      return generateSolidCubeBlockSvg(is2x2 ? 2 : 3);
    }

    const targetCount = resolveTargetCount(params, [4, 5, 6, 7, 8], 6);
    return generateCountingCubesSvg(targetCount);
  }

  // 4. ANALOG CLOCK ("Đồng hồ dưới đây chỉ mấy giờ?")
  if (q.includes('đồng hồ')) {
    return generateClockSvg(params);
  }

  // 5. NUMBER LINE ("Tia số", "Trục số")
  if (q.includes('tia số') || q.includes('trục số')) {
    return generateNumberLineSvg(params);
  }

  // 6. FRACTION SHADING ("Đã tô màu bao nhiêu phần hình...")
  if (
    q.includes('tô màu') ||
    (q.includes('phần') && (q.includes('hình tròn') || q.includes('hình vuông') || q.includes('băng giấy')))
  ) {
    return generateFractionShadingSvg(params);
  }

  // 7. NAMED PLANE GEOMETRY (Hình thang ABCD, Tam giác ABC có chiều cao AH, Hình chữ nhật ABCD...)
  if (q.includes('hình thang')) {
    return generateTrapezoidSvg(params);
  }
  if (q.includes('hình bình hành')) {
    return generateParallelogramSvg(params);
  }
  if (q.includes('hình thoi')) {
    return generateRhombusSvg(params);
  }
  if (q.includes('hình tròn') || q.includes('đường tròn')) {
    return generateCircleSvg(params);
  }
  if (q.includes('tam giác') && (q.includes('chiều cao') || q.includes('đáy') || q.includes('vuông tại'))) {
    return generateTriangleGeometrySvg(params);
  }
  if (
    q.includes('hình chữ nhật') &&
    (q.includes('chiều dài') || q.includes('chiều rộng') || q.includes('chu vi') || q.includes('diện tích') || q.includes('nửa chu vi') || q.includes('kích thước') || q.includes('abcd') || q.includes('hình vẽ'))
  ) {
    return generateRectangleGeometrySvg(params);
  }
  if (
    q.includes('hình vuông') &&
    (q.includes('cạnh') || q.includes('chu vi') || q.includes('diện tích') || q.includes('đường chéo') || q.includes('abcd') || q.includes('hình vẽ'))
  ) {
    return generateSquareGeometrySvg(params);
  }

  // Default fallback if question explicitly refers to "hình vẽ dưới đây"
  if (q.includes('hình vẽ dưới đây') || q.includes('hình bên')) {
    return generateCountingTrianglesSvg(6);
  }

  return null;
}

/**
 * Resolves the numeric target count from correct answer and options
 */
function resolveTargetCount(params: DiagramParams, candidateCounts: number[], defaultCount: number): number {
  const { options = [], correctAnswer = '' } = params;

  // If correctAnswer is like 'C' or 'A', look up option text
  let answerText = correctAnswer;
  if (/^[A-D]$/i.test(correctAnswer.trim()) && options.length > 0) {
    const idx = correctAnswer.trim().toUpperCase().charCodeAt(0) - 65;
    if (options[idx]) {
      answerText = options[idx];
    }
  }

  // Extract number from answerText
  const match = answerText.match(/\b([1-9]|1[0-6])\b/);
  if (match) {
    const num = parseInt(match[1], 10);
    if (num > 0) return num;
  }

  // Try parsing from options list
  for (const opt of options) {
    for (const c of candidateCounts) {
      if (opt.includes(` ${c} `) || opt.endsWith(` ${c}`) || opt.includes(`: ${c}`) || opt.includes(`. ${c}`)) {
        if (opt.toLowerCase().includes(correctAnswer.toLowerCase())) {
          return c;
        }
      }
    }
  }

  return defaultCount;
}

/**
 * 1. Generates SVG for Counting Triangles
 * Standard textbook figure with vertices A at top, base BC divided into sections.
 */
function generateCountingTrianglesSvg(count: number): string {
  // Count = 3: 1 dividing ray (2 sections -> 3 triangles)
  // Count = 6: 2 dividing rays (3 sections -> 6 triangles) - EXACT textbook match for Câu 5!
  // Count = 10: 3 dividing rays (4 sections -> 10 triangles)
  // Count = 4: Triangle with 1 altitude + 1 internal segment
  // Count = 5: Triangle with 1 median + 1 horizontal segment
  const strokeColor = '#1e3a8a'; // Deep indigo / blue textbook ink
  const pointColor = '#0f172a';
  const labelColor = '#1e293b';

  if (count === 3) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="220" height="145" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="120,20 30,135 210,135" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="120" y1="20" x2="120" y2="135" stroke="${strokeColor}" stroke-width="1.8"/>
  <circle cx="120" cy="20" r="2.5" fill="${pointColor}"/>
  <circle cx="30" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="120" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="210" cy="135" r="2.5" fill="${pointColor}"/>
  <text x="120" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">A</text>
  <text x="20" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="120" y="152" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">D</text>
  <text x="220" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
</svg>`.trim();
  }

  if (count === 5) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="220" height="145" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="120,20 30,135 210,135" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="120" y1="20" x2="120" y2="135" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="66" y1="88" x2="120" y2="88" stroke="${strokeColor}" stroke-width="1.8"/>
  <circle cx="120" cy="20" r="2.5" fill="${pointColor}"/>
  <circle cx="30" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="120" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="210" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="66" cy="88" r="2.5" fill="${pointColor}"/>
  <circle cx="120" cy="88" r="2.5" fill="${pointColor}"/>
  <text x="120" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">A</text>
  <text x="20" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="120" y="152" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">M</text>
  <text x="220" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
  <text x="56" y="88" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="end">D</text>
  <text x="132" y="88" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="start">E</text>
</svg>`.trim();
  }

  if (count === 4) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="220" height="145" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="120,20 30,135 210,135" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="75" y1="77" x2="165" y2="77" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="120" y1="20" x2="120" y2="77" stroke="${strokeColor}" stroke-width="1.8"/>
  <circle cx="120" cy="20" r="2.5" fill="${pointColor}"/>
  <circle cx="30" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="210" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="75" cy="77" r="2.5" fill="${pointColor}"/>
  <circle cx="165" cy="77" r="2.5" fill="${pointColor}"/>
  <circle cx="120" cy="77" r="2.5" fill="${pointColor}"/>
  <text x="120" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">A</text>
  <text x="20" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="220" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
  <text x="63" y="78" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="end">D</text>
  <text x="177" y="78" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="start">E</text>
</svg>`.trim();
  }

  if (count === 8) {
    return generateSquareWithDiagonalsSvg();
  }

  // Count = 6 (Default for Câu 5: 3 base segments -> 3 single + 2 double + 1 triple = 6 triangles)
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 160" width="230" height="148" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="125,20 25,135 225,135" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="125" y1="20" x2="92" y2="135" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="125" y1="20" x2="158" y2="135" stroke="${strokeColor}" stroke-width="1.8"/>
  <circle cx="125" cy="20" r="2.5" fill="${pointColor}"/>
  <circle cx="25" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="92" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="158" cy="135" r="2.5" fill="${pointColor}"/>
  <circle cx="225" cy="135" r="2.5" fill="${pointColor}"/>
  <text x="125" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">A</text>
  <text x="15" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="92" y="152" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">D</text>
  <text x="158" y="152" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">E</text>
  <text x="235" y="148" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
</svg>`.trim();
}

/**
 * 2. Generates SVG for Counting Rectangles / Quadrilaterals
 */
function generateCountingRectanglesSvg(count: number, isSquareCounting: boolean = false): string {
  const strokeColor = '#1e3a8a';
  const labelColor = '#1e293b';

  // If strictly counting squares (e.g. 5 squares: 4 small + 1 big)
  if (isSquareCounting) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 170" width="180" height="153" class="mx-auto block" style="max-width: 100%; height: auto;">
  <rect x="35" y="20" width="130" height="130" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2"/>
  <line x1="100" y1="20" x2="100" y2="150" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="35" y1="85" x2="165" y2="85" stroke="${strokeColor}" stroke-width="1.8"/>
  <text x="25" y="16" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">A</text>
  <text x="100" y="16" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">M</text>
  <text x="175" y="16" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">B</text>
  <text x="25" y="162" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">D</text>
  <text x="100" y="162" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">P</text>
  <text x="175" y="162" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">C</text>
</svg>`.trim();
  }

  // 6 rectangles: 1x3 partitioned rectangle (unmistakably rectangular: 220 x 85)
  if (count === 6) {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 130" width="240" height="120" class="mx-auto block" style="max-width: 100%; height: auto;">
  <rect x="20" y="25" width="220" height="80" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2"/>
  <line x1="93" y1="25" x2="93" y2="105" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="166" y1="25" x2="166" y2="105" stroke="${strokeColor}" stroke-width="1.8"/>
  <text x="15" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">A</text>
  <text x="93" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">M</text>
  <text x="166" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">N</text>
  <text x="245" y="20" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">B</text>
  <text x="15" y="120" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">D</text>
  <text x="93" y="120" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">Q</text>
  <text x="166" y="120" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">P</text>
  <text x="245" y="120" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">C</text>
</svg>`.trim();
  }

  // 9 rectangles (2x2 grid of distinct horizontal rectangles: 220 x 95, clearly rectangular, NOT square)
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 145" width="240" height="134" class="mx-auto block" style="max-width: 100%; height: auto;">
  <rect x="20" y="22" width="220" height="90" fill="#f8fafc" stroke="${strokeColor}" stroke-width="2"/>
  <line x1="130" y1="22" x2="130" y2="112" stroke="${strokeColor}" stroke-width="1.8"/>
  <line x1="20" y1="67" x2="240" y2="67" stroke="${strokeColor}" stroke-width="1.8"/>
  <text x="12" y="18" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">A</text>
  <text x="130" y="18" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">M</text>
  <text x="248" y="18" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">B</text>
  <text x="12" y="126" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">D</text>
  <text x="130" y="126" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}" text-anchor="middle">P</text>
  <text x="248" y="126" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">C</text>
</svg>`.trim();
}

/**
 * 3. Generates a High-Fidelity Solid 3D Cube Block (3x3x3 or 2x2x2)
 * Perfectly matches Vietnamese textbook standards and math competition exams (Chuyên đề đếm khối lập phương).
 * Features:
 * - Oblique Cabinet projection with front face square and top/right depth perspective
 * - Exact warm peach/tan/apricot face palette matching the sample exam image:
 *   + Top face: light warm peach highlight (#fde2cd)
 *   + Front face: medium warm peach (#f8caa9)
 *   + Right face: shaded deeper terracotta/tan (#ca8157)
 * - Bold black grid borders separating every unit cube (#000000)
 * - Thicker outer silhouette border for sharp contrast on screen, print, PDF, and Word
 */
export function generateSolidCubeBlockSvg(dimension: number = 3): string {
  const N = Math.max(2, Math.min(4, dimension)); // 2 or 3 (default 3)
  
  // Dimensions
  const u = N === 2 ? 52 : 38;
  const dx = N === 2 ? 24 : 18;
  const dy = N === 2 ? -20 : -15;

  const totalFrontW = N * u;
  const totalFrontH = N * u;
  const totalDepthX = N * dx;
  const totalDepthY = N * dy; // negative offset

  const absDepthY = Math.abs(totalDepthY);
  const width = totalFrontW + totalDepthX + 36;
  const height = totalFrontH + absDepthY + 36;

  // Origin (top-left corner of front face)
  const x0 = 18;
  const y0 = 18 + absDepthY;

  // Exact color palette matching the sample exam image
  const topColor = '#fde2cd';   // Light warm peach/cream highlight
  const frontColor = '#f8caa9'; // Warm peach for front face
  const rightColor = '#ca8157'; // Shaded deeper tan/terracotta for right face
  const strokeColor = '#000000'; // Crisp bold black line
  const gridStrokeWidth = '2.2';
  const outerStrokeWidth = '3.2';

  const facets: string[] = [];

  // 1. Top Face: N rows of depth (back d = N-1 to front d = 0), N columns (c = 0 to N-1)
  for (let d = N - 1; d >= 0; d--) {
    for (let c = 0; c < N; c++) {
      const p1x = x0 + c * u + d * dx;
      const p1y = y0 + d * dy;
      const p2x = x0 + (c + 1) * u + d * dx;
      const p2y = y0 + d * dy;
      const p3x = x0 + (c + 1) * u + (d + 1) * dx;
      const p3y = y0 + (d + 1) * dy;
      const p4x = x0 + c * u + (d + 1) * dx;
      const p4y = y0 + (d + 1) * dy;

      facets.push(
        `<polygon points="${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y}" fill="${topColor}" stroke="${strokeColor}" stroke-width="${gridStrokeWidth}" stroke-linejoin="round"/>`
      );
    }
  }

  // 2. Right Face: N rows of height (r = 0 to N-1), N depth slices (back d = N-1 to front d = 0)
  for (let r = 0; r < N; r++) {
    for (let d = N - 1; d >= 0; d--) {
      const p1x = x0 + N * u + d * dx;
      const p1y = y0 + r * u + d * dy;
      const p2x = x0 + N * u + (d + 1) * dx;
      const p2y = y0 + r * u + (d + 1) * dy;
      const p3x = x0 + N * u + (d + 1) * dx;
      const p3y = y0 + (r + 1) * u + (d + 1) * dy;
      const p4x = x0 + N * u + d * dx;
      const p4y = y0 + (r + 1) * u + d * dy;

      facets.push(
        `<polygon points="${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y}" fill="${rightColor}" stroke="${strokeColor}" stroke-width="${gridStrokeWidth}" stroke-linejoin="round"/>`
      );
    }
  }

  // 3. Front Face: N rows (r = 0 to N-1), N columns (c = 0 to N-1)
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const px = x0 + c * u;
      const py = y0 + r * u;
      facets.push(
        `<rect x="${px}" y="${py}" width="${u}" height="${u}" fill="${frontColor}" stroke="${strokeColor}" stroke-width="${gridStrokeWidth}" stroke-linejoin="round"/>`
      );
    }
  }

  // 4. Outer Boundary Silhouette (bold black border around the whole cube)
  const pFrontTopLeft = `${x0},${y0}`;
  const pBackTopLeft = `${x0 + N * dx},${y0 + N * dy}`;
  const pBackTopRight = `${x0 + N * u + N * dx},${y0 + N * dy}`;
  const pBackBottomRight = `${x0 + N * u + N * dx},${y0 + N * u + N * dy}`;
  const pFrontBottomRight = `${x0 + N * u},${y0 + N * u}`;
  const pFrontBottomLeft = `${x0},${y0 + N * u}`;

  const outerPoints = `${pFrontTopLeft} ${pBackTopLeft} ${pBackTopRight} ${pBackBottomRight} ${pFrontBottomRight} ${pFrontBottomLeft}`;

  // 5. Major internal dividing lines separating the 3 visible faces
  const l1 = `<line x1="${x0}" y1="${y0}" x2="${x0 + N * u}" y2="${y0}" stroke="${strokeColor}" stroke-width="${outerStrokeWidth}" stroke-linecap="round"/>`;
  const l2 = `<line x1="${x0 + N * u}" y1="${y0}" x2="${x0 + N * u}" y2="${y0 + N * u}" stroke="${strokeColor}" stroke-width="${outerStrokeWidth}" stroke-linecap="round"/>`;
  const l3 = `<line x1="${x0 + N * u}" y1="${y0}" x2="${x0 + N * u + N * dx}" y2="${y0 + N * dy}" stroke="${strokeColor}" stroke-width="${outerStrokeWidth}" stroke-linecap="round"/>`;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${Math.round(width * 0.95)}" height="${Math.round(height * 0.95)}" class="mx-auto block" style="max-width: 100%; height: auto;">
  <g stroke-linecap="round" stroke-linejoin="round">
    ${facets.join('\n    ')}
    <polygon points="${outerPoints}" fill="none" stroke="${strokeColor}" stroke-width="${outerStrokeWidth}" stroke-linejoin="round" stroke-linecap="round"/>
    ${l1}
    ${l2}
    ${l3}
  </g>
</svg>`.trim();
}

/**
 * Generates Isometric 3D Cubes Counting SVG for arbitrary stacks
 */
function generateCountingCubesSvg(count: number): string {
  // If count is 8, 9, 27, 36, or default, return solid block
  if (count >= 20 || count === 8 || count === 9) {
    return generateSolidCubeBlockSvg(count <= 9 ? 2 : 3);
  }

  // Otherwise renders stepped blocks with warm peach palette matching the sample theme
  const topColor = '#fde2cd';
  const frontColor = '#f8caa9';
  const rightColor = '#ca8157';
  const strokeColor = '#000000';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 160" width="200" height="145" class="mx-auto block" style="max-width: 100%; height: auto;">
  <!-- Base layer cubes -->
  <!-- Cube 1 (0, 0, 0) -->
  <g transform="translate(60, 85)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <!-- Cube 2 (1, 0, 0) -->
  <g transform="translate(112, 85)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <!-- Cube 3 (0, 1, 0) -->
  <g transform="translate(34, 70)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <!-- Cube 4 (1, 1, 0) -->
  <g transform="translate(86, 70)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <!-- Top Layer Cube (0, 0, 1) -->
  <g transform="translate(60, 55)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <!-- Top Layer Cube (1, 0, 1) if count >= 6 -->
  ${count >= 6 ? `
  <g transform="translate(112, 55)">
    <polygon points="0,0 26,-15 52,0 26,15" fill="${topColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="0,0 26,15 26,45 0,30" fill="${frontColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="26,15 52,0 52,30 26,45" fill="${rightColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>` : ''}
</svg>`.trim();
}

/**
 * 4. Generates Analog Clock SVG
 */
function generateClockSvg(params: DiagramParams): string {
  const { question = '', options = [], correctAnswer = '' } = params;
  let hours = 8;
  let minutes = 15;

  const fullText = `${question} ${correctAnswer} ${options.join(' ')}`;
  const timeMatch = fullText.match(/(\d{1,2})\s*(?:giờ|h)\s*(?:(\d{1,2})\s*phút)?/i);
  if (timeMatch) {
    hours = parseInt(timeMatch[1], 10) % 12;
    minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
  }

  const minuteAngle = minutes * 6; // 360 / 60
  const hourAngle = (hours * 30) + (minutes * 0.5); // 360 / 12 = 30 deg/hr

  const cx = 100;
  const cy = 100;
  const r = 75;

  // Hour hand length: 42, Minute hand length: 60
  const hRad = (hourAngle - 90) * (Math.PI / 180);
  const mRad = (minuteAngle - 90) * (Math.PI / 180);

  const hx = cx + 42 * Math.cos(hRad);
  const hy = cy + 42 * Math.sin(hRad);
  const mx = cx + 60 * Math.cos(mRad);
  const my = cy + 60 * Math.sin(mRad);

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="160" height="160" class="mx-auto block" style="max-width: 100%; height: auto;">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8fafc" stroke="#1e3a8a" stroke-width="3"/>
  <!-- Numbers 1 to 12 -->
  <text x="100" y="42" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">12</text>
  <text x="162" y="105" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">3</text>
  <text x="100" y="166" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">6</text>
  <text x="38" y="105" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">9</text>
  <text x="133" y="52" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">1</text>
  <text x="156" y="75" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">2</text>
  <text x="156" y="133" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">4</text>
  <text x="133" y="156" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">5</text>
  <text x="67" y="156" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">7</text>
  <text x="44" y="133" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">8</text>
  <text x="44" y="75" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">10</text>
  <text x="67" y="52" font-family="system-ui, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">11</text>
  <!-- Hour hand -->
  <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Minute hand -->
  <line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Center pin -->
  <circle cx="${cx}" cy="${cy}" r="4" fill="#0f172a"/>
</svg>`.trim();
}

/**
 * 5. Generates Number Line (Tia số) SVG
 */
function generateNumberLineSvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 80" width="260" height="75" class="mx-auto block" style="max-width: 100%; height: auto;">
  <line x1="20" y1="40" x2="260" y2="40" stroke="#1e3a8a" stroke-width="2"/>
  <polygon points="265,40 255,35 255,45" fill="#1e3a8a"/>
  <!-- Ticks -->
  <line x1="30" y1="35" x2="30" y2="45" stroke="#1e3a8a" stroke-width="1.8"/>
  <line x1="75" y1="35" x2="75" y2="45" stroke="#1e3a8a" stroke-width="1.8"/>
  <line x1="120" y1="35" x2="120" y2="45" stroke="#1e3a8a" stroke-width="1.8"/>
  <line x1="165" y1="35" x2="165" y2="45" stroke="#1e3a8a" stroke-width="1.8"/>
  <line x1="210" y1="35" x2="210" y2="45" stroke="#1e3a8a" stroke-width="1.8"/>
  <!-- Numbers -->
  <text x="30" y="60" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">0</text>
  <text x="75" y="60" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">10</text>
  <text x="120" y="60" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">20</text>
  <!-- Question Box -->
  <rect x="150" y="48" width="30" height="20" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="165" y="63" font-family="system-ui, sans-serif" font-size="12" font-weight="black" fill="#b45309" text-anchor="middle">?</text>
  <text x="210" y="60" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#1e293b" text-anchor="middle">40</text>
</svg>`.trim();
}

/**
 * 6. Generates Fraction Shading SVG (e.g. 1/4 or 3/4)
 */
function generateFractionShadingSvg(params: DiagramParams): string {
  const strokeColor = '#1e3a8a';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90" width="180" height="80" class="mx-auto block" style="max-width: 100%; height: auto;">
  <rect x="20" y="20" width="160" height="48" fill="#ffffff" stroke="${strokeColor}" stroke-width="2"/>
  <line x1="60" y1="20" x2="60" y2="68" stroke="${strokeColor}" stroke-width="1.5"/>
  <line x1="100" y1="20" x2="100" y2="68" stroke="${strokeColor}" stroke-width="1.5"/>
  <line x1="140" y1="20" x2="140" y2="68" stroke="${strokeColor}" stroke-width="1.5"/>
  <!-- 1 Shaded Part (1/4) -->
  <rect x="20" y="20" width="40" height="48" fill="#93c5fd" opacity="0.85"/>
</svg>`.trim();
}

/**
 * 7. Geometry shapes with labeled points and measurements
 */
function generateTrapezoidSvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 160" width="220" height="140" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="70,30 180,30 220,130 30,130" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/>
  <line x1="70" y1="30" x2="70" y2="130" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
  <rect x="70" y="118" width="10" height="12" fill="none" stroke="#64748b" stroke-width="1.2"/>
  <circle cx="70" cy="30" r="2.5" fill="#0f172a"/>
  <circle cx="180" cy="30" r="2.5" fill="#0f172a"/>
  <circle cx="220" cy="130" r="2.5" fill="#0f172a"/>
  <circle cx="30" cy="130" r="2.5" fill="#0f172a"/>
  <circle cx="70" cy="130" r="2" fill="#64748b"/>
  <text x="60" y="24" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">A</text>
  <text x="185" y="24" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">B</text>
  <text x="230" y="135" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">C</text>
  <text x="18" y="135" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">D</text>
  <text x="70" y="146" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#475569" text-anchor="middle">H</text>
</svg>`.trim();
}

function generateParallelogramSvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 150" width="220" height="132" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="70,30 220,30 180,120 30,120" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/>
  <line x1="70" y1="30" x2="70" y2="120" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
  <rect x="70" y="108" width="10" height="12" fill="none" stroke="#64748b" stroke-width="1.2"/>
  <text x="60" y="24" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">A</text>
  <text x="228" y="24" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">B</text>
  <text x="190" y="125" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">C</text>
  <text x="18" y="125" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">D</text>
  <text x="70" y="136" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#475569" text-anchor="middle">H</text>
</svg>`.trim();
}

function generateRhombusSvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="210" height="140" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="120,20 200,80 120,140 40,80" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/>
  <line x1="120" y1="20" x2="120" y2="140" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
  <line x1="40" y1="80" x2="200" y2="80" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="120" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">A</text>
  <text x="210" y="85" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">B</text>
  <text x="120" y="155" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">C</text>
  <text x="25" y="85" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">D</text>
  <text x="128" y="94" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="#64748b">O</text>
</svg>`.trim();
}

function generateCircleSvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="170" height="153" class="mx-auto block" style="max-width: 100%; height: auto;">
  <circle cx="100" cy="90" r="65" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>
  <line x1="100" y1="90" x2="165" y2="90" stroke="#2563eb" stroke-width="2"/>
  <circle cx="100" cy="90" r="3" fill="#0f172a"/>
  <text x="92" y="88" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">O</text>
  <text x="172" y="94" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b">A</text>
  <text x="132" y="82" font-family="system-ui, sans-serif" font-size="12" font-style="italic" fill="#2563eb" text-anchor="middle">r</text>
</svg>`.trim();
}

function generateTriangleGeometrySvg(params: DiagramParams): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160" width="210" height="140" class="mx-auto block" style="max-width: 100%; height: auto;">
  <polygon points="90,20 25,135 215,135" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/>
  <line x1="90" y1="20" x2="90" y2="135" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>
  <rect x="90" y="123" width="10" height="12" fill="none" stroke="#64748b" stroke-width="1.2"/>
  <circle cx="90" cy="20" r="2.5" fill="#0f172a"/>
  <circle cx="25" cy="135" r="2.5" fill="#0f172a"/>
  <circle cx="215" cy="135" r="2.5" fill="#0f172a"/>
  <circle cx="90" cy="135" r="2" fill="#64748b"/>
  <text x="90" y="14" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">A</text>
  <text x="15" y="145" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">B</text>
  <text x="90" y="152" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#475569" text-anchor="middle">H</text>
  <text x="225" y="145" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">C</text>
</svg>`.trim();
}

function parseRectangleDimensions(questionText: string): { length?: number; width?: number; unit: string } {
  let length: number | undefined;
  let width: number | undefined;
  let unit = 'cm';

  // 1. Clean LaTeX tags and delimiters ($...$, \text{...}, \mathrm{...}, \mathbf{...}, \dfrac{a}{b})
  const cleanQ = questionText
    .replace(/\$/g, ' ')
    .replace(/\\text\s*\{([^}]+)\}/gi, '$1')
    .replace(/\\mathrm\s*\{([^}]+)\}/gi, '$1')
    .replace(/\\mathbf\s*\{([^}]+)\}/gi, '$1')
    .replace(/\\dfrac\s*\{(\d+)\}\s*\{(\d+)\}/gi, '$1/$2')
    .replace(/\\frac\s*\{(\d+)\}\s*\{(\d+)\}/gi, '$1/$2')
    .toLowerCase();

  // Extract explicit unit
  const unitMatch = cleanQ.match(/\b(cm|dm|mm|km|m)\b/i);
  if (unitMatch) {
    unit = unitMatch[1];
  }

  // Length pattern: "chiều dài 18 cm", "dài là 18cm", "dài = 18", "chiều dài: 18"
  const lenMatch = cleanQ.match(/(?:chiều dài|dài)[^\d\n]{0,15}(\d+(?:[.,]\d+)?)\s*(cm|m|dm|mm|km)?/i);
  if (lenMatch) {
    length = parseFloat(lenMatch[1].replace(',', '.'));
    if (lenMatch[2]) unit = lenMatch[2];
  }

  // Width pattern: "chiều rộng 12 cm", "rộng là 12cm", "rộng = 12", "chiều rộng: 12"
  const widMatch = cleanQ.match(/(?:chiều rộng|rộng)[^\d\n]{0,15}(\d+(?:[.,]\d+)?)\s*(cm|m|dm|mm|km)?/i);
  if (widMatch) {
    width = parseFloat(widMatch[1].replace(',', '.'));
    if (widMatch[2]) unit = widMatch[2];
  }

  // Fraction proportion: e.g. "chiều rộng bằng 2/3 chiều dài"
  if (length && !width) {
    const fracMatch = cleanQ.match(/(\d+)\s*[/]\s*(\d+)/) || cleanQ.match(/(\d+)\s*phần\s*(\d+)/);
    if (fracMatch) {
      const n = parseFloat(fracMatch[1]);
      const d = parseFloat(fracMatch[2]);
      if (d > 0) {
        width = Math.round(((length * n) / d) * 10) / 10;
      }
    }
  }

  // Difference: e.g. "chiều rộng kém chiều dài 15m", "chiều dài hơn chiều rộng 15m"
  if (length && !width) {
    const diffMatch = cleanQ.match(/(?:kém|hơn|nhỏ hơn|ngắn hơn)\s*(?:chiều dài|chiều rộng)?[^\d]{0,10}(\d+(?:[.,]\d+)?)/i);
    if (diffMatch) {
      const diff = parseFloat(diffMatch[1].replace(',', '.'));
      if (diff > 0 && length > diff) {
        width = length - diff;
      }
    }
  }

  // Semi-perimeter (nửa chu vi) & difference:
  // e.g. "nửa chu vi là 45m, chiều rộng kém chiều dài 15m" -> dài = 30m, rộng = 15m
  if (!length && !width) {
    const semiMatch = cleanQ.match(/(?:nửa chu vi|tổng chiều dài và chiều rộng)[^\d]{0,15}(\d+(?:[.,]\d+)?)/i);
    const diffMatch = cleanQ.match(/(?:kém|hơn|hiệu)[^\d]{0,15}(\d+(?:[.,]\d+)?)/i);
    if (semiMatch && diffMatch) {
      const semi = parseFloat(semiMatch[1].replace(',', '.'));
      const diff = parseFloat(diffMatch[1].replace(',', '.'));
      if (semi > diff) {
        length = (semi + diff) / 2;
        width = (semi - diff) / 2;
      }
    }
  }

  // Multipliers
  if (width && !length) {
    if (cleanQ.includes('gấp đôi') || cleanQ.includes('gấp 2 lần') || cleanQ.includes('gấp 2')) {
      length = width * 2;
    } else if (cleanQ.includes('gấp 3 lần') || cleanQ.includes('gấp 3')) {
      length = width * 3;
    }
  } else if (length && !width) {
    if (cleanQ.includes('gấp đôi') || cleanQ.includes('gấp 2 lần') || cleanQ.includes('gấp 2')) {
      width = length / 2;
    } else if (cleanQ.includes('gấp 3 lần') || cleanQ.includes('gấp 3')) {
      width = length / 3;
    }
  }

  return { length, width, unit };
}

function generateRectangleGeometrySvg(params: DiagramParams): string {
  const { question = '' } = params;
  const q = question.toLowerCase();
  const { length, width, unit } = parseRectangleDimensions(question);

  // SVG dimensions & coordinate geometry
  // Standard pedagogical proportions:
  // MUST be clearly and unmistakably elongated horizontally (2.5:1 ratio), NEVER square-like!
  const canvasW = 320;
  const canvasH = 175;

  const rectW = 220; // Clearly wide
  const rectH = 88;  // Ratio 2.5:1 -> visually prominent rectangular geometry

  const x0 = Math.round((canvasW - rectW) / 2) - 10; // 40
  const y0 = Math.round((canvasH - rectH) / 2) + 6;  // ~49
  const x1 = x0 + rectW; // 260
  const y1 = y0 + rectH; // 137

  const strokeColor = '#1e3a8a';
  const labelColor = '#1e293b';
  const dimensionColor = '#0369a1';
  const dotColor = '#0f172a';

  const lengthText = length ? `${length} ${unit}` : `chiều dài`;
  const widthText = width ? `${width} ${unit}` : `chiều rộng`;

  // Center annotation: if question asks for area -> S = ? cm², if perimeter -> P = ? cm
  let centerText = '';
  if (q.includes('diện tích')) {
    centerText = `S = ? ${unit}²`;
  } else if (q.includes('chu vi') || q.includes('nửa chu vi')) {
    centerText = `P = ? ${unit}`;
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvasW} ${canvasH}" width="290" height="158" class="mx-auto block" style="max-width: 100%; height: auto;">
  <!-- Rectangle ABCD Body (unmistakably horizontal rectangle, 2.5:1 ratio, strictly non-square) -->
  <rect x="${x0}" y="${y0}" width="${rectW}" height="${rectH}" fill="#f0f7ff" stroke="${strokeColor}" stroke-width="2" rx="1"/>

  <!-- Right angle symbols at corner D (bottom-left) and B (top-right) -->
  <path d="M ${x0} ${y1 - 10} L ${x0 + 10} ${y1 - 10} L ${x0 + 10} ${y1}" fill="none" stroke="${strokeColor}" stroke-width="1.2"/>
  <path d="M ${x1 - 10} ${y0} L ${x1 - 10} ${y0 + 10} L ${x1} ${y0 + 10}" fill="none" stroke="${strokeColor}" stroke-width="1.2"/>

  <!-- Vertices Dots A, B, C, D -->
  <circle cx="${x0}" cy="${y0}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x1}" cy="${y0}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x1}" cy="${y1}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x0}" cy="${y1}" r="2.5" fill="${dotColor}"/>

  <!-- Vertices Labels A, B, C, D placed clearly at vertices -->
  <text x="${x0 - 12}" y="${y0 - 5}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">A</text>
  <text x="${x1 + 10}" y="${y0 - 5}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">B</text>
  <text x="${x1 + 10}" y="${y1 + 14}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">C</text>
  <text x="${x0 - 12}" y="${y1 + 14}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">D</text>

  <!-- Horizontal Dimension Line (Length) -->
  <line x1="${x0}" y1="${y0 - 12}" x2="${x1}" y2="${y0 - 12}" stroke="${dimensionColor}" stroke-width="1.2" stroke-dasharray="3 2"/>
  <line x1="${x0}" y1="${y0 - 16}" x2="${x0}" y2="${y0 - 8}" stroke="${dimensionColor}" stroke-width="1.2"/>
  <line x1="${x1}" y1="${y0 - 16}" x2="${x1}" y2="${y0 - 8}" stroke="${dimensionColor}" stroke-width="1.2"/>
  <rect x="${Math.round((x0 + x1) / 2) - 34}" y="${y0 - 24}" width="68" height="18" rx="4" fill="#ffffff" stroke="#bae6fd" stroke-width="1"/>
  <text x="${Math.round((x0 + x1) / 2)}" y="${y0 - 11}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="${dimensionColor}" text-anchor="middle">${lengthText}</text>

  <!-- Vertical Dimension Line (Width) -->
  <line x1="${x1 + 16}" y1="${y0}" x2="${x1 + 16}" y2="${y1}" stroke="${dimensionColor}" stroke-width="1.2" stroke-dasharray="3 2"/>
  <line x1="${x1 + 12}" y1="${y0}" x2="${x1 + 20}" y2="${y0}" stroke="${dimensionColor}" stroke-width="1.2"/>
  <line x1="${x1 + 12}" y1="${y1}" x2="${x1 + 20}" y2="${y1}" stroke="${dimensionColor}" stroke-width="1.2"/>
  <rect x="${x1 + 22}" y="${Math.round((y0 + y1) / 2) - 9}" width="54" height="18" rx="4" fill="#ffffff" stroke="#bae6fd" stroke-width="1"/>
  <text x="${x1 + 49}" y="${Math.round((y0 + y1) / 2) + 4}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="${dimensionColor}" text-anchor="middle">${widthText}</text>

  ${
    centerText
      ? `<!-- Center Area / Perimeter Badge -->
  <rect x="${Math.round((x0 + x1) / 2) - 34}" y="${Math.round((y0 + y1) / 2) - 10}" width="68" height="20" rx="6" fill="#ffffff" fill-opacity="0.92" stroke="#93c5fd" stroke-width="1"/>
  <text x="${Math.round((x0 + x1) / 2)}" y="${Math.round((y0 + y1) / 2) + 4}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#1e40af" text-anchor="middle" font-style="italic">${centerText}</text>`
      : ''
  }
</svg>`.trim();
}

function parseSquareDimensions(questionText: string): { side?: number; unit: string } {
  let side: number | undefined;
  let unit = 'cm';
  const q = questionText.toLowerCase();
  const match = q.match(/(?:cạnh|độ dài cạnh|cạnh hình vuông)\s*(?:là|=)?\s*(\d+(?:[.,]\d+)?)\s*(cm|m|dm|mm|km)?/i);
  if (match) {
    side = parseFloat(match[1].replace(',', '.'));
    if (match[2]) unit = match[2];
  }
  return { side, unit };
}

function generateSquareGeometrySvg(params: DiagramParams): string {
  const q = (params.question || '').toLowerCase();
  if (q.includes('đường chéo') || q.includes('cắt nhau') || q.includes('giao điểm') || q.includes('điểm o')) {
    return generateSquareWithDiagonalsSvg();
  }

  const { side, unit } = parseSquareDimensions(params.question || '');
  const sideText = side ? `${side} ${unit}` : `a`;

  let centerText = '';
  if (q.includes('diện tích')) {
    centerText = `S = ? ${unit}²`;
  } else if (q.includes('chu vi')) {
    centerText = `P = ? ${unit}`;
  }

  const strokeColor = '#1e3a8a';
  const labelColor = '#1e293b';
  const dimensionColor = '#0369a1';
  const dotColor = '#0f172a';

  const x0 = 45;
  const y0 = 35;
  const sidePx = 110;
  const x1 = x0 + sidePx;
  const y1 = y0 + sidePx;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 185" width="220" height="162" class="mx-auto block" style="max-width: 100%; height: auto;">
  <!-- Square ABCD Body -->
  <rect x="${x0}" y="${y0}" width="${sidePx}" height="${sidePx}" fill="#f0fdf4" stroke="${strokeColor}" stroke-width="2" rx="1"/>

  <!-- Right angle symbols -->
  <path d="M ${x0} ${y1 - 10} L ${x0 + 10} ${y1 - 10} L ${x0 + 10} ${y1}" fill="none" stroke="${strokeColor}" stroke-width="1.2"/>
  <path d="M ${x1 - 10} ${y0} L ${x1 - 10} ${y0 + 10} L ${x1} ${y0 + 10}" fill="none" stroke="${strokeColor}" stroke-width="1.2"/>

  <!-- Equal side ticks on all 4 sides -->
  <line x1="${(x0 + x1) / 2 - 3}" y1="${y0 - 4}" x2="${(x0 + x1) / 2 - 3}" y2="${y0 + 4}" stroke="${strokeColor}" stroke-width="1.2"/>
  <line x1="${(x0 + x1) / 2 + 3}" y1="${y0 - 4}" x2="${(x0 + x1) / 2 + 3}" y2="${y0 + 4}" stroke="${strokeColor}" stroke-width="1.2"/>
  <line x1="${x1 - 4}" y1="${(y0 + y1) / 2 - 3}" x2="${x1 + 4}" y2="${(y0 + y1) / 2 - 3}" stroke="${strokeColor}" stroke-width="1.2"/>
  <line x1="${x1 - 4}" y1="${(y0 + y1) / 2 + 3}" x2="${x1 + 4}" y2="${(y0 + y1) / 2 + 3}" stroke="${strokeColor}" stroke-width="1.2"/>

  <!-- Vertices Dots -->
  <circle cx="${x0}" cy="${y0}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x1}" cy="${y0}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x1}" cy="${y1}" r="2.5" fill="${dotColor}"/>
  <circle cx="${x0}" cy="${y1}" r="2.5" fill="${dotColor}"/>

  <!-- Vertices Labels A, B, C, D -->
  <text x="${x0 - 12}" y="${y0 - 5}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">A</text>
  <text x="${x1 + 10}" y="${y0 - 5}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">B</text>
  <text x="${x1 + 10}" y="${y1 + 14}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">C</text>
  <text x="${x0 - 12}" y="${y1 + 14}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="${labelColor}">D</text>

  <!-- Side Length dimension badge at top -->
  <rect x="${Math.round((x0 + x1) / 2) - 26}" y="${y0 - 24}" width="52" height="18" rx="4" fill="#ffffff" stroke="#bae6fd" stroke-width="1"/>
  <text x="${Math.round((x0 + x1) / 2)}" y="${y0 - 11}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" fill="${dimensionColor}" text-anchor="middle">${sideText}</text>

  ${
    centerText
      ? `<!-- Center Area / Perimeter Badge -->
  <rect x="${Math.round((x0 + x1) / 2) - 32}" y="${Math.round((y0 + y1) / 2) - 10}" width="64" height="20" rx="6" fill="#ffffff" fill-opacity="0.92" stroke="#86efac" stroke-width="1"/>
  <text x="${Math.round((x0 + x1) / 2)}" y="${Math.round((y0 + y1) / 2) + 4}" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" fill="#15803d" text-anchor="middle" font-style="italic">${centerText}</text>`
      : ''
  }
</svg>`.trim();
}

/**
 * Detects whether an existing SVG is defective, incomplete, or a low-quality wireframe
 * (such as hallucinated LLM wireframe lines without solid faces, broken tags, or misplaced labels).
 */
export function isLowQualityOrWireframeSvg(svg: string, questionText: string): boolean {
  if (!svg || typeof svg !== 'string') return true;
  const lowerSvg = svg.toLowerCase().trim();
  const lowerQ = (questionText || '').toLowerCase();

  // Basic validity check
  if (!lowerSvg.includes('<svg') || !lowerSvg.includes('</svg>')) return true;

  // Specific check for misplaced geometry labels (A, B, C, D placed on edge midpoints instead of vertices)
  if (hasMisplacedGeometryLabels(svg)) {
    return true;
  }

  // Specific check for Rectangle questions:
  // If the question is about a rectangle (hình chữ nhật) with dimensions (chiều dài, chiều rộng), area, or perimeter,
  // but the SVG has:
  // 1) Internal quadrant divider lines (M, P, N, Q points dividing into small squares)
  // 2) Aspect ratio close to square (width / height < 1.35)
  if (
    lowerQ.includes('hình chữ nhật') &&
    (lowerQ.includes('chiều dài') || lowerQ.includes('chiều rộng') || lowerQ.includes('diện tích') || lowerQ.includes('chu vi') || lowerQ.includes('nửa chu vi'))
  ) {
    if (
      lowerSvg.includes('>m<') ||
      lowerSvg.includes('>p<') ||
      lowerSvg.includes('>n<') ||
      lowerSvg.includes('>q<') ||
      lowerSvg.includes('text-anchor="middle">m<') ||
      lowerSvg.includes('text-anchor="middle">p<')
    ) {
      return true;
    }

    const rectMatch =
      lowerSvg.match(/<rect[^>]*width=["'](\d+(?:\.\d+)?)["'][^>]*height=["'](\d+(?:\.\d+)?)["']/i) ||
      lowerSvg.match(/<rect[^>]*height=["'](\d+(?:\.\d+)?)["'][^>]*width=["'](\d+(?:\.\d+)?)["']/i);
    if (rectMatch) {
      const w = parseFloat(rectMatch[1]);
      const h = parseFloat(rectMatch[2]);
      if (w > 0 && h > 0) {
        const ratio = Math.max(w / h, h / w);
        if (ratio < 2.0) {
          return true; // Too square-like for a rectangle! Must be clearly horizontal rectangle (ratio >= 2.0)
        }
      }
    }
  }

  // Specific check for cube problems (khối lập phương / hình lập phương):
  if (lowerQ.includes('khối lập phương') || lowerQ.includes('hình lập phương')) {
    // If it is a wireframe from LLM (blue stroke, transparent fill="none", or lacking solid cube facets)
    const hasWireframeStroke = lowerSvg.includes('#1e3a8a') || lowerSvg.includes('stroke="blue"') || lowerSvg.includes("stroke='blue'");
    const hasOnlyWireframeLines = lowerSvg.includes('fill="none"') && !lowerSvg.includes('fill="#');
    const lacksPeachShading = !lowerSvg.includes('#fde') && !lowerSvg.includes('#f8c') && !lowerSvg.includes('#ca8') && !lowerSvg.includes('#fed') && !lowerSvg.includes('#f6a');
    const polygonCount = (lowerSvg.match(/<polygon/g) || []).length;
    const rectCount = (lowerSvg.match(/<rect/g) || []).length;
    
    // A proper solid cube block has at least 10 polygon/rect facets (3x3x3 has 27 facets)
    if (hasWireframeStroke || hasOnlyWireframeLines || lacksPeachShading || (polygonCount + rectCount < 10)) {
      return true;
    }
  }

  // General check for questions with shapes:
  // If the SVG has almost no graphical content (less than 2 shapes)
  const shapeCount = (lowerSvg.match(/<(?:polygon|rect|circle|path|line|ellipse)/g) || []).length;
  if (shapeCount < 2) return true;

  return false;
}

/**
 * Enriches a single question with an SVG diagram if it is missing one or has a defective wireframe,
 * and standardizes comparison question options (converting repeated expressions to >, <, =, etc.)
 */
export function enrichQuestionWithDiagram<T extends { question: string; options?: string[]; correctAnswer?: string; topic?: string; svgDiagram?: string }>(q: T): T {
  if (!q) return q;

  // Check if SVG is embedded inside question text
  const extracted = extractSvgFromText(q.question);
  const existingSvg = extracted.svg || q.svgDiagram;
  const rawQuestion = extracted.cleanedText || q.question || '';
  const cleanedQuestion = rawQuestion.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n');

  // Normalize comparison question options if this is a comparison or fill-in sign question
  // (e.g. "Điền dấu thích hợp: 15 + 45 : 5 ... 70 - 4 x 8" -> options: ["A. >", "B. <", "C. =", "D. Không thể so sánh"])
  const norm = normalizeComparisonOptions(cleanedQuestion, q.options, q.correctAnswer);
  const finalOptions = norm.options || q.options;
  const finalCorrectAnswer = norm.correctAnswer || q.correctAnswer;

  // Check if existing SVG is defective or a low-quality wireframe
  const isDefective = existingSvg ? isLowQualityOrWireframeSvg(existingSvg, cleanedQuestion) : true;

  // If question already has a high-quality SVG and is not defective, keep and sanitize it
  if (existingSvg && !isDefective) {
    return {
      ...q,
      question: cleanedQuestion,
      options: finalOptions,
      correctAnswer: finalCorrectAnswer,
      svgDiagram: sanitizeSvg(existingSvg),
    };
  }

  // If question requires diagram or existing SVG is defective, automatically generate it!
  if (isQuestionRequiringDiagram(cleanedQuestion, q.topic) || isDefective) {
    const generated = generateMathDiagramSvg({
      question: cleanedQuestion,
      options: finalOptions,
      correctAnswer: finalCorrectAnswer,
      topic: q.topic,
    });
    if (generated) {
      return {
        ...q,
        question: cleanedQuestion,
        options: finalOptions,
        correctAnswer: finalCorrectAnswer,
        svgDiagram: generated,
      };
    }
  }

  return {
    ...q,
    question: cleanedQuestion,
    options: finalOptions,
    correctAnswer: finalCorrectAnswer,
    svgDiagram: existingSvg ? sanitizeSvg(existingSvg) : undefined,
  };
}

/**
 * Enriches an entire ExamStructure by verifying and generating diagrams for every question that requires one
 */
export function enrichExamWithDiagrams<T extends { questions?: any[] }>(exam: T): T {
  if (!exam || !Array.isArray(exam.questions)) return exam;
  return {
    ...exam,
    questions: exam.questions.map((q) => {
      const enriched = enrichQuestionWithDiagram(q);
      if (Array.isArray(enriched.solutionSteps)) {
        enriched.solutionSteps = enriched.solutionSteps.map((st: string) =>
          typeof st === 'string' ? st.replace(/\\+(?:newline|linebreak|break)\b\s*/gi, '\n') : st
        );
      }
      return enriched;
    }),
  };
}
