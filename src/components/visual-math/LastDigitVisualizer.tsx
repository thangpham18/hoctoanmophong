import React, { useState, useMemo } from 'react';
import {
  Compass,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RotateCw,
  Hash,
  Calculator,
  Layers,
  Zap,
  Info,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  HelpCircle,
  Award,
  Boxes,
  Split,
  Binary,
  Check,
  Divide,
  TrendingDown,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface LastDigitVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export type LastDigitMode =
  | 'grouping'
  | 'factor-5-25-125'
  | 'legendre-division'
  | 'multi-product'
  | 'special-rules'
  | 'power-cycle';

export const LastDigitVisualizer: React.FC<LastDigitVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [activeMode, setActiveMode] = useState<LastDigitMode>('grouping');

  // =========================================================================
  // 1. DẠNG 1: PHƯƠNG PHÁP CHIA NHÓM (GROUP PARTITIONING & PAIRING)
  // =========================================================================
  const [groupingType, setGroupingType] = useState<'cycle4' | 'pair-zeros'>('cycle4');

  // Dãy số cho chia nhóm chu kỳ 4
  const [seqStart, setSeqStart] = useState<number>(3);
  const [seqStep, setSeqStep] = useState<number>(10);
  const [seqEnd, setSeqEnd] = useState<number>(2023);

  // Cycles definition for digits
  const CYCLES: Record<number, number[]> = {
    0: [0],
    1: [1],
    2: [2, 4, 8, 6],
    3: [3, 9, 7, 1],
    4: [4, 6],
    5: [5],
    6: [6],
    7: [7, 9, 3, 1],
    8: [8, 4, 2, 6],
    9: [9, 1],
  };

  // Grouping 4 sequence calculations
  const factorCount =
    seqStep > 0 && seqEnd >= seqStart
      ? Math.floor((seqEnd - seqStart) / seqStep) + 1
      : 0;
  const seqUnitDigit = seqStart % 10;
  const groupSize = 4;
  const groupUnitProduct =
    seqUnitDigit === 3 || seqUnitDigit === 7
      ? 1
      : seqUnitDigit === 2 || seqUnitDigit === 4 || seqUnitDigit === 8
      ? 6
      : seqUnitDigit === 9
      ? 1
      : (Math.pow(seqUnitDigit, 4) % 10);

  const numFullGroups = Math.floor(factorCount / groupSize);
  const remainderCount = factorCount % groupSize;
  const remainderUnit =
    remainderCount === 0
      ? 1
      : Math.pow(seqUnitDigit, remainderCount) % 10;
  const finalGroupUnit = (groupUnitProduct * remainderUnit) % 10;

  // Samples for Pair Zeros
  const [pairCustomInput, setPairCustomInput] = useState<string>('2 × 4 × 8 × 5 × 25 × 125');

  const pairFactors = useMemo(() => {
    const cleaned = pairCustomInput
      .replace(/[xX*×.,;]/g, ' ')
      .trim()
      .split(/\s+/)
      .map((item) => parseInt(item, 10))
      .filter((n) => !isNaN(n) && n > 0);
    return cleaned.length > 0 ? cleaned : [2, 4, 8, 5, 25, 125];
  }, [pairCustomInput]);

  // Pair analysis
  const pairAnalysis = useMemo(() => {
    let twos = 0;
    let fives = 0;
    const details: { num: number; factor2: number; factor5: number }[] = [];

    for (const num of pairFactors) {
      let temp = num;
      let c2 = 0;
      let c5 = 0;
      while (temp > 0 && temp % 2 === 0) {
        c2++;
        temp /= 2;
      }
      while (temp > 0 && temp % 5 === 0) {
        c5++;
        temp /= 5;
      }
      twos += c2;
      fives += c5;
      details.push({ num, factor2: c2, factor5: c5 });
    }

    const trailingZeros = Math.min(twos, fives);
    return { twos, fives, trailingZeros, details };
  }, [pairFactors]);

  // =========================================================================
  // 2. DẠNG 2: PHÂN TÍCH CHIA HẾT CHO 5, 4, 25, 125 (FACTOR DECOMPOSITION)
  // =========================================================================
  const [decompMode, setDecompMode] = useState<'range' | 'custom-list'>('range');
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(50);
  const [rangeStep, setRangeStep] = useState<number>(1);

  // Advanced Analysis of Factors 5, 25, 125, 625 in Range
  const decompAnalysis = useMemo(() => {
    const list: number[] = [];
    if (decompMode === 'range') {
      const step = Math.max(1, rangeStep);
      const start = Math.max(1, rangeStart);
      const end = Math.max(start, rangeEnd);
      for (let i = start; i <= end; i += step) {
        list.push(i);
        if (list.length >= 300) break; // safety limit
      }
    }

    // Tiers of 5
    const divBy5: { num: number; count5: number; breakdown: string }[] = [];
    const divBy25: { num: number; count5: number; breakdown: string }[] = [];
    const divBy125: { num: number; count5: number; breakdown: string }[] = [];
    const divBy625: { num: number; count5: number; breakdown: string }[] = [];

    let totalFactorsOf5 = 0;
    let totalFactorsOf2 = 0;

    for (const n of list) {
      let temp = n;
      let c5 = 0;
      let c2 = 0;
      while (temp > 0 && temp % 5 === 0) {
        c5++;
        temp /= 5;
      }
      let temp2 = n;
      while (temp2 > 0 && temp2 % 2 === 0) {
        c2++;
        temp2 /= 2;
      }

      totalFactorsOf5 += c5;
      totalFactorsOf2 += c2;

      if (c5 >= 1) {
        const item = {
          num: n,
          count5: c5,
          breakdown: `${n} = ${n / Math.pow(5, c5)} × 5${c5 > 1 ? `^${c5}` : ''}`,
        };
        divBy5.push(item);
        if (c5 >= 2) divBy25.push(item);
        if (c5 >= 3) divBy125.push(item);
        if (c5 >= 4) divBy625.push(item);
      }
    }

    const trailingZeros = Math.min(totalFactorsOf2, totalFactorsOf5);

    // Divisibility checks for last 2 / 3 digits
    const isDivBy4 = totalFactorsOf2 >= 2;
    const isDivBy8 = totalFactorsOf2 >= 3;
    const isDivBy25 = totalFactorsOf5 >= 2;
    const isDivBy125 = totalFactorsOf5 >= 3;

    return {
      list,
      divBy5,
      divBy25,
      divBy125,
      divBy625,
      totalFactorsOf5,
      totalFactorsOf2,
      trailingZeros,
      isDivBy4,
      isDivBy8,
      isDivBy25,
      isDivBy125,
    };
  }, [decompMode, rangeStart, rangeEnd, rangeStep]);

  // =========================================================================
  // 3. DẠNG 3: MẸO CHIA LIÊN TIẾP CHO 5 LẤY PHẦN NGUYÊN (CÔNG THỨC LEGENDRE)
  // =========================================================================
  const [legendreStart, setLegendreStart] = useState<number>(29);
  const [legendreEnd, setLegendreEnd] = useState<number>(255);

  // Legendre successive division helper
  const computeLegendreDivisions = (n: number) => {
    if (n < 5) {
      return {
        n,
        steps: [] as {
          tier: number;
          power: number;
          dividend: number;
          quotient: number;
          remainder: number;
          meaning: string;
        }[],
        totalFactors5: 0,
      };
    }

    let current = n;
    let power = 5;
    let tier = 1;
    const steps: {
      tier: number;
      power: number;
      dividend: number;
      quotient: number;
      remainder: number;
      meaning: string;
    }[] = [];

    while (current >= 5) {
      const q = Math.floor(current / 5);
      const r = current % 5;
      steps.push({
        tier,
        power,
        dividend: current,
        quotient: q,
        remainder: r,
        meaning:
          tier === 1
            ? `Trong dãy từ 1 đến ${n} có ${q} số chia hết cho 5 (mỗi số chứa ít nhất 1 thừa số 5).`
            : tier === 2
            ? `Lấy thương ${current} : 5 = ${q}${r > 0 ? ` (dư ${r})` : ''}, lấy phần nguyên là ${q} (có ${q} số chia hết cho 25, mỗi số đóng góp thêm 1 thừa số 5 thứ hai).`
            : tier === 3
            ? `Lấy thương ${current} : 5 = ${q}${r > 0 ? ` (dư ${r})` : ''}, lấy phần nguyên là ${q} (có ${q} số chia hết cho 125, mỗi số đóng góp thêm 1 thừa số 5 thứ ba).`
            : `Lấy thương ${current} : 5 = ${q}${r > 0 ? ` (dư ${r})` : ''}, lấy phần nguyên là ${q} (có ${q} số chia hết cho ${power}, mỗi số đóng góp thêm 1 thừa số 5 thứ ${tier}).`,
      });
      power *= 5;
      tier++;
      current = q;
    }

    const totalFactors5 = steps.reduce((sum, s) => sum + s.quotient, 0);
    return { n, steps, totalFactors5 };
  };

  const legendreAnalysis = useMemo(() => {
    const start = Math.max(1, legendreStart);
    const end = Math.max(start, legendreEnd);
    const isSegment = start > 1;
    const aMinus1 = start - 1;

    const fullRange = computeLegendreDivisions(end);
    const excludedRange = isSegment ? computeLegendreDivisions(aMinus1) : null;

    const totalZeros = isSegment
      ? fullRange.totalFactors5 - (excludedRange ? excludedRange.totalFactors5 : 0)
      : fullRange.totalFactors5;

    return {
      start,
      end,
      isSegment,
      aMinus1,
      fullRange,
      excludedRange,
      totalZeros,
    };
  }, [legendreStart, legendreEnd]);

  // =========================================================================
  // 4. DẠNG 4: TÍCH NHIỀU SỐ BẤT KỲ (HẠ TẬN CÙNG & NHÂN BƯỚC)
  // =========================================================================
  const [customProductInput, setCustomProductInput] = useState<string>('13 × 27 × 49 × 71 × 83');
  const [multiStepIndex, setMultiStepIndex] = useState<number>(0);

  const customFactors = useMemo(() => {
    const cleaned = customProductInput
      .replace(/[xX*×.,;]/g, ' ')
      .trim()
      .split(/\s+/)
      .map((item) => parseInt(item, 10))
      .filter((n) => !isNaN(n) && n > 0);
    return cleaned.length > 0 ? cleaned : [13, 27, 49, 71, 83];
  }, [customProductInput]);

  const multiProductSteps = useMemo(() => {
    if (customFactors.length === 0) return [];
    const steps: {
      factorIndex: number;
      factor: number;
      unitDigit: number;
      prevAccumulated: number;
      product: number;
      accumulatedUnit: number;
      explanation: string;
    }[] = [];

    let currentAccumulated = customFactors[0] % 10;
    steps.push({
      factorIndex: 0,
      factor: customFactors[0],
      unitDigit: customFactors[0] % 10,
      prevAccumulated: currentAccumulated,
      product: currentAccumulated,
      accumulatedUnit: currentAccumulated,
      explanation: `Thừa số thứ nhất là ${customFactors[0]}, có chữ số tận cùng là ${currentAccumulated}.`,
    });

    for (let i = 1; i < customFactors.length; i++) {
      const factor = customFactors[i];
      const unit = factor % 10;
      const prev = currentAccumulated;
      const product = prev * unit;
      const newAccumulated = product % 10;

      steps.push({
        factorIndex: i,
        factor,
        unitDigit: unit,
        prevAccumulated: prev,
        product,
        accumulatedUnit: newAccumulated,
        explanation: `Bước ${i}: Nhân tận cùng trước đó (${prev}) với tận cùng thừa số thứ ${i + 1} (${unit}): ${prev} × ${unit} = ${product} ➔ Tận cùng là ${newAccumulated}.`,
      });

      currentAccumulated = newAccumulated;
    }

    return steps;
  }, [customFactors]);

  const multiProductAnalysis = useMemo(() => {
    const hasZero = customFactors.some((f) => f % 10 === 0);
    const hasFive = customFactors.some((f) => f % 10 === 5);
    const hasEven = customFactors.some((f) => f % 2 === 0);
    const isAllOdd = customFactors.every((f) => f % 2 !== 0);

    const finalUnit =
      multiProductSteps.length > 0
        ? multiProductSteps[multiProductSteps.length - 1].accumulatedUnit
        : 0;

    let quickRule = '';
    if (hasZero) {
      quickRule = 'Tích chứa thừa số có tận cùng là 0 (ví dụ số tròn chục/tròn trăm), nên tích luôn có chữ số tận cùng là 0.';
    } else if (hasFive && hasEven) {
      quickRule = 'Tích chứa thừa số tận cùng là 5 và có ít nhất một thừa số chẵn, nên tận cùng luôn là 0 (vì 5 × số chẵn = tận cùng 0).';
    } else if (hasFive && isAllOdd) {
      quickRule = 'Tích chỉ gồm toàn các số lẻ và có chứa thừa số tận cùng là 5, nên tích luôn có chữ số tận cùng là 5 (vì 5 × số lẻ = tận cùng 5).';
    } else {
      quickRule = 'Nhân lần lượt các chữ số tận cùng từ trái sang phải để tìm chữ số tận cùng cuối cùng.';
    }

    return { hasZero, hasFive, hasEven, isAllOdd, finalUnit, quickRule };
  }, [customFactors, multiProductSteps]);

  // =========================================================================
  // 4. DẠNG 4: QUY TẮC ĐẶC BIỆT (5 × Chẵn, 5 × Lẻ, Bất biến 1, 5, 6)
  // =========================================================================
  const [specialRuleType, setSpecialRuleType] = useState<
    'five-even' | 'five-odd' | 'invariable' | 'continuous-four'
  >('five-odd');

  // =========================================================================
  // 5. DẠNG 5: VÒNG TRÒN CHU KỲ LŨY THỪA (aⁿ)
  // =========================================================================
  const [baseDigit, setBaseDigit] = useState<number>(7);
  const [exponent, setExponent] = useState<number>(2023);

  const currentCycle = CYCLES[baseDigit] || [baseDigit];
  const cycleLen = currentCycle.length;
  const rem = cycleLen > 1 ? (exponent % cycleLen === 0 ? cycleLen : exponent % cycleLen) : 1;
  const lastDigitResult = currentCycle[rem - 1];

  return (
    <div className="space-y-6">
      {/* 1. Header & Main Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-purple-200">
            🎯
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>CHỮ SỐ TẬN CÙNG & ĐẾM SỐ CHỮ SỐ 0</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Toán 5 Nâng cao & Bồi dưỡng HSG
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Phương pháp chia nhóm chu kỳ 4, ghép cặp 5×2 / 25×4 / 125×8 và phân tích chia hết cho 5, 25, 125 để tìm tận cùng và đếm số 0.
            </p>
          </div>
        </div>

        {/* 6 Mode Switch Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-full md:w-auto">
          <button
            id="tab-grouping"
            onClick={() => setActiveMode('grouping')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'grouping'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1">
              <Boxes className="w-3.5 h-3.5" />
              1. Chia nhóm & Cặp
            </span>
            <span className={`text-xs ${activeMode === 'grouping' ? 'text-purple-100' : 'text-slate-500'}`}>
              Nhóm 4 & Cặp 5×2
            </span>
          </button>

          <button
            id="tab-factor-5-25-125"
            onClick={() => setActiveMode('factor-5-25-125')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'factor-5-25-125'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1">
              <Split className="w-3.5 h-3.5" />
              2. Tầng 5, 25, 125
            </span>
            <span className={`text-xs ${activeMode === 'factor-5-25-125' ? 'text-purple-100' : 'text-slate-500'}`}>
              Liệt kê chi tiết số
            </span>
          </button>

          <button
            id="tab-legendre-division"
            onClick={() => setActiveMode('legendre-division')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'legendre-division'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1 text-amber-300">
              <Divide className="w-3.5 h-3.5 text-amber-300" />
              3. Mẹo chia 5 (Legendre)
            </span>
            <span className={`text-xs ${activeMode === 'legendre-division' ? 'text-purple-100' : 'text-slate-500'}`}>
              Bậc thang đếm số 0
            </span>
          </button>

          <button
            id="tab-multi-product"
            onClick={() => setActiveMode('multi-product')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'multi-product'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1">
              <Calculator className="w-3.5 h-3.5" />
              4. Tích nhiều số
            </span>
            <span className={`text-xs ${activeMode === 'multi-product' ? 'text-purple-100' : 'text-slate-500'}`}>
              Hạ tận cùng & nhân bước
            </span>
          </button>

          <button
            id="tab-special-rules"
            onClick={() => setActiveMode('special-rules')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'special-rules'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              5. Quy tắc nhanh
            </span>
            <span className={`text-xs ${activeMode === 'special-rules' ? 'text-purple-100' : 'text-slate-500'}`}>
              5 × Chẵn, 5 × Lẻ
            </span>
          </button>

          <button
            id="tab-power-cycle"
            onClick={() => setActiveMode('power-cycle')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center text-center gap-0.5 ${
              activeMode === 'power-cycle'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="font-extrabold flex items-center gap-1">
              <RotateCw className="w-3.5 h-3.5" />
              6. Chu kỳ lũy thừa
            </span>
            <span className={`text-xs ${activeMode === 'power-cycle' ? 'text-purple-100' : 'text-slate-500'}`}>
              Chu kỳ 1, 2, 4 khép kín
            </span>
          </button>
        </div>
      </div>

      {/* 2. CỐT LÕI KIẾN THỨC & CÔNG THỨC SƯ PHẠM */}
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-purple-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-purple-700" />
          <span>PHƯƠNG PHÁP CHIA NHÓM & PHÂN TÍCH CHIA HẾT (TRỌNG TÂM HSG TOÁN 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs font-black">1</span>
              Phương pháp chia nhóm 4:
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Tích 4 thừa số tận cùng <strong>3 hoặc 7</strong> luôn có tận cùng là <strong>1</strong>. Tích 4 thừa số tận cùng <strong>2, 4, 8</strong> luôn có tận cùng là <strong>6</strong>.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs font-black">2</span>
              Ghép cặp tạo số tròn chục, trăm:
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              • 2 × 5 = 10 ➔ <strong>1 chữ số 0</strong>.<br />
              • 4 × 25 = 100 ➔ <strong>2 chữ số 0</strong>.<br />
              • 8 × 125 = 1000 ➔ <strong>3 chữ số 0</strong>.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs font-black">3</span>
              Phân tích các tầng thừa số 5:
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Mỗi số chia hết cho <strong>5</strong> cho 1 thừa số 5; chia hết cho <strong>25</strong> (5 × 5) cho thêm 1 thừa số 5; chia hết cho <strong>125</strong> cho thêm 1 thừa số 5.
            </p>
          </div>

          <div className="bg-amber-50/90 p-3 rounded-xl border border-amber-300 space-y-1">
            <span className="font-bold text-amber-950 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-black">4</span>
              Mẹo chia liên tiếp 5 (Legendre):
            </span>
            <p className="text-amber-900 text-xs leading-relaxed">
              Lấy số cuối chia 5 lấy phần nguyên, thương lại chia tiếp cho 5 đến khi thương &lt; 5. Dãy từ A đến B: Lấy số 0 của (1 → B) trừ đi số 0 của (1 → A-1).
            </p>
          </div>
        </div>
      </div>

      {/* 3. BẢNG ĐIỀU KHIỂN & BÀI TOÁN MẪU */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
            {activeMode === 'grouping' && 'Chọn bài toán chia nhóm 4 hoặc ghép cặp 5×2, 25×4:'}
            {activeMode === 'factor-5-25-125' && 'Chọn bài toán phân tích chia hết cho 5, 25, 125 để đếm số 0:'}
            {activeMode === 'legendre-division' && 'Mẹo chia liên tiếp cho 5 lấy phần nguyên (Công thức Legendre):'}
            {activeMode === 'multi-product' && 'Nhập tích nhiều số bất kỳ:'}
            {activeMode === 'special-rules' && 'Các quy tắc nhận biết nhanh không cần tính:'}
            {activeMode === 'power-cycle' && 'Chọn cơ số và số mũ:'}
          </span>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="text-slate-500 mr-1 font-medium">Bài mẫu hay thi:</span>
            {activeMode === 'grouping' && (
              <>
                <button
                  onClick={() => {
                    setGroupingType('cycle4');
                    setSeqStart(3);
                    setSeqStep(10);
                    setSeqEnd(2023);
                  }}
                  className={`px-2 py-0.5 rounded-md border font-medium cursor-pointer ${
                    groupingType === 'cycle4' && seqStart === 3
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white border-slate-300 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  3 × 13 × ... × 2023
                </button>
                <button
                  onClick={() => {
                    setGroupingType('cycle4');
                    setSeqStart(7);
                    setSeqStep(10);
                    setSeqEnd(2027);
                  }}
                  className={`px-2 py-0.5 rounded-md border font-medium cursor-pointer ${
                    groupingType === 'cycle4' && seqStart === 7
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white border-slate-300 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  7 × 17 × ... × 2027
                </button>
                <button
                  onClick={() => {
                    setGroupingType('cycle4');
                    setSeqStart(2);
                    setSeqStep(10);
                    setSeqEnd(2022);
                  }}
                  className={`px-2 py-0.5 rounded-md border font-medium cursor-pointer ${
                    groupingType === 'cycle4' && seqStart === 2
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white border-slate-300 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  2 × 12 × ... × 2022
                </button>
                <button
                  onClick={() => {
                    setGroupingType('pair-zeros');
                    setPairCustomInput('2 × 4 × 8 × 5 × 25 × 125');
                  }}
                  className={`px-2 py-0.5 rounded-md border font-medium cursor-pointer ${
                    groupingType === 'pair-zeros'
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white border-slate-300 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  Ghép cặp: 2×4×8 × 5×25×125
                </button>
              </>
            )}

            {activeMode === 'factor-5-25-125' && (
              <>
                <button
                  onClick={() => {
                    setRangeStart(1);
                    setRangeEnd(50);
                    setRangeStep(1);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 50 (Có 25, 50)
                </button>
                <button
                  onClick={() => {
                    setRangeStart(13);
                    setRangeEnd(22);
                    setRangeStep(1);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  13 × 14 × ... × 22 (Đoạn giữa)
                </button>
                <button
                  onClick={() => {
                    setRangeStart(20);
                    setRangeEnd(40);
                    setRangeStep(1);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  20 × 21 × ... × 40 (Chứa 25)
                </button>
                <button
                  onClick={() => {
                    setRangeStart(1);
                    setRangeEnd(100);
                    setRangeStep(1);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 100 (24 số 0)
                </button>
                <button
                  onClick={() => {
                    setRangeStart(1);
                    setRangeEnd(150);
                    setRangeStep(1);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 150 (Chứa 125)
                </button>
              </>
            )}

            {activeMode === 'legendre-division' && (
              <>
                <button
                  onClick={() => {
                    setLegendreStart(29);
                    setLegendreEnd(255);
                  }}
                  className={`px-2 py-0.5 rounded-md border font-medium cursor-pointer ${
                    legendreStart === 29 && legendreEnd === 255
                      ? 'bg-purple-600 text-white border-purple-700'
                      : 'bg-white border-slate-300 hover:bg-purple-50 text-slate-700'
                  }`}
                >
                  29 × 30 × ... × 255 (Ví dụ mẫu chuẩn)
                </button>
                <button
                  onClick={() => {
                    setLegendreStart(1);
                    setLegendreEnd(50);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 50 (12 số 0)
                </button>
                <button
                  onClick={() => {
                    setLegendreStart(1);
                    setLegendreEnd(100);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 100 (24 số 0)
                </button>
                <button
                  onClick={() => {
                    setLegendreStart(1);
                    setLegendreEnd(2026);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 2 × ... × 2026 (504 số 0)
                </button>
                <button
                  onClick={() => {
                    setLegendreStart(50);
                    setLegendreEnd(500);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  50 × 51 × ... × 500 (HSG)
                </button>
              </>
            )}

            {activeMode === 'multi-product' && (
              <>
                <button
                  onClick={() => {
                    setCustomProductInput('13 × 27 × 49 × 71 × 83');
                    setMultiStepIndex(0);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  13 × 27 × 49 × 71 × 83
                </button>
                <button
                  onClick={() => {
                    setCustomProductInput('12 × 23 × 34 × 45 × 56');
                    setMultiStepIndex(0);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  12 × 23 × 34 × 45 × 56 (Có 5 & chẵn)
                </button>
              </>
            )}

            {activeMode === 'special-rules' && (
              <>
                <button
                  onClick={() => setSpecialRuleType('five-odd')}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 3 × 5 × ... × 99
                </button>
                <button
                  onClick={() => setSpecialRuleType('five-even')}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  1 × 3 × ... × 19 × 20
                </button>
              </>
            )}

            {activeMode === 'power-cycle' && (
              <>
                <button
                  onClick={() => {
                    setBaseDigit(7);
                    setExponent(2023);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  7²⁰²³
                </button>
                <button
                  onClick={() => {
                    setBaseDigit(2);
                    setExponent(2024);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-purple-50 cursor-pointer font-medium"
                >
                  2²⁰²⁴
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Controls per Mode */}
        {activeMode === 'grouping' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGroupingType('cycle4')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                  groupingType === 'cycle4'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                ① Chia nhóm 4 thừa số (Tận cùng 1 hoặc 6)
              </button>
              <button
                type="button"
                onClick={() => setGroupingType('pair-zeros')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                  groupingType === 'pair-zeros'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                ② Chia nhóm ghép cặp (2×5=10, 4×25=100, 8×125=1000)
              </button>
            </div>

            {groupingType === 'cycle4' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                  <label className="text-xs font-bold text-purple-900">Thừa số đầu tiên:</label>
                  <input
                    type="number"
                    min="1"
                    value={seqStart}
                    onChange={(e) => setSeqStart(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                    className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-purple-50 border border-purple-300 rounded-lg"
                  />
                  <span className="text-xs text-purple-700 block text-center">
                    Tận cùng là chữ số {seqStart % 10}
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                  <label className="text-xs font-bold text-indigo-900">Khoảng cách đều:</label>
                  <input
                    type="number"
                    min="1"
                    value={seqStep}
                    onChange={(e) => setSeqStep(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                    className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-indigo-50 border border-indigo-300 rounded-lg"
                  />
                  <span className="text-xs text-indigo-700 block text-center">
                    (Mặc định 10 để cùng tận cùng)
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-pink-200 space-y-1">
                  <label className="text-xs font-bold text-pink-900">Thừa số cuối cùng:</label>
                  <input
                    type="number"
                    min={seqStart}
                    value={seqEnd}
                    onChange={(e) =>
                      setSeqEnd(Math.max(seqStart, Math.floor(Number(e.target.value) || seqStart)))
                    }
                    className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-pink-50 border border-pink-300 rounded-lg"
                  />
                  <span className="text-xs text-pink-700 block text-center">
                    Tổng cộng: {factorCount} thừa số
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-2">
                <label className="text-xs font-bold text-purple-900 block">
                  Nhập tích các thừa số cần ghép cặp:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pairCustomInput}
                    onChange={(e) => setPairCustomInput(e.target.value)}
                    placeholder="VD: 2 × 4 × 8 × 5 × 25 × 125"
                    className="w-full px-3.5 py-2 font-mono font-bold text-base text-purple-950 bg-purple-50/70 border border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setPairCustomInput('16 × 25 × 125 × 5')}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl whitespace-nowrap border border-slate-300 cursor-pointer"
                  >
                    Mẫu khác
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeMode === 'factor-5-25-125' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                <label className="text-xs font-bold text-purple-900">Từ số (Đầu đoạn):</label>
                <input
                  type="number"
                  min="1"
                  value={rangeStart}
                  onChange={(e) => setRangeStart(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-purple-50 border border-purple-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-900">Đến số (Cuối đoạn):</label>
                <input
                  type="number"
                  min={rangeStart}
                  max="500"
                  value={rangeEnd}
                  onChange={(e) =>
                    setRangeEnd(Math.max(rangeStart, Math.floor(Number(e.target.value) || rangeStart)))
                  }
                  className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-indigo-50 border border-indigo-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-pink-200 space-y-1">
                <label className="text-xs font-bold text-pink-900">Bước nhảy (Khoảng cách):</label>
                <input
                  type="number"
                  min="1"
                  value={rangeStep}
                  onChange={(e) => setRangeStep(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-pink-50 border border-pink-300 rounded-lg"
                />
                <span className="text-xs text-pink-700 block text-center">
                  (= 1 cho tích tự nhiên liên tiếp)
                </span>
              </div>
            </div>
          </div>
        )}

        {activeMode === 'legendre-division' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                <label className="text-xs font-bold text-purple-900">
                  Số bắt đầu A (Đầu dãy tích):
                </label>
                <input
                  type="number"
                  min="1"
                  max="99999"
                  value={legendreStart}
                  onChange={(e) => setLegendreStart(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-purple-50 border border-purple-300 rounded-lg"
                />
                <span className="text-xs text-purple-700 block text-center">
                  (= 1 nếu dãy bắt đầu từ 1, hoặc &gt; 1 nếu là dãy đoạn giữa)
                </span>
              </div>

              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-900">
                  Số kết thúc B (Cuối dãy tích):
                </label>
                <input
                  type="number"
                  min={legendreStart}
                  max="999999"
                  value={legendreEnd}
                  onChange={(e) =>
                    setLegendreEnd(Math.max(legendreStart, Math.floor(Number(e.target.value) || legendreStart)))
                  }
                  className="w-full px-3 py-1.5 font-mono font-black text-lg text-center text-slate-800 bg-indigo-50 border border-indigo-300 rounded-lg"
                />
                <span className="text-xs text-indigo-700 block text-center">
                  (Biểu thức: {legendreStart} × {legendreStart + 1} × ... × {legendreEnd})
                </span>
              </div>
            </div>
          </div>
        )}

        {activeMode === 'multi-product' && (
          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-2">
            <label className="text-xs font-bold text-purple-900 block">
              Nhập biểu thức tích các thừa số:
            </label>
            <input
              id="input-multi-product-str"
              type="text"
              value={customProductInput}
              onChange={(e) => {
                setCustomProductInput(e.target.value);
                setMultiStepIndex(0);
              }}
              placeholder="VD: 13 × 27 × 49 × 71 × 83"
              className="w-full px-3.5 py-2 font-mono font-bold text-base text-purple-950 bg-purple-50/70 border border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-400 focus:outline-hidden"
            />
          </div>
        )}

        {activeMode === 'special-rules' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              onClick={() => setSpecialRuleType('five-odd')}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                specialRuleType === 'five-odd'
                  ? 'bg-purple-600 text-white border-purple-700 shadow-md ring-2 ring-purple-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">Quy tắc 1</span>
                <span className="text-xs font-bold">Tận cùng = 5</span>
              </div>
              <span className="text-xs font-extrabold">Tích toàn số lẻ có chứa 5</span>
              <span className={`text-xs ${specialRuleType === 'five-odd' ? 'text-purple-100' : 'text-slate-500'}`}>
                1 × 3 × 5 × ... × 99
              </span>
            </button>

            <button
              onClick={() => setSpecialRuleType('five-even')}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                specialRuleType === 'five-even'
                  ? 'bg-purple-600 text-white border-purple-700 shadow-md ring-2 ring-purple-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">Quy tắc 2</span>
                <span className="text-xs font-bold">Tận cùng = 0</span>
              </div>
              <span className="text-xs font-extrabold">Tích có chứa 5 và số chẵn</span>
              <span className={`text-xs ${specialRuleType === 'five-even' ? 'text-purple-100' : 'text-slate-500'}`}>
                1 × 3 × 5 × ... × 20
              </span>
            </button>

            <button
              onClick={() => setSpecialRuleType('invariable')}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                specialRuleType === 'invariable'
                  ? 'bg-purple-600 text-white border-purple-700 shadow-md ring-2 ring-purple-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">Quy tắc 3</span>
                <span className="text-xs font-bold">Bất biến 1, 5, 6</span>
              </div>
              <span className="text-xs font-extrabold">Tích các số cùng tận cùng 1, 5, 6</span>
              <span className={`text-xs ${specialRuleType === 'invariable' ? 'text-purple-100' : 'text-slate-500'}`}>
                21 × 31 × ... × 91
              </span>
            </button>

            <button
              onClick={() => setSpecialRuleType('continuous-four')}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                specialRuleType === 'continuous-four'
                  ? 'bg-purple-600 text-white border-purple-700 shadow-md ring-2 ring-purple-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider">Quy tắc 4</span>
                <span className="text-xs font-bold">Tận cùng 0 hoặc 4</span>
              </div>
              <span className="text-xs font-extrabold">Tích 4 số tự nhiên liên tiếp</span>
              <span className={`text-xs ${specialRuleType === 'continuous-four' ? 'text-purple-100' : 'text-slate-500'}`}>
                n × (n+1) × (n+2) × (n+3)
              </span>
            </button>
          </div>
        )}

        {activeMode === 'power-cycle' && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-purple-900 block mb-1.5">
                Chọn chữ số tận cùng của cơ số a:
              </label>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                  <button
                    key={digit}
                    onClick={() => setBaseDigit(digit)}
                    className={`py-2 rounded-xl font-mono font-black text-base transition-all cursor-pointer ${
                      baseDigit === digit
                        ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-400'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                    }`}
                  >
                    {digit}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-1">
              <label className="text-xs font-bold text-purple-900">
                Nhập số mũ n (hoặc số lượng thừa số nhân với nhau):
              </label>
              <input
                type="number"
                min="1"
                max="999999"
                value={exponent}
                onChange={(e) => setExponent(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. TRỰC QUAN HÓA CHUYÊN SÂU THEO TỪNG PHƯƠNG PHÁP */}
      <div className="bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 text-white rounded-3xl p-6 border-2 border-purple-400/40 shadow-lg space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-purple-800/80">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-300" />
            <span className="font-extrabold text-sm uppercase tracking-wide text-purple-200">
              {activeMode === 'grouping' &&
                (groupingType === 'cycle4'
                  ? `MÔ HÌNH CHIA NHÓM CHU KỲ 4 THỪA SỐ (${factorCount} THỪA SỐ)`
                  : `MÔ HÌNH GHÉP CẶP TẠO 10, 100, 1000`)}
              {activeMode === 'factor-5-25-125' &&
                `PHÂN TÍCH TẦNG CHIA HẾT CHO 5, 25, 125 (${decompAnalysis.list.length} THỪA SỐ TỪ ${rangeStart} ĐẾN ${rangeEnd})`}
              {activeMode === 'legendre-division' &&
                `MẸO CHIA LIÊN TIẾP CHO 5 (CÔNG THỨC LEGENDRE) - TÍCH ${legendreAnalysis.start} × ... × ${legendreAnalysis.end}`}
              {activeMode === 'multi-product' &&
                `HẠ TẬN CÙNG & NHÂN BƯỚC (${customFactors.length} THỪA SỐ)`}
              {activeMode === 'special-rules' && 'QUY TẮC NHẬN BIẾT NHANH TẬN CÙNG'}
              {activeMode === 'power-cycle' &&
                `VÒNG TRÒN CHU KỲ TẬN CÙNG ${baseDigit}ⁿ (SỐ MŨ n = ${exponent})`}
            </span>
          </div>

          <span className="text-xs font-mono px-3 py-1 rounded-full bg-purple-500/30 text-yellow-300 border border-purple-400/40 font-bold">
            {activeMode === 'grouping' &&
              (groupingType === 'cycle4'
                ? `Tận cùng = ${finalGroupUnit}`
                : `Có ${pairAnalysis.trailingZeros} chữ số 0 tận cùng`)}
            {activeMode === 'factor-5-25-125' &&
              `Có ${decompAnalysis.trailingZeros} chữ số 0 tận cùng (Tổng ${decompAnalysis.totalFactorsOf5} thừa số 5)`}
            {activeMode === 'legendre-division' &&
              `Có ${legendreAnalysis.totalZeros} chữ số 0 tận cùng`}
            {activeMode === 'multi-product' && `Tận cùng = ${multiProductAnalysis.finalUnit}`}
            {activeMode === 'special-rules' &&
              (specialRuleType === 'five-odd'
                ? 'Tận cùng = 5'
                : specialRuleType === 'five-even'
                ? 'Tận cùng = 0'
                : specialRuleType === 'invariable'
                ? 'Tận cùng = 1'
                : 'Tận cùng = 0 hoặc 4')}
            {activeMode === 'power-cycle' && `Tận cùng = ${lastDigitResult}`}
          </span>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: PHƯƠNG PHÁP CHIA NHÓM (GROUPING) */}
        {/* ========================================================================= */}
        {activeMode === 'grouping' && groupingType === 'cycle4' && (
          <div className="space-y-5">
            {/* Group Division Formula Banner */}
            <div className="p-4 bg-purple-900/40 border border-purple-400/40 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-purple-200 block font-medium">Công thức chia nhóm:</span>
                <span className="font-mono text-base font-bold text-yellow-300">
                  {factorCount} thừa số : 4 = {numFullGroups} nhóm (dư {remainderCount} thừa số)
                </span>
              </div>
              <div className="bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-700 font-mono text-right">
                <span className="text-slate-400 text-xs block">Mỗi nhóm 4 có tận cùng:</span>
                <span className="text-emerald-400 font-black text-sm">
                  ({seqUnitDigit} × {seqUnitDigit} × {seqUnitDigit} × {seqUnitDigit}) = ...{groupUnitProduct}
                </span>
              </div>
            </div>

            {/* Visual Representation of Group Cards */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                <Boxes className="w-4 h-4" />
                Sơ đồ phân rã thành các nhóm đóng khung 4 thừa số:
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Group 1 */}
                <div className="p-3.5 bg-slate-900/90 rounded-2xl border-2 border-purple-500/60 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-bold text-purple-300 border-b border-purple-800/60 pb-1">
                    <span>Nhóm 1 (4 thừa số đầu)</span>
                    <span className="text-yellow-300 font-mono">Tận cùng: {groupUnitProduct}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 font-mono text-xs text-white">
                    <span className="px-1.5 py-1 bg-purple-950 rounded border border-purple-700">{seqStart}</span>
                    <span>×</span>
                    <span className="px-1.5 py-1 bg-purple-950 rounded border border-purple-700">{seqStart + seqStep}</span>
                    <span>×</span>
                    <span className="px-1.5 py-1 bg-purple-950 rounded border border-purple-700">{seqStart + seqStep * 2}</span>
                    <span>×</span>
                    <span className="px-1.5 py-1 bg-purple-950 rounded border border-purple-700">{seqStart + seqStep * 3}</span>
                  </div>
                  <p className="text-xs text-slate-400 text-center font-mono">
                    = ...{seqUnitDigit} × ...{seqUnitDigit} × ...{seqUnitDigit} × ...{seqUnitDigit} = ...<strong className="text-yellow-300">{groupUnitProduct}</strong>
                  </p>
                </div>

                {/* Ellipsis if > 2 groups */}
                {numFullGroups > 2 && (
                  <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-dashed border-purple-500/40 flex flex-col items-center justify-center text-center space-y-1">
                    <span className="font-mono text-lg text-purple-300 font-bold">... × ... × ...</span>
                    <span className="text-xs text-slate-300">
                      Có <strong>{numFullGroups}</strong> nhóm tương tự
                    </span>
                    <span className="text-xs text-yellow-300 font-mono">
                      (...{groupUnitProduct}) × (...{groupUnitProduct}) × ... = ...{groupUnitProduct}
                    </span>
                  </div>
                )}

                {/* Remainder Box */}
                {remainderCount > 0 ? (
                  <div className="p-3.5 bg-amber-950/40 rounded-2xl border-2 border-amber-500/60 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-300 border-b border-amber-800/60 pb-1">
                      <span>Phần dư ({remainderCount} thừa số lẻ cuối)</span>
                      <span className="text-yellow-300 font-mono">Tận cùng: {remainderUnit}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 font-mono text-xs text-white">
                      {Array.from({ length: remainderCount }).map((_, rIdx) => {
                        const val = seqEnd - (remainderCount - 1 - rIdx) * seqStep;
                        return (
                          <React.Fragment key={rIdx}>
                            <span className="px-2 py-1 bg-amber-900/60 rounded border border-amber-600 font-bold">
                              {val}
                            </span>
                            {rIdx < remainderCount - 1 && <span>×</span>}
                          </React.Fragment>
                        );
                      })}
                    </div>
                    <p className="text-xs text-amber-200 text-center font-mono">
                      {Array.from({ length: remainderCount })
                        .map(() => `...${seqUnitDigit}`)
                        .join(' × ')}{' '}
                      = ...<strong className="text-yellow-300">{remainderUnit}</strong>
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-emerald-950/40 rounded-2xl border-2 border-emerald-500/60 flex flex-col items-center justify-center text-center space-y-1">
                    <span className="text-xs font-bold text-emerald-300">Chia hết cho 4 (Dư 0)</span>
                    <p className="text-xs text-slate-300">
                      Không còn thừa số dư nào. Toàn bộ tích được chia khít thành {numFullGroups} nhóm 4.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Step-by-step conclusion formula */}
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-purple-500/30 text-xs space-y-2">
              <span className="text-purple-300 font-bold block">Biểu thức tính tổng hợp:</span>
              <div className="font-mono text-sm text-yellow-300 font-bold bg-slate-950 p-2.5 rounded-xl text-center">
                Tích = (Nhóm 1 × Nhóm 2 × ... × Nhóm {numFullGroups}) × (Phần dư) <br />
                = (...{groupUnitProduct}) × (...{remainderUnit}) = ...
                <span className="text-emerald-400 font-black text-lg ml-1">{finalGroupUnit}</span>
              </div>
              <p className="text-slate-300 text-xs">
                ➔ Vậy tích có chữ số tận cùng là <strong className="text-emerald-300">{finalGroupUnit}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 1B: GHÉP CẶP 2×5, 4×25, 8×125 */}
        {/* ========================================================================= */}
        {activeMode === 'grouping' && groupingType === 'pair-zeros' && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-3 text-xs">
              <span className="text-amber-300 font-bold block uppercase">
                Nguyên tắc ghép cặp tạo số tròn chục / tròn trăm / tròn nghìn:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center font-mono">
                <div className="p-3 bg-purple-950/80 rounded-xl border border-purple-600 space-y-1">
                  <span className="text-purple-300 font-bold block text-xs">Cặp 1 (Tạo 10)</span>
                  <div className="text-yellow-300 font-black text-base">2 × 5 = 10</div>
                  <span className="text-emerald-300 text-xs block">➔ Thêm 1 chữ số 0</span>
                </div>
                <div className="p-3 bg-indigo-950/80 rounded-xl border border-indigo-600 space-y-1">
                  <span className="text-indigo-300 font-bold block text-xs">Cặp 2 (Tạo 100)</span>
                  <div className="text-yellow-300 font-black text-base">4 × 25 = 100</div>
                  <span className="text-emerald-300 text-xs block">➔ Thêm 2 chữ số 0</span>
                </div>
                <div className="p-3 bg-pink-950/80 rounded-xl border border-pink-600 space-y-1">
                  <span className="text-pink-300 font-bold block text-xs">Cặp 3 (Tạo 1000)</span>
                  <div className="text-yellow-300 font-black text-base">8 × 125 = 1000</div>
                  <span className="text-emerald-300 text-xs block">➔ Thêm 3 chữ số 0</span>
                </div>
              </div>
            </div>

            {/* Factors Breakdown Table */}
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-3">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wide">
                Bảng phân tích thừa số nguyên tố 2 và 5 của biểu thức:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {pairAnalysis.details.map((d, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center font-mono">
                    <span className="text-yellow-300 font-bold text-sm block">{d.num}</span>
                    <span className="text-slate-400 text-xs block mt-0.5">
                      {d.factor2 > 0 && `${d.factor2} số 2 `}
                      {d.factor5 > 0 && `${d.factor5} số 5`}
                      {d.factor2 === 0 && d.factor5 === 0 && 'khác 2,5'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Pairing conclusion */}
              <div className="p-3.5 bg-purple-950/80 rounded-xl border border-purple-500/40 text-xs space-y-1 font-mono">
                <div className="text-slate-300">
                  • Tổng số thừa số 2 có trong tích: <strong className="text-cyan-300">{pairAnalysis.twos}</strong>
                </div>
                <div className="text-slate-300">
                  • Tổng số thừa số 5 có trong tích: <strong className="text-amber-300">{pairAnalysis.fives}</strong>
                </div>
                <div className="text-yellow-300 font-bold text-sm pt-1">
                  ➔ Số cặp (2 × 5) ghép được là: min({pairAnalysis.twos}, {pairAnalysis.fives}) ={' '}
                  <span className="text-emerald-400 font-black text-lg">{pairAnalysis.trailingZeros}</span> cặp (10).
                </div>
                <div className="text-emerald-300 font-bold">
                  ➔ Tích có đúng {pairAnalysis.trailingZeros} chữ số 0 tận cùng.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: PHÂN TÍCH CHIA HẾT CHO 5, 25, 125 */}
        {/* ========================================================================= */}
        {activeMode === 'factor-5-25-125' && (
          <div className="space-y-5">
            {/* 3 Tier Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {/* Tier 1: Divisible by 5 */}
              <div className="p-3.5 bg-purple-950/80 rounded-2xl border-2 border-purple-500/60 space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-purple-200">TẦNG 1: CHIA HẾT CHO 5</span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-800 text-yellow-300 font-mono font-bold text-xs">
                    {decompAnalysis.divBy5.length} số
                  </span>
                </div>
                <p className="text-slate-300 text-xs">
                  Mỗi số đóng góp ít nhất <strong>1 thừa số 5</strong>.
                </p>
                <div className="text-amber-300 font-mono font-bold text-xs">
                  ➔ {decompAnalysis.divBy5.length} thừa số 5
                </div>
              </div>

              {/* Tier 2: Divisible by 25 */}
              <div className="p-3.5 bg-indigo-950/80 rounded-2xl border-2 border-indigo-500/60 space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-indigo-200">TẦNG 2: CHIA HẾT CHO 25</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-800 text-yellow-300 font-mono font-bold text-xs">
                    {decompAnalysis.divBy25.length} số
                  </span>
                </div>
                <p className="text-slate-300 text-xs">
                  Vì 25 = 5 × 5, mỗi số đóng góp <strong>thêm 1 thừa số 5</strong> nữa.
                </p>
                <div className="text-amber-300 font-mono font-bold text-xs">
                  ➔ Thêm {decompAnalysis.divBy25.length} thừa số 5
                </div>
              </div>

              {/* Tier 3: Divisible by 125 */}
              <div className="p-3.5 bg-pink-950/80 rounded-2xl border-2 border-pink-500/60 space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-pink-200">TẦNG 3: CHIA HẾT CHO 125</span>
                  <span className="px-2 py-0.5 rounded-full bg-pink-800 text-yellow-300 font-mono font-bold text-xs">
                    {decompAnalysis.divBy125.length} số
                  </span>
                </div>
                <p className="text-slate-300 text-xs">
                  Vì 125 = 5 × 5 × 5, mỗi số đóng góp <strong>thêm 1 thừa số 5</strong> thứ ba.
                </p>
                <div className="text-amber-300 font-mono font-bold text-xs">
                  ➔ Thêm {decompAnalysis.divBy125.length} thừa số 5
                </div>
              </div>
            </div>

            {/* Detailed Number Chips Breakdown */}
            <div className="p-4.5 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                  Danh sách chi tiết các số có chứa thừa số 5 trong tích:
                </span>
                <span className="text-xs text-purple-200">
                  {decompAnalysis.divBy5.length} số chứa 5
                </span>
              </div>

              {decompAnalysis.divBy5.length === 0 ? (
                <div className="p-3 bg-slate-950 rounded-xl text-center text-slate-400 text-xs">
                  Không có số nào chia hết cho 5 trong đoạn này ➔ Tích không có chữ số 0 tận cùng nào do thừa số 5.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {decompAnalysis.divBy5.map((item, idx) => {
                    const is25 = item.count5 >= 2;
                    const is125 = item.count5 >= 3;
                    return (
                      <div
                        key={idx}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 ${
                          is125
                            ? 'bg-pink-950/80 border-pink-500 text-pink-200'
                            : is25
                            ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200'
                            : 'bg-purple-950/80 border-purple-500 text-purple-200'
                        }`}
                      >
                        <span className="font-bold text-white text-sm">{item.num}</span>
                        <span className="text-xs opacity-75">({item.breakdown})</span>
                        <span className="px-1.5 py-0.2 rounded bg-yellow-400/20 text-yellow-300 text-xs font-black">
                          +{item.count5} số 5
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Total Math Calculation Formula */}
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-2 text-xs">
              <span className="text-purple-300 font-bold block">Tổng hợp số lượng thừa số:</span>
              <div className="p-3 bg-slate-950 rounded-xl font-mono text-xs space-y-1.5">
                <p className="text-slate-300">
                  • Tổng số thừa số 5 trong tích = {decompAnalysis.divBy5.length} (chia hết cho 5) +{' '}
                  {decompAnalysis.divBy25.length} (chia hết cho 25) + {decompAnalysis.divBy125.length} (chia hết cho 125) ={' '}
                  <strong className="text-yellow-300 text-sm">{decompAnalysis.totalFactorsOf5}</strong> thừa số 5.
                </p>
                <p className="text-slate-300">
                  • Tổng số thừa số 2 trong tích = <strong className="text-cyan-300">{decompAnalysis.totalFactorsOf2}</strong> thừa số 2.
                </p>
                <p className="text-slate-300">
                  • Vì số thừa số 2 ({decompAnalysis.totalFactorsOf2}) ≥ số thừa số 5 ({decompAnalysis.totalFactorsOf5}) nên số chữ số 0 tận cùng đúng bằng số thừa số 5.
                </p>
                <div className="pt-2 border-t border-slate-800 text-emerald-400 font-black text-sm">
                  ➔ KẾT LUẬN: Tích có đúng <span className="text-xl text-yellow-300">{decompAnalysis.trailingZeros}</span> chữ số 0 tận cùng.
                </div>
              </div>
            </div>

            {/* 2 Last Digits Divisibility Analysis (Chia hết cho 4 & 25) */}
            <div className="p-4 bg-indigo-950/70 rounded-2xl border border-indigo-500/40 text-xs space-y-2">
              <span className="text-indigo-200 font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                Mở rộng: Phân tích 2 chữ số tận cùng bằng dấu hiệu chia hết cho 4 và 25:
              </span>
              <p className="text-slate-200 leading-relaxed text-xs">
                • Tích có ít nhất 2 thừa số 2 (chia hết cho 4) và có ít nhất 2 thừa số 5 (chia hết cho 25).<br />
                • Do ƯCLN(4, 25) = 1 nên tích chia hết cho 4 × 25 = 100.<br />
                ➔ Khi một số chia hết cho 100, <strong>2 chữ số tận cùng của nó chắc chắn là 00</strong>.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: MẸO CHIA LIÊN TIẾP CHO 5 (CÔNG THỨC LEGENDRE) */}
        {/* ========================================================================= */}
        {activeMode === 'legendre-division' && (
          <div className="space-y-5">
            {/* 1. Sơ đồ quy đổi phân rã dãy số */}
            <div className="p-4 bg-slate-900/90 border border-purple-500/40 rounded-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-800/60 pb-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4" />
                  Sơ đồ quy đổi tích về dãy bắt đầu từ 1:
                </span>
                <span className="text-xs font-mono text-purple-200">
                  Biểu thức: {legendreAnalysis.start} × {legendreAnalysis.start + 1} × ... × {legendreAnalysis.end}
                </span>
              </div>

              {legendreAnalysis.isSegment ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Tích không bắt đầu từ 1, ta đưa về dạng chuẩn bằng cách xét dãy lớn từ <strong>1 đến {legendreAnalysis.end}</strong> và trừ đi phần mượn thêm từ <strong>1 đến {legendreAnalysis.aMinus1}</strong>:
                  </p>

                  {/* Visual Bar segments */}
                  <div className="p-3 bg-slate-950 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-slate-400 w-24 text-right">Toàn bộ dãy:</span>
                      <div className="flex-1 flex rounded-lg overflow-hidden border border-purple-500/40 text-xs font-bold">
                        <div className="bg-rose-950/80 border-r border-rose-600/50 text-rose-300 py-1.5 px-3 text-center flex-1">
                          1 → {legendreAnalysis.aMinus1} (Phần bù trừ đi)
                        </div>
                        <div className="bg-purple-800/80 text-yellow-300 py-1.5 px-3 text-center flex-2">
                          {legendreAnalysis.start} → {legendreAnalysis.end} (Đoạn bài toán yêu cầu)
                        </div>
                      </div>
                    </div>

                    <div className="text-center font-mono text-xs text-yellow-300 font-bold pt-1">
                      Số chữ số 0 của ({legendreAnalysis.start} × ... × {legendreAnalysis.end}) = Số chữ số 0 của (1 → {legendreAnalysis.end}) - Số chữ số 0 của (1 → {legendreAnalysis.aMinus1})
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-950 rounded-xl text-center space-y-1">
                  <p className="text-xs text-slate-300">
                    Dãy số bắt đầu từ <strong>1 đến {legendreAnalysis.end}</strong> (dạng chuẩn tích các số tự nhiên liên tiếp):
                  </p>
                  <div className="font-mono text-yellow-300 font-bold text-sm">
                    Tích = 1 × 2 × 3 × ... × {legendreAnalysis.end}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Bảng bậc thang chia liên tiếp cho 5 (Dual columns or single) */}
            <div className={`grid gap-4 ${legendreAnalysis.isSegment ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
              {/* Cột 1: Dãy lớn 1 -> B */}
              <div className="bg-slate-900/90 p-4.5 rounded-2xl border-2 border-purple-500/50 space-y-3">
                <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
                  <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black">1</span>
                    Đếm số chữ số 0 của đoạn từ 1 đến {legendreAnalysis.end}:
                  </span>
                  <span className="text-xs font-mono text-yellow-300 font-bold">
                    Cột dãy lớn
                  </span>
                </div>

                <p className="text-xs text-slate-400">
                  Lấy số cuối <strong>{legendreAnalysis.end}</strong> chia cho 5. Được thương bao nhiêu lại chia tiếp cho 5 (chỉ lấy phần nguyên) cho đến khi thương nhỏ hơn 5 thì dừng lại:
                </p>

                <div className="space-y-2">
                  {legendreAnalysis.fullRange.steps.length === 0 ? (
                    <div className="p-3 bg-purple-950/40 rounded-xl text-xs text-slate-300 text-center">
                      Vì {legendreAnalysis.end} &lt; 5 nên không có số nào chia hết cho 5 (0 chữ số 0).
                    </div>
                  ) : (
                    legendreAnalysis.fullRange.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-purple-950/70 border border-purple-500/30 rounded-xl text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-md bg-purple-700 text-white flex items-center justify-center text-xs font-bold">
                              Lần {step.tier}
                            </span>
                            <span className="text-yellow-300 font-bold text-sm">
                              {step.dividend} : 5 = {step.quotient}
                            </span>
                            {step.remainder > 0 && (
                              <span className="text-slate-400 text-xs">
                                (dư {step.remainder})
                              </span>
                            )}
                          </div>
                          <span className="px-2 py-0.5 rounded bg-yellow-400/20 text-yellow-300 font-bold text-xs border border-yellow-400/30">
                            +{step.quotient} thừa số 5
                          </span>
                        </div>
                        <p className="text-xs text-purple-200">
                          {step.meaning}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {legendreAnalysis.fullRange.steps.length > 0 && (
                  <div className="p-3 bg-purple-900/60 border border-purple-400/40 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-purple-200 font-bold">
                      Tổng số thừa số 5 của dãy 1 → {legendreAnalysis.end}:
                    </span>
                    <span className="font-mono text-yellow-300 font-extrabold text-sm">
                      {legendreAnalysis.fullRange.steps.map((s) => s.quotient).join(' + ')} = {legendreAnalysis.fullRange.totalFactors5} chữ số 0
                    </span>
                  </div>
                )}
              </div>

              {/* Cột 2: Dãy bù 1 -> A-1 (Nếu có) */}
              {legendreAnalysis.isSegment && (
                <div className="bg-slate-900/90 p-4.5 rounded-2xl border-2 border-rose-500/50 space-y-3">
                  <div className="flex items-center justify-between border-b border-rose-800/60 pb-2">
                    <span className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-black">2</span>
                      Đếm số chữ số 0 của đoạn từ 1 đến {legendreAnalysis.aMinus1}:
                    </span>
                    <span className="text-xs font-mono text-rose-300 font-bold">
                      Cột phần trừ đi
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    Áp dụng quy tắc tương tự để đếm số chữ số 0 của đoạn mượn thêm từ <strong>1 đến {legendreAnalysis.aMinus1}</strong>:
                  </p>

                  <div className="space-y-2">
                    {!legendreAnalysis.excludedRange || legendreAnalysis.excludedRange.steps.length === 0 ? (
                      <div className="p-3 bg-rose-950/40 border border-rose-800/40 rounded-xl text-xs text-rose-200 text-center space-y-1">
                        <span className="font-bold block">
                          Vì {legendreAnalysis.aMinus1} &lt; 5 nên đoạn từ 1 đến {legendreAnalysis.aMinus1} không có số nào chia hết cho 5.
                        </span>
                        <span className="font-mono text-yellow-300 font-bold text-xs block">
                          ➔ Số chữ số 0 của đoạn trừ đi = 0
                        </span>
                      </div>
                    ) : (
                      legendreAnalysis.excludedRange.steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-rose-950/70 border border-rose-500/30 rounded-xl text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-md bg-rose-700 text-white flex items-center justify-center text-xs font-bold">
                                Lần {step.tier}
                              </span>
                              <span className="text-yellow-300 font-bold text-sm">
                                {step.dividend} : 5 = {step.quotient}
                              </span>
                              {step.remainder > 0 && (
                                <span className="text-slate-400 text-xs">
                                  (dư {step.remainder})
                                </span>
                              )}
                            </div>
                            <span className="px-2 py-0.5 rounded bg-rose-400/20 text-rose-200 font-bold text-xs border border-rose-400/30">
                              +{step.quotient} thừa số 5
                            </span>
                          </div>
                          <p className="text-xs text-rose-200">
                            {step.meaning}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {legendreAnalysis.excludedRange && legendreAnalysis.excludedRange.steps.length > 0 && (
                    <div className="p-3 bg-rose-900/60 border border-rose-400/40 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-rose-200 font-bold">
                        Tổng số thừa số 5 của dãy 1 → {legendreAnalysis.aMinus1}:
                      </span>
                      <span className="font-mono text-yellow-300 font-extrabold text-sm">
                        {legendreAnalysis.excludedRange.steps.map((s) => s.quotient).join(' + ')} = {legendreAnalysis.excludedRange.totalFactors5} chữ số 0
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Phép tính cuối cùng & Hộp kết luận */}
            <div className="p-5 bg-gradient-to-r from-purple-950 via-indigo-950 to-purple-950 border-2 border-yellow-400/70 rounded-2xl text-center space-y-3 shadow-md">
              <div className="text-xs font-extrabold uppercase tracking-wider text-yellow-300">
                {legendreAnalysis.isSegment ? '3. Phép tính trừ và kết luận đáp số:' : '2. Kết luận đáp số:'}
              </div>

              {legendreAnalysis.isSegment ? (
                <div className="space-y-1">
                  <div className="font-mono text-base sm:text-lg text-white">
                    Số chữ số 0 = <span className="text-purple-300">{legendreAnalysis.fullRange.totalFactors5}</span> - <span className="text-rose-300">{legendreAnalysis.excludedRange?.totalFactors5 || 0}</span> = <span className="text-2xl text-yellow-300 font-black">{legendreAnalysis.totalZeros}</span> (chữ số 0)
                  </div>
                  <p className="text-xs text-slate-300">
                    Lấy số chữ số 0 của cả dãy lớn trừ đi số chữ số 0 của đoạn không thuộc bài toán.
                  </p>
                </div>
              ) : (
                <div className="font-mono text-lg text-white">
                  Tích từ 1 đến {legendreAnalysis.end} có đúng <span className="text-2xl text-yellow-300 font-black">{legendreAnalysis.totalZeros}</span> chữ số 0 tận cùng.
                </div>
              )}

              <div className="pt-2 border-t border-purple-800/80 text-xs text-purple-200">
                ⭐ <strong>Nhận xét quan trọng:</strong> Vì trong tích các số tự nhiên liên tiếp, số lượng thừa số 2 luôn nhiều hơn số lượng thừa số 5, nên <strong>số chữ số 0 tận cùng đúng bằng tổng số thừa số 5</strong> có trong tích!
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: TÍCH NHIỀU SỐ BẤT KỲ (HẠ TẬN CÙNG & NHÂN BƯỚC) */}
        {/* ========================================================================= */}
        {activeMode === 'multi-product' && (
          <div className="space-y-5">
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-purple-500/30 space-y-3">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wide">
                Trích xuất chữ số hàng đơn vị và hạ để nhân rút gọn:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2 p-3 bg-slate-950 rounded-xl">
                {customFactors.map((num, idx) => {
                  const unit = num % 10;
                  const prefix = Math.floor(num / 10);
                  return (
                    <React.Fragment key={idx}>
                      <div className="px-3 py-1.5 bg-purple-900/40 border border-purple-500/50 rounded-xl font-mono text-base flex items-center">
                        {prefix > 0 && <span className="text-slate-400">{prefix}</span>}
                        <span className="text-yellow-300 font-black text-lg bg-yellow-500/20 px-1 rounded ml-0.5">
                          {unit}
                        </span>
                      </div>
                      {idx < customFactors.length - 1 && (
                        <span className="text-purple-400 font-black text-lg">×</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Multi step flow */}
            <div className="bg-slate-900/90 p-4 rounded-2xl border border-purple-500/30 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300 uppercase">
                  Nhân tích lũy từng bước:
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={multiStepIndex <= 0}
                    onClick={() => setMultiStepIndex((prev) => Math.max(0, prev - 1))}
                    className="p-1 rounded bg-purple-900/60 hover:bg-purple-800 disabled:opacity-30 text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-purple-200 px-1">
                    {multiStepIndex + 1}/{multiProductSteps.length}
                  </span>
                  <button
                    disabled={multiStepIndex >= multiProductSteps.length - 1}
                    onClick={() => setMultiStepIndex((prev) => Math.min(multiProductSteps.length - 1, prev + 1))}
                    className="p-1 rounded bg-purple-900/60 hover:bg-purple-800 disabled:opacity-30 text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {multiProductSteps.slice(0, multiStepIndex + 1).map((st, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
                      i === multiStepIndex
                        ? 'bg-purple-800/50 border-purple-400 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span>{st.explanation}</span>
                    <span className="text-amber-300 font-black text-sm pl-2">
                      ...{st.accumulatedUnit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: QUY TẮC NHẬN BIẾT NHANH */}
        {/* ========================================================================= */}
        {activeMode === 'special-rules' && (
          <div className="p-5 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-4 text-xs">
            {specialRuleType === 'five-odd' && (
              <>
                <div className="text-center font-mono text-lg text-yellow-300 font-bold">
                  A = 1 × 3 × 5 × 7 × ... × 99
                </div>
                <p className="text-slate-300 leading-relaxed">
                  • Tích A gồm toàn các số lẻ (lẻ × lẻ = lẻ).<br />
                  • Trong tích A có chứa thừa số <strong>5</strong>.<br />
                  • Mà 5 × (số lẻ) luôn có chữ số tận cùng là <strong>5</strong>.<br />
                  ➔ <strong>Kết luận: Tích A luôn có chữ số tận cùng là 5.</strong>
                </p>
              </>
            )}

            {specialRuleType === 'five-even' && (
              <>
                <div className="text-center font-mono text-lg text-yellow-300 font-bold">
                  B = 1 × 3 × 5 × ... × 19 × 20
                </div>
                <p className="text-slate-300 leading-relaxed">
                  • Trong tích B có chứa thừa số 5 và thừa số chẵn 20 (hoặc 2, 4, 6...).<br />
                  • Ta có 5 × (số chẵn) = ... 0.<br />
                  • Số có tận cùng là 0 nhân với bất kỳ số nào cũng cho tận cùng là 0.<br />
                  ➔ <strong>Kết luận: Tích B luôn có chữ số tận cùng là 0.</strong>
                </p>
              </>
            )}

            {specialRuleType === 'invariable' && (
              <>
                <div className="text-center font-mono text-lg text-yellow-300 font-bold">
                  C = 21 × 31 × 41 × ... × 91
                </div>
                <p className="text-slate-300 leading-relaxed">
                  • Tất cả thừa số đều có tận cùng là 1 (hoặc cùng 5, cùng 6).<br />
                  • Các chữ số 0, 1, 5, 6 khi nhân với chính nó luôn giữ nguyên chữ số tận cùng.<br />
                  ➔ <strong>Kết luận: Tích C luôn có chữ số tận cùng là 1.</strong>
                </p>
              </>
            )}

            {specialRuleType === 'continuous-four' && (
              <>
                <div className="text-center font-mono text-lg text-yellow-300 font-bold">
                  D = n × (n+1) × (n+2) × (n+3)
                </div>
                <p className="text-slate-300 leading-relaxed">
                  • Trong 4 số tự nhiên liên tiếp luôn có ít nhất 2 số chẵn.<br />
                  • Nếu có thừa số tận cùng là 0 hoặc 5: Tích có 5 × (số chẵn) ➔ tận cùng 0.<br />
                  • Nếu không có 0 hoặc 5: 4 chữ số tận cùng là (1,2,3,4) có 1 × 2 × 3 × 4 = 24 ➔ tận cùng 4; hoặc (6,7,8,9) có 6 × 7 × 8 × 9 = 3024 ➔ tận cùng 4.<br />
                  ➔ <strong>Kết luận: Tích 4 số tự nhiên liên tiếp chỉ có thể tận cùng bằng 0 hoặc 4.</strong>
                </p>
              </>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 5: VÒNG TRÒN CHU KỲ LŨY THỪA */}
        {/* ========================================================================= */}
        {activeMode === 'power-cycle' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-900/90 rounded-2xl border border-purple-500/30 text-center space-y-2">
              <span className="text-purple-300 font-bold block">
                Chu kỳ tận cùng của cơ số {baseDigit}:
              </span>
              <div className="font-mono text-base text-yellow-300 font-bold">
                {currentCycle.join(' ➔ ')} (Chu kỳ gồm {cycleLen} số lặp lại)
              </div>
              <p className="text-slate-300 text-xs">
                Chia số mũ {exponent} cho độ dài chu kỳ {cycleLen}: {exponent} : {cycleLen} ={' '}
                {Math.floor(exponent / cycleLen)} (dư {exponent % cycleLen}).
              </p>
              <div className="font-mono text-emerald-400 font-black text-base pt-1">
                ➔ Chữ số tận cùng của {baseDigit}^{exponent} (hoặc {baseDigit}ⁿ) là: {lastDigitResult}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. BÀI GIẢI CHI TIẾT CHUẨN SƯ PHẠM TIỂU HỌC & NÚT GIẢI BÀI TƯƠNG TỰ */}
      <div className="bg-white border-2 border-purple-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-purple-900 font-extrabold text-base border-b border-purple-100 pb-3">
          <Award className="w-5 h-5 text-purple-600" />
          <span>BÀI GIẢI MẪU CHUẨN SƯ PHẠM TOÁN LỚP 5</span>
        </div>

        <div className="text-xs text-slate-700 space-y-2 leading-relaxed bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
          {activeMode === 'grouping' && groupingType === 'cycle4' && (
            <>
              <p>
                <strong>Bước 1:</strong> Số các thừa số có trong tích là: ({seqEnd} - {seqStart}) : {seqStep} + 1 ={' '}
                <strong>{factorCount}</strong> (thừa số).
              </p>
              <p>
                <strong>Bước 2:</strong> Tất cả các thừa số đều có chữ số tận cùng là <strong>{seqUnitDigit}</strong>. Ta nhóm cứ 4 thừa số thành một nhóm vì:
                <br />
                <span className="font-mono font-bold text-purple-900">
                  (...{seqUnitDigit} × ...{seqUnitDigit} × ...{seqUnitDigit} × ...{seqUnitDigit}) = ...{groupUnitProduct}
                </span>
              </p>
              <p>
                <strong>Bước 3:</strong> Ta thực hiện phép chia để tìm số nhóm:
                <br />
                <span className="font-mono font-bold text-indigo-900">
                  {factorCount} : 4 = {numFullGroups} (nhóm) dư {remainderCount} (thừa số).
                </span>
              </p>
              <p>
                <strong>Bước 4:</strong> Tích của {numFullGroups} nhóm có tận cùng là {groupUnitProduct} vẫn có tận cùng là{' '}
                {groupUnitProduct}. Phần dư gồm {remainderCount} thừa số có tận cùng là {remainderUnit}.
                <br />
                Vậy tận cùng của cả biểu thức là: ...{groupUnitProduct} × ...{remainderUnit} = ...<strong>{finalGroupUnit}</strong>.
              </p>
              <p className="text-right font-bold text-purple-950 pt-1">
                Đáp số: Chữ số tận cùng của tích là {finalGroupUnit}.
              </p>
            </>
          )}

          {activeMode === 'grouping' && groupingType === 'pair-zeros' && (
            <>
              <p>
                <strong>Bước 1:</strong> Ta phân tích các thừa số trong tích thành các lũy thừa của 2 và 5:
                <br />
                • Số thừa số 2 có trong tích là: <strong>{pairAnalysis.twos}</strong> (thừa số 2).
                <br />
                • Số thừa số 5 có trong tích là: <strong>{pairAnalysis.fives}</strong> (thừa số 5).
              </p>
              <p>
                <strong>Bước 2:</strong> Cứ một thừa số 2 nhân với một thừa số 5 tạo thành một số 10 (cho 1 chữ số 0 tận cùng). Ta ghép được: min({pairAnalysis.twos}, {pairAnalysis.fives}) ={' '}
                <strong>{pairAnalysis.trailingZeros}</strong> cặp (2 × 5).
              </p>
              <p className="text-right font-bold text-purple-950 pt-1">
                Đáp số: Tích có tận cùng là {pairAnalysis.trailingZeros} chữ số 0.
              </p>
            </>
          )}

          {activeMode === 'factor-5-25-125' && (
            <>
              <p>
                <strong>Bước 1:</strong> Trong tích các số tự nhiên từ {rangeStart} đến {rangeEnd}, số lượng các thừa số 2 luôn nhiều hơn số lượng thừa số 5. Vì vậy, <strong>số chữ số 0 tận cùng của tích đúng bằng tổng số thừa số 5</strong> có trong tích.
              </p>
              <p>
                <strong>Bước 2:</strong> Ta phân tích số lượng thừa số 5 theo từng tầng:
                <br />
                • Các số chia hết cho 5 gồm <strong>{decompAnalysis.divBy5.length}</strong> số ({decompAnalysis.divBy5.map((s) => s.num).join(', ')}), mỗi số cho 1 thừa số 5.
                <br />
                {decompAnalysis.divBy25.length > 0 && (
                  <>
                    • Trong đó có <strong>{decompAnalysis.divBy25.length}</strong> số chia hết cho 25 ({decompAnalysis.divBy25.map((s) => s.num).join(', ')}), mỗi số đóng góp thêm 1 thừa số 5 nữa.
                    <br />
                  </>
                )}
                {decompAnalysis.divBy125.length > 0 && (
                  <>
                    • Trong đó có <strong>{decompAnalysis.divBy125.length}</strong> số chia hết cho 125 ({decompAnalysis.divBy125.map((s) => s.num).join(', ')}), mỗi số đóng góp thêm 1 thừa số 5 thứ ba.
                    <br />
                  </>
                )}
              </p>
              <p>
                <strong>Bước 3:</strong> Tổng số thừa số 5 có trong tích là:{' '}
                {decompAnalysis.divBy5.length} + {decompAnalysis.divBy25.length}
                {decompAnalysis.divBy125.length > 0 ? ` + ${decompAnalysis.divBy125.length}` : ''} ={' '}
                <strong>{decompAnalysis.totalFactorsOf5}</strong> (thừa số 5).
              </p>
              <p className="text-right font-bold text-purple-950 pt-1">
                Đáp số: Tích có tận cùng là {decompAnalysis.trailingZeros} chữ số 0.
              </p>
            </>
          )}

          {activeMode === 'legendre-division' && (
            <>
              {legendreAnalysis.isSegment ? (
                <>
                  <p>
                    <strong>Bước 1:</strong> Xét tích các số tự nhiên liên tiếp từ 1 đến {legendreAnalysis.end}.
                    <br />
                    Ta đếm số chữ số 0 tận cùng của dãy (1 × 2 × ... × {legendreAnalysis.end}) bằng cách chia liên tiếp cho 5:
                    <br />
                    {legendreAnalysis.fullRange.steps.map((s) => (
                      <span key={s.tier} className="block pl-4 font-mono text-xs text-purple-900">
                        • {s.dividend} : 5 = {s.quotient} {s.remainder > 0 ? `(dư ${s.remainder})` : ''} ➔ {s.meaning} (+{s.quotient} thừa số 5)
                      </span>
                    ))}
                    Tổng số chữ số 0 của dãy từ 1 đến {legendreAnalysis.end} là: {legendreAnalysis.fullRange.steps.map((s) => s.quotient).join(' + ')} = <strong>{legendreAnalysis.fullRange.totalFactors5}</strong> (chữ số 0).
                  </p>

                  <p>
                    <strong>Bước 2:</strong> Ta đếm số chữ số 0 tận cùng của phần mượn thêm từ 1 đến {legendreAnalysis.aMinus1}:
                    <br />
                    {!legendreAnalysis.excludedRange || legendreAnalysis.excludedRange.steps.length === 0 ? (
                      <span className="block pl-4 text-purple-900">
                        • Vì {legendreAnalysis.aMinus1} &lt; 5 nên đoạn từ 1 đến {legendreAnalysis.aMinus1} không có số nào chia hết cho 5 ➔ có <strong>0</strong> chữ số 0.
                      </span>
                    ) : (
                      <>
                        {legendreAnalysis.excludedRange.steps.map((s) => (
                          <span key={s.tier} className="block pl-4 font-mono text-xs text-purple-900">
                            • {s.dividend} : 5 = {s.quotient} {s.remainder > 0 ? `(dư ${s.remainder})` : ''} ➔ (+{s.quotient} thừa số 5)
                          </span>
                        ))}
                        Tổng số chữ số 0 của dãy từ 1 đến {legendreAnalysis.aMinus1} là: {legendreAnalysis.excludedRange.steps.map((s) => s.quotient).join(' + ')} = <strong>{legendreAnalysis.excludedRange.totalFactors5}</strong> (chữ số 0).
                      </>
                    )}
                  </p>

                  <p>
                    <strong>Bước 3:</strong> Số chữ số 0 tận cùng của tích ({legendreAnalysis.start} × {legendreAnalysis.start + 1} × ... × {legendreAnalysis.end}) là:
                    <br />
                    <span className="font-mono font-bold text-indigo-950 block pl-4 text-sm">
                      {legendreAnalysis.fullRange.totalFactors5} - {legendreAnalysis.excludedRange?.totalFactors5 || 0} = {legendreAnalysis.totalZeros} (chữ số 0).
                    </span>
                  </p>

                  <p className="text-right font-bold text-purple-950 pt-1">
                    Đáp số: Tích có tận cùng là {legendreAnalysis.totalZeros} chữ số 0.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Bước 1:</strong> Trong tích các số tự nhiên liên tiếp từ 1 đến {legendreAnalysis.end}, số thừa số 2 luôn nhiều hơn số thừa số 5, do đó số chữ số 0 tận cùng đúng bằng số thừa số 5 có trong tích.
                  </p>
                  <p>
                    <strong>Bước 2:</strong> Ta thực hiện chia liên tiếp cho 5 để đếm các tầng thừa số 5:
                    <br />
                    {legendreAnalysis.fullRange.steps.map((s) => (
                      <span key={s.tier} className="block pl-4 font-mono text-xs text-purple-900">
                        • {s.dividend} : 5 = {s.quotient} {s.remainder > 0 ? `(dư ${s.remainder})` : ''} ➔ {s.meaning} (+{s.quotient} thừa số 5)
                      </span>
                    ))}
                  </p>
                  <p>
                    <strong>Bước 3:</strong> Tổng số thừa số 5 (tương ứng với số chữ số 0 tận cùng) là:
                    <br />
                    <span className="font-mono font-bold text-indigo-950 block pl-4 text-sm">
                      {legendreAnalysis.fullRange.steps.map((s) => s.quotient).join(' + ')} = {legendreAnalysis.totalZeros} (chữ số 0).
                    </span>
                  </p>
                  <p className="text-right font-bold text-purple-950 pt-1">
                    Đáp số: Tích có tận cùng là {legendreAnalysis.totalZeros} chữ số 0.
                  </p>
                </>
              )}
            </>
          )}

          {activeMode === 'multi-product' && (
            <>
              <p>
                <strong>Phương pháp:</strong> Chữ số tận cùng của một tích chỉ phụ thuộc vào chữ số tận cùng của các thừa số.
              </p>
              <p>
                Ta hạ lần lượt các chữ số tận cùng: {customFactors.map((n) => n % 10).join(' × ')}.
              </p>
              <p>
                Nhân lũy tiến từng cặp từ trái sang phải ta thu được chữ số tận cùng là{' '}
                <strong>{multiProductAnalysis.finalUnit}</strong>.
              </p>
              <p className="text-right font-bold text-purple-950">
                Đáp số: Chữ số tận cùng là {multiProductAnalysis.finalUnit}.
              </p>
            </>
          )}

          {activeMode === 'special-rules' && (
            <p>
              Áp dụng quy tắc suy luận nhanh không cần tính toán dựa vào tính chất chia hết và đặc điểm của chữ số 5, chẵn, lẻ.
            </p>
          )}

          {activeMode === 'power-cycle' && (
            <p>
              Áp dụng vòng tròn chu kỳ lũy thừa, lấy số mũ chia cho độ dài chu kỳ lặp lại ({cycleLen}) để xác định vị trí tương ứng.
            </p>
          )}
        </div>

        {/* Solver Launch Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              const text =
                activeMode === 'grouping'
                  ? groupingType === 'cycle4'
                    ? `Dùng phương pháp chia nhóm, tìm chữ số tận cùng của tích: ${seqStart} x ${seqStart + seqStep} x ... x ${seqEnd}.`
                    : `Tìm số chữ số 0 tận cùng của tích bằng cách ghép cặp: ${pairCustomInput}.`
                  : activeMode === 'factor-5-25-125'
                  ? `Bằng cách phân tích các số chia hết cho 5, 25, 125, hãy tìm số chữ số 0 tận cùng của tích: ${rangeStart} x ${rangeStart + rangeStep} x ... x ${rangeEnd}.`
                  : activeMode === 'legendre-division'
                  ? `Bằng phương pháp chia liên tiếp cho 5, hãy tìm số chữ số 0 tận cùng của tích: ${legendreStart} x ${legendreStart + 1} x ... x ${legendreEnd}.`
                  : activeMode === 'multi-product'
                  ? `Tìm chữ số tận cùng của tích: ${customFactors.join(' x ')}.`
                  : activeMode === 'special-rules'
                  ? 'Tìm chữ số tận cùng của tích các số lẻ liên tiếp có chứa 5.'
                  : `Tìm chữ số tận cùng của ${baseDigit}^${exponent}.`;
              onSelectProblemToSolve(text, 'Lớp 5');
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Luyện tập bài toán dạng này với AI</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
