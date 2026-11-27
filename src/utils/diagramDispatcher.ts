/**
 * Unified Diagram Dispatcher for Elementary Mathematics
 * Tự động phân loại và sinh sơ đồ đoạn thẳng chuẩn sư phạm cho từng dạng bài toán:
 * 1. Dạng "Phân số của số còn lại" (Bán trứng, đọc sách, bán vải, tiêu tiền, tính ngược từ cuối...)
 * 2. Dạng "Trung bình cộng" (Bằng TBC, hơn TBC, kém TBC)
 * 3. Dạng "Tổng - Tỉ" và "Hiệu - Tỉ" (Hai số độc lập có tỉ số)
 */

import {
  detectRemainderFractionConfig,
  generateRemainderFractionDiagramSvg,
  enrichSolutionWithRemainderFractionDiagram,
} from './remainderFractionDiagramGenerator';

import {
  detectAverageProblem,
  detectAverageProblemConfig,
  generateAverageTapeDiagramSvg,
  enrichSolutionWithAverageDiagram,
} from './averageDiagramGenerator';

import {
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
  cleanRatioTapeDiagramSvg,
  enrichSolutionWithRatioTapeDiagram,
} from './ratioTapeDiagramGenerator';

export {
  detectRemainderFractionConfig,
  generateRemainderFractionDiagramSvg,
  detectAverageProblem,
  generateAverageTapeDiagramSvg,
  detectRatioProblemConfig,
  generateRatioTapeDiagramSvg,
  cleanRatioTapeDiagramSvg,
};

/**
 * Tự động phân tích đề bài và sinh mã SVG sơ đồ đoạn thẳng chuẩn xác nhất
 */
export function getPedagogicalDiagramSvg(
  problemText: string,
  solutionStepsText: string = '',
  existingSvg: string = ''
): string {
  const combined = (problemText + ' ' + solutionStepsText).trim();

  // 1. Ưu tiên 1: Dạng "Phân số của số còn lại" (Bán trứng, đọc sách, tính ngược từ cuối)
  const remainderCfg = detectRemainderFractionConfig(problemText, solutionStepsText);
  if (remainderCfg) {
    return generateRemainderFractionDiagramSvg(remainderCfg);
  }

  // 2. Ưu tiên 2: Dạng "Toán Trung bình cộng"
  const avgCfg = detectAverageProblem(problemText);
  if (avgCfg) {
    return generateAverageTapeDiagramSvg(avgCfg);
  }

  // 3. Ưu tiên 3: Dạng "Tổng - Tỉ" và "Hiệu - Tỉ"
  const ratioCfg = detectRatioProblemConfig(problemText, solutionStepsText);
  if (ratioCfg) {
    return generateRatioTapeDiagramSvg(ratioCfg);
  }

  // 4. Nếu có sẵn sơ đồ (từ AI hoặc nguồn khác), làm sạch trước khi trả về
  if (existingSvg) {
    return cleanRatioTapeDiagramSvg(existingSvg, combined);
  }

  return '';
}

/**
 * Tự động gắn sơ đồ đoạn thẳng chuẩn sư phạm vào đối tượng MathSolution
 */
export function enrichSolutionWithPedagogicalDiagram(solution: any, problemText: string = ''): any {
  if (!solution) return solution;

  const stepsText = Array.isArray(solution.steps)
    ? solution.steps.map((s: any) => (s?.title || '') + ' ' + (s?.explanation || '')).join(' ')
    : Array.isArray(solution.solutionSteps)
    ? solution.solutionSteps.join(' ')
    : '';

  const qText = problemText || solution.recognizedProblemText || solution.problemTitle || solution.question || '';

  // 1. Kiểm tra Dạng "Phân số của số còn lại"
  const remainderCfg = detectRemainderFractionConfig(qText, stepsText);
  if (remainderCfg) {
    return enrichSolutionWithRemainderFractionDiagram(solution, qText);
  }

  // 2. Kiểm tra Dạng "Trung bình cộng"
  const avgCfg = detectAverageProblemConfig(qText, stepsText);
  if (avgCfg) {
    return enrichSolutionWithAverageDiagram(solution, qText);
  }

  // 3. Kiểm tra Dạng "Tổng - Tỉ" và "Hiệu - Tỉ"
  const ratioCfg = detectRatioProblemConfig(qText, stepsText);
  if (ratioCfg) {
    return enrichSolutionWithRatioTapeDiagram(solution, qText);
  }

  // 4. Nếu có sơ đồ cũ, làm sạch
  if (solution.diagramSvg) {
    solution.diagramSvg = cleanRatioTapeDiagramSvg(solution.diagramSvg, qText);
  }
  if (solution.svgDiagram) {
    solution.svgDiagram = cleanRatioTapeDiagramSvg(solution.svgDiagram, qText);
  }

  return solution;
}
