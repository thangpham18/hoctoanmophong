import React, { useState, useMemo } from 'react';
import {
  GitCommit,
  BookOpen,
  Brain,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Calculator,
  Zap,
  HelpCircle,
  Search,
  KeyRound,
  RotateCcw,
  Sliders,
  Flame,
  Layers,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction, MathOp, MathText } from './MathFraction';

interface FractionSeriesVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export type SeriesMode =
  | 'standard' // Dạng 1: Tử = Khoảng cách mẫu k/(a*(a+k))
  | 'scaled' // Dạng 2: Tử khác khoảng cách mẫu m/(a*(a+k)) -> rút m/k
  | 'hidden-factors' // Dạng 3: Mẫu ẩn tích (1/12 + 1/20 + 1/30... hoặc 1/4 + 1/28...)
  | 'find-x' // Dạng 4: Tìm x trong dãy phân số
  | 'advanced-transform' // Dạng 5: Nhân 2 tử mẫu / Tách phân số > 1
  | 'custom-builder'; // Dạng 6: Tùy chỉnh tự do biểu thức

// Preset problem item structure
interface PresetProblem {
  id: string;
  category: string;
  name: string;
  latexPreview: string;
  numerator: number;
  gap: number;
  firstFactor: number;
  lastFactor: number; // The second factor of the last term
  description: string;
  hiddenDenominators?: number[];
  findXTarget?: {
    rightNum: number;
    rightDen: number;
    variableExpr: string;
    expectedX: number;
  };
  advancedType?: 'multiply2' | 'greaterThan1';
  source: string;
}

export const FractionSeriesVisualizer: React.FC<FractionSeriesVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [activeMode, setActiveMode] = useState<SeriesMode>('standard');

  // Interactive step counter for telescoping cancellation animation
  const [animStep, setAnimStep] = useState<number>(0);
  const [showFullExpansion, setShowFullExpansion] = useState<boolean>(true);

  // Core series parameters
  // Term: numerator / (a * (a + gap))
  // a starts at firstFactor, increments by gap, ends when a + gap = lastFactor
  const [numerator, setNumerator] = useState<number>(3);
  const [gap, setGap] = useState<number>(3);
  const [firstFactor, setFirstFactor] = useState<number>(2);
  const [lastFactor, setLastFactor] = useState<number>(92);

  // Hidden factors input
  const [hiddenInputMode, setHiddenInputMode] = useState<'3a' | '3b' | 'custom'>('3a');
  const [hiddenDensInput, setHiddenDensInput] = useState<string>('12, 20, 30, 42, 56, 72, 90');

  // Find X parameters
  const [findXMode, setFindXMode] = useState<'4a' | '4b' | '4c' | '5a'>('4a');

  // Advanced Transform parameters
  const [advMode, setAdvMode] = useState<'6a' | '6b' | '6c' | 'challenge'>('6a');

  // Math GCD Helper
  const gcd = (a: number, b: number): number => {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  };

  // Simplification helper
  const simplifyFraction = (num: number, den: number) => {
    if (den === 0) return { num: 0, den: 1 };
    const g = gcd(num, den);
    const sign = den < 0 ? -1 : 1;
    return {
      num: (num / g) * sign,
      den: Math.abs(den / g),
    };
  };

  // Calculate terms of the series
  const seriesData = useMemo(() => {
    const k = Math.max(1, gap);
    const m = Math.max(1, numerator);
    const start = Math.max(1, firstFactor);
    let end = Math.max(start + k, lastFactor);

    // Make sure (end - start) is divisible by k
    const count = Math.max(2, Math.min(100, Math.floor((end - start) / k)));
    end = start + count * k;

    const terms: {
      index: number;
      a: number;
      b: number;
      product: number;
      termStr: string;
      unitFirst: number;
      unitSecond: number;
    }[] = [];

    for (let i = 0; i < count; i++) {
      const a = start + i * k;
      const b = a + k;
      terms.push({
        index: i + 1,
        a,
        b,
        product: a * b,
        termStr: `${m}/(${a}×${b})`,
        unitFirst: a,
        unitSecond: b,
      });
    }

    // Telescoping calculation:
    // S = (m / k) * (1/start - 1/end)
    // S = (m / k) * ((end - start) / (start * end))
    const rawDiffNum = end - start;
    const rawDiffDen = start * end;

    const insideSimp = simplifyFraction(rawDiffNum, rawDiffDen);

    const totalNumRaw = m * (end - start);
    const totalDenRaw = k * (start * end);
    const finalSimp = simplifyFraction(totalNumRaw, totalDenRaw);

    const isScaled = m !== k;
    const scaleFactor = simplifyFraction(m, k);

    return {
      m,
      k,
      start,
      end,
      count,
      terms,
      isScaled,
      scaleFactor,
      rawDiffNum,
      rawDiffDen,
      insideSimp,
      finalSimp,
    };
  }, [numerator, gap, firstFactor, lastFactor]);

  // Load preset from user homework sheet
  const handleLoadPreset = (problemKey: string) => {
    setAnimStep(0);
    switch (problemKey) {
      // BÀI 1
      case '1a':
        setActiveMode('standard');
        setNumerator(3);
        setGap(3);
        setFirstFactor(2);
        setLastFactor(92);
        break;
      case '1b':
        setActiveMode('standard');
        setNumerator(4);
        setGap(4);
        setFirstFactor(3);
        setLastFactor(99);
        break;
      case '1c':
        setActiveMode('scaled');
        setNumerator(4);
        setGap(2);
        setFirstFactor(1);
        setLastFactor(51);
        break;
      case '1d':
        setActiveMode('scaled');
        setNumerator(2);
        setGap(4);
        setFirstFactor(1);
        setLastFactor(85);
        break;

      // BÀI 2
      case '2a':
        setActiveMode('scaled');
        setNumerator(3);
        setGap(2);
        setFirstFactor(10);
        setLastFactor(98);
        break;
      case '2b':
        setActiveMode('scaled');
        setNumerator(5);
        setGap(3);
        setFirstFactor(1);
        setLastFactor(103);
        break;

      // BÀI 3
      case '3a':
        setActiveMode('hidden-factors');
        setHiddenInputMode('3a');
        setHiddenDensInput('12, 20, 30, 42, 56, 72, 90');
        break;
      case '3b':
        setActiveMode('hidden-factors');
        setHiddenInputMode('3b');
        setHiddenDensInput('4, 28, 70, 130, 10300');
        break;

      // BÀI 4 & 5
      case '4a':
        setActiveMode('find-x');
        setFindXMode('4a');
        break;
      case '4b':
        setActiveMode('find-x');
        setFindXMode('4b');
        break;
      case '4c':
        setActiveMode('find-x');
        setFindXMode('4c');
        break;
      case '5a':
        setActiveMode('find-x');
        setFindXMode('5a');
        break;

      // BÀI 6 & THỬ THÁCH
      case '6a':
        setActiveMode('advanced-transform');
        setAdvMode('6a');
        break;
      case '6b':
        setActiveMode('advanced-transform');
        setAdvMode('6b');
        break;
      case '6c':
        setActiveMode('advanced-transform');
        setAdvMode('6c');
        break;
      case 'challenge':
        setActiveMode('advanced-transform');
        setAdvMode('challenge');
        break;

      default:
        break;
    }
  };

  // Preset exercises list for fast switching
  const presetCategories = [
    {
      title: 'Bài 1: Dãy sai phân cơ bản & Rút hệ số',
      items: [
        { key: '1a', label: '1a. A = 3/(2×5) + 3/(5×8) + ... + 3/(89×92)' },
        { key: '1b', label: '1b. B = 4/(3×7) + 4/(7×11) + ... + 4/(95×99)' },
        { key: '1c', label: '1c. C = 4/(1×3) + 4/(3×5) + ... + 4/(49×51)' },
        { key: '1d', label: '1d. D = 2/(1×5) + 2/(5×9) + ... + 2/(81×85)' },
      ],
    },
    {
      title: 'Bài 2: Tử khác khoảng cách mẫu',
      items: [
        { key: '2a', label: '2a. E = 3/(10×12) + 3/(12×14) + ... + 3/(96×98)' },
        { key: '2b', label: '2b. F = 5/(1×4) + 5/(4×7) + ... + 5/(100×103)' },
      ],
    },
    {
      title: 'Bài 3: Mẫu số ẩn tích (Quy luật tách mẫu)',
      items: [
        { key: '3a', label: '3a. M = 1/12 + 1/20 + 1/30 + ... + 1/90' },
        { key: '3b', label: '3b. N = 1/4 + 1/28 + 1/70 + ... + 1/10300' },
      ],
    },
    {
      title: 'Bài 4 & 5: Tìm x trong dãy phân số',
      items: [
        { key: '4a', label: '4a. 2/3 + 2/15 + 2/35 + ... + 2/x(x+2) = 398/399' },
        { key: '4b', label: '4b. 1/(1×5) + 1/(5×9) + ... + 1/x(x+4) = 11/45' },
        { key: '4c', label: '4c. 1/10 + 1/40 + ... + 1/x(x+3) = 33/202' },
        { key: '5a', label: '5a. x - (2/(3×5) + ... + 2/(97×99)) = 1/99' },
      ],
    },
    {
      title: 'Bài 6 & Thử thách: Biến đổi nhân 2 & Phân số > 1',
      items: [
        { key: '6a', label: '6a. A = 1/5 + 1/20 + 1/44 + ... + 1/230' },
        { key: '6b', label: '6b. B = 1/30 + 1/70 + 1/126 + ... + 1/390' },
        { key: '6c', label: '6c. C = 1/9 + 1/45 + 1/105 + ... + 1/1449' },
        { key: 'challenge', label: '⭐ Thử thách: A = 3/2 + 7/6 + 13/12 + ... + 421/420' },
      ],
    },
  ];

  return (
    <div id="fraction-series-visualizer" className="space-y-6">
      {/* 1. Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-purple-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Toán Nâng Cao & HSG Lớp 4 - 5
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Phương pháp sai phân triệt tiêu (Telescoping Sum)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-purple-600" />
            Dãy Phân Số Có Quy Luật (Sai Phân Triệt Tiêu)
          </h2>
        </div>

        {/* 6 Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs">
          <button
            onClick={() => {
              setActiveMode('standard');
              setNumerator(3);
              setGap(3);
              setFirstFactor(2);
              setLastFactor(92);
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'standard'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>1. Dạng chuẩn</span>
            <span className={`text-xs ${activeMode === 'standard' ? 'text-purple-100' : 'text-slate-500'}`}>
              Tử = Khoảng cách
            </span>
          </button>

          <button
            onClick={() => {
              setActiveMode('scaled');
              setNumerator(4);
              setGap(2);
              setFirstFactor(1);
              setLastFactor(51);
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'scaled'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>2. Rút hệ số</span>
            <span className={`text-xs ${activeMode === 'scaled' ? 'text-purple-100' : 'text-slate-500'}`}>
              Tử ≠ Khoảng cách
            </span>
          </button>

          <button
            onClick={() => {
              setActiveMode('hidden-factors');
              setHiddenInputMode('3a');
              setHiddenDensInput('12, 20, 30, 42, 56, 72, 90');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'hidden-factors'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>3. Mẫu ẩn tích</span>
            <span className={`text-xs ${activeMode === 'hidden-factors' ? 'text-purple-100' : 'text-slate-500'}`}>
              Tách mẫu quy luật
            </span>
          </button>

          <button
            onClick={() => {
              setActiveMode('find-x');
              setFindXMode('4a');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'find-x'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>4. Tìm x trong dãy</span>
            <span className={`text-xs ${activeMode === 'find-x' ? 'text-purple-100' : 'text-slate-500'}`}>
              Phương trình x
            </span>
          </button>

          <button
            onClick={() => {
              setActiveMode('advanced-transform');
              setAdvMode('6a');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'advanced-transform'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>5. Biến đổi HSG</span>
            <span className={`text-xs ${activeMode === 'advanced-transform' ? 'text-purple-100' : 'text-slate-500'}`}>
              Nhân đôi / Tách &gt; 1
            </span>
          </button>

          <button
            onClick={() => setActiveMode('custom-builder')}
            className={`px-2.5 py-1.5 rounded-xl font-bold transition flex flex-col items-center text-center cursor-pointer ${
              activeMode === 'custom-builder'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>6. Tự nhập đề</span>
            <span className={`text-xs ${activeMode === 'custom-builder' ? 'text-purple-100' : 'text-slate-500'}`}>
              Tùy chỉnh số liệu
            </span>
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & BẢN CHẤT CÔNG THỨC SAI PHÂN */}
      <div className="bg-gradient-to-r from-purple-50/90 via-indigo-50/90 to-purple-50/90 rounded-2xl p-4 sm:p-5 border-2 border-purple-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-950 font-black text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-purple-600" />
            <span>BẢN CHẤT & CÔNG THỨC TỔNG QUÁT DÃY PHÂN SỐ CÓ QUY LUẬT (LỚP 4 - 5)</span>
          </div>
          <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">
            Mẹo nhớ: "Đầu trừ Cuối"
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-1.5 shadow-2xs">
            <span className="font-extrabold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black">1</span>
              Công thức gốc (Tử = Khoảng cách):
            </span>
            <div className="p-2 bg-purple-50 rounded-lg text-center font-mono font-bold text-purple-950 border border-purple-200">
              <MathFraction num="k" den="a × (a + k)" /> = <MathFraction num="1" den="a" /> - <MathFraction num="1" den="a + k" />
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              Vì: <MathFraction num="1" den="a" /> - <MathFraction num="1" den="a + k" /> = <MathFraction num="(a + k) - a" den="a × (a + k)" /> = <MathFraction num="k" den="a × (a + k)" />.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-1.5 shadow-2xs">
            <span className="font-extrabold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black">2</span>
              Khi Tử số (m) khác khoảng cách (k):
            </span>
            <div className="p-2 bg-indigo-50 rounded-lg text-center font-mono font-bold text-indigo-950 border border-indigo-200 flex items-center justify-center flex-wrap">
              <span>Tổng S =</span>
              <MathFraction num="m" den="k" />
              <MathOp>×</MathOp>
              <span>(</span>
              <MathFraction num="1" den="a_đầu" />
              <MathOp className="text-rose-600">−</MathOp>
              <MathFraction num="1" den="b_cuối" />
              <span>)</span>
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              Rút hệ số <MathFraction num="m" den="k" /> ra ngoài ngoặc để bên trong trở về dạng sai phân chuẩn có tử bằng <span className="font-bold">k</span>.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-1.5 shadow-2xs">
            <span className="font-extrabold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black">3</span>
              Nguyên lý triệt tiêu nối tiếp:
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Khi khai triển: <br />
              <span className="inline-flex items-center flex-wrap gap-0.5">
                <span>(</span><MathFraction num="1" den="a₁" /><MathOp className="text-rose-600">−</MathOp><MathFraction num="1" den="a₂" /><span>)</span>
                <MathOp>+</MathOp>
                <span>(</span><MathFraction num="1" den="a₂" /><MathOp className="text-rose-600">−</MathOp><MathFraction num="1" den="a₃" /><span>)</span>
                <MathOp>+</MathOp>
                <span>...</span>
                <MathOp>+</MathOp>
                <span>(</span><MathFraction num="1" den="aₙ₋₁" /><MathOp className="text-rose-600">−</MathOp><MathFraction num="1" den="aₙ" /><span>)</span>
              </span>
              <br />
              <span className="text-purple-800 font-bold">Các phân số đối nhau ở giữa tự triệt tiêu hết thành 0</span>, chỉ còn lại: <span className="font-bold text-rose-600 inline-flex items-center"><MathFraction num="1" den="a₁" /><MathOp className="text-rose-600">−</MathOp><MathFraction num="1" den="aₙ" /></span>!
            </p>
          </div>
        </div>
      </div>

      {/* 3. THANH CHỌN BÀI TẬP NHANH TỪ ĐỀ BÀI TRONG ẢNH */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
          <KeyRound className="w-4 h-4 text-purple-600" />
          <span>CHỌN BÀI TẬP VỀ NHÀ TRONG ẢNH ĐỂ XEM MÔ HÌNH TRỰC QUAN & BÀI GIẢI:</span>
        </div>

        <div className="space-y-2">
          {presetCategories.map((cat, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
              <span className="font-bold text-purple-900 sm:w-44 shrink-0 text-xs">
                {cat.title}:
              </span>
              <div className="flex flex-wrap gap-1.5 flex-1">
                {cat.items.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => handleLoadPreset(item.key)}
                    className="px-2.5 py-1.5 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-600 hover:text-white hover:border-purple-600 font-mono text-xs text-slate-800 transition cursor-pointer shadow-2xs text-left"
                  >
                    <MathText text={item.label} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. KHU VỰC ĐIỀU KHIỂN & MÔ PHỎNG THEO TỪNG CHẾ ĐỘ */}
      <div className="space-y-5">
        {/* ========================================================================= */}
        {/* MODE 1 & 2 & 6: DẠNG CHUẨN / RÚT HỆ SỐ / TỰ NHẬP */}
        {/* ========================================================================= */}
        {(activeMode === 'standard' || activeMode === 'scaled' || activeMode === 'custom-builder') && (
          <div className="space-y-5">
            {/* Custom Inputs */}
            {activeMode === 'custom-builder' && (
              <div className="p-4 bg-white rounded-2xl border border-purple-200 shadow-2xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-950 uppercase">
                  <Sliders className="w-4 h-4 text-purple-600" />
                  <span>Tùy chỉnh thông số biểu thức dãy phân số:</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Tử số chung (m):</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={numerator}
                      onChange={(e) => setNumerator(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-1.5 font-mono font-bold text-center bg-purple-50 border border-purple-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Khoảng cách mẫu (k):</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={gap}
                      onChange={(e) => setGap(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-1.5 font-mono font-bold text-center bg-purple-50 border border-purple-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Thừa số đầu (a₁):</label>
                    <input
                      type="number"
                      min="1"
                      max="1000"
                      value={firstFactor}
                      onChange={(e) => setFirstFactor(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-1.5 font-mono font-bold text-center bg-purple-50 border border-purple-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Thừa số cuối (b_cuối):</label>
                    <input
                      type="number"
                      min={firstFactor + gap}
                      max="9999"
                      value={lastFactor}
                      onChange={(e) => setLastFactor(Math.max(firstFactor + gap, Number(e.target.value) || firstFactor + gap))}
                      className="w-full px-3 py-1.5 font-mono font-bold text-center bg-purple-50 border border-purple-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Visual Expression Display & Telescoping Pipeline */}
            <div className="p-5 bg-slate-900 text-white rounded-3xl border-2 border-purple-500/50 shadow-lg space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-800/80 pb-3">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-purple-300 uppercase tracking-wide">
                    Biểu thức đang xét ({seriesData.count} số hạng):
                  </span>
                  <div className="text-base sm:text-lg font-mono font-bold text-yellow-300 flex flex-wrap items-center gap-1.5">
                    <span>S =</span>
                    {seriesData.terms.slice(0, 3).map((t, idx) => (
                      <React.Fragment key={idx}>
                        <MathFraction
                          num={seriesData.m}
                          den={`${t.a} × ${t.b}`}
                          className="text-white"
                          barColor="border-white"
                        />
                        <span>+</span>
                      </React.Fragment>
                    ))}
                    {seriesData.count > 4 && <span>... +</span>}
                    {seriesData.count > 3 && (
                      <MathFraction
                        num={seriesData.m}
                        den={`${seriesData.terms[seriesData.terms.length - 1].a} × ${seriesData.terms[seriesData.terms.length - 1].b}`}
                        className="text-white"
                        barColor="border-white"
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-purple-800/80 text-purple-200 font-bold border border-purple-600/50">
                    Khoảng cách mẫu k = {seriesData.k}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold border inline-flex items-center gap-1 ${
                    seriesData.isScaled
                      ? 'bg-amber-900/60 text-amber-300 border-amber-500/50'
                      : 'bg-emerald-900/60 text-emerald-300 border-emerald-500/50'
                  }`}>
                    {seriesData.isScaled ? (
                      <>
                        <span>Tử m = {seriesData.m} (Rút</span>
                        <MathFraction num={seriesData.m} den={seriesData.k} />
                        <span>)</span>
                      </>
                    ) : (
                      `Tử m = k = ${seriesData.m} (Chuẩn)`
                    )}
                  </span>
                </div>
              </div>

              {/* Step 1: Scale factor extraction if m != k */}
              {seriesData.isScaled && (
                <div className="p-3.5 bg-purple-950/70 rounded-2xl border border-purple-500/40 space-y-2">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-900 flex items-center justify-center text-xs font-black">1</span>
                    Bước 1: Rút hệ số <MathFraction num={seriesData.m} den={seriesData.k} className="text-yellow-300" barColor="border-yellow-300" /> ra ngoài dấu ngoặc:
                  </div>
                  <div className="font-mono text-sm sm:text-base text-purple-100 flex flex-wrap items-center gap-2 pl-6">
                    <span>S = <MathFraction num={seriesData.m} den={seriesData.k} className="text-yellow-300" barColor="border-yellow-300" /> ×</span>
                    <span className="text-xl font-light text-purple-400">[</span>
                    {seriesData.terms.slice(0, 3).map((t, idx) => (
                      <React.Fragment key={idx}>
                        <MathFraction
                          num={seriesData.k}
                          den={`${t.a} × ${t.b}`}
                          className="text-white"
                          barColor="border-white"
                        />
                        <span>+</span>
                      </React.Fragment>
                    ))}
                    {seriesData.count > 4 && <span>... +</span>}
                    <MathFraction
                      num={seriesData.k}
                      den={`${seriesData.terms[seriesData.terms.length - 1].a} × ${seriesData.terms[seriesData.terms.length - 1].b}`}
                      className="text-white"
                      barColor="border-white"
                    />
                    <span className="text-xl font-light text-purple-400">]</span>
                  </div>
                </div>
              )}

              {/* Step 2: Telescoping Expansion (Tách thành hiệu hai phân số) */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-purple-500/30 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-xs font-bold text-purple-200 flex flex-wrap items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-black shrink-0">
                      {seriesData.isScaled ? '2' : '1'}
                    </span>
                    <span>Tách từng phân số thành hiệu:</span>
                    <span className="inline-flex items-center">
                      <MathFraction num={seriesData.k} den="a × (a + k)" className="text-yellow-300" barColor="border-yellow-300" />
                      <MathOp className="text-purple-300">=</MathOp>
                      <MathFraction num="1" den="a" className="text-yellow-300" barColor="border-yellow-300" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="a + k" className="text-yellow-300" barColor="border-yellow-300" />
                    </span>
                  </div>

                  <button
                    onClick={() => setShowFullExpansion(!showFullExpansion)}
                    className="text-xs text-purple-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {showFullExpansion ? 'Thu gọn' : 'Xem toàn bộ'}
                  </button>
                </div>

                {/* Telescoping Bracket view with visual cancellations */}
                <div className="p-3.5 bg-purple-950/50 rounded-xl font-mono text-xs sm:text-sm text-slate-200 space-y-3 overflow-x-auto">
                  <div className="flex flex-wrap items-center gap-1.5 leading-relaxed">
                    <span className="inline-flex items-center self-center font-bold">
                      {seriesData.isScaled ? (
                        <>
                          <span>S =</span>
                          <MathFraction num={seriesData.m} den={seriesData.k} className="text-yellow-300" barColor="border-yellow-300" />
                          <MathOp>×</MathOp>
                          <span>[</span>
                        </>
                      ) : (
                        'S = '
                      )}
                    </span>

                    {/* Term 1 */}
                    <span className="inline-flex items-center align-middle px-2 py-1 rounded-xl bg-purple-900/70 border border-purple-500/40">
                      <MathFraction num="1" den={seriesData.terms[0].a} className="text-emerald-400 font-black" barColor="border-emerald-400" />
                      <MathOp className="text-rose-300 text-base font-black px-0.5">−</MathOp>
                      <MathFraction num="1" den={seriesData.terms[0].b} className="text-rose-400 line-through opacity-75" barColor="border-rose-400" />
                    </span>

                    <MathOp className="text-purple-400 text-sm font-bold">+</MathOp>

                    {/* Term 2 */}
                    <span className="inline-flex items-center align-middle px-2 py-1 rounded-xl bg-purple-900/70 border border-purple-500/40">
                      <MathFraction num="1" den={seriesData.terms[1].a} className="text-rose-400 line-through opacity-75" barColor="border-rose-400" />
                      <MathOp className="text-amber-300 text-base font-black px-0.5">−</MathOp>
                      <MathFraction num="1" den={seriesData.terms[1].b} className="text-amber-400 line-through opacity-75" barColor="border-amber-400" />
                    </span>

                    {seriesData.count > 2 && (
                      <>
                        <MathOp className="text-purple-400 text-sm font-bold">+</MathOp>
                        <span className="inline-flex items-center align-middle px-2 py-1 rounded-xl bg-purple-900/70 border border-purple-500/40">
                          <MathFraction num="1" den={seriesData.terms[2].a} className="text-amber-400 line-through opacity-75" barColor="border-amber-400" />
                          <MathOp className="text-slate-400 text-base font-black px-0.5">−</MathOp>
                          <span className="text-slate-400 font-bold">...</span>
                        </span>
                      </>
                    )}

                    {seriesData.count > 3 && (
                      <>
                        <MathOp className="text-purple-400 text-sm font-bold">+</MathOp>
                        <span className="inline-flex items-center self-center text-slate-400 font-bold px-1">...</span>
                        <MathOp className="text-purple-400 text-sm font-bold">+</MathOp>
                      </>
                    )}

                    {/* Last Term */}
                    <span className="inline-flex items-center align-middle px-2 py-1 rounded-xl bg-purple-900/70 border border-purple-500/40">
                      <span className="text-slate-400 font-bold mr-0.5">...</span>
                      <MathOp className="text-emerald-300 text-base font-black px-0.5">−</MathOp>
                      <MathFraction
                        num="1"
                        den={seriesData.terms[seriesData.terms.length - 1].b}
                        className="text-emerald-400 font-black"
                        barColor="border-emerald-400"
                      />
                    </span>

                    {seriesData.isScaled && <span className="inline-flex items-center self-center font-bold">]</span>}
                  </div>

                  {/* Visual cancellation indicator banner */}
                  <div className="p-2.5 bg-purple-900/40 border border-purple-500/30 rounded-lg text-xs text-purple-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex flex-wrap items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                      <span>Tất cả các phân số trung gian (</span>
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den={seriesData.terms[0].b} />
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den={seriesData.terms[1].a} />
                      <span>, ...) đều triệt tiêu nhau = 0!</span>
                    </span>
                    <span className="font-bold text-yellow-300 inline-flex items-center gap-1">
                      <span>Chỉ còn:</span>
                      <MathFraction num="1" den={seriesData.start} />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den={seriesData.end} />
                    </span>
                  </div>
                </div>
              </div>

              {/* Step 3: Calculation and Final Answer */}
              <div className="p-4.5 bg-gradient-to-r from-purple-950 via-indigo-950 to-purple-950 rounded-2xl border-2 border-yellow-400/80 text-center space-y-3 shadow-md">
                <div className="text-xs font-extrabold uppercase tracking-wider text-yellow-300">
                  {seriesData.isScaled ? '3. Phép tính thu gọn & Đáp số cuối cùng:' : '2. Phép tính thu gọn & Đáp số:'}
                </div>

                <div className="font-mono text-base sm:text-xl text-white flex flex-wrap items-center justify-center gap-1.5">
                  <span className="font-bold">S =</span>
                  {seriesData.isScaled && (
                    <>
                      <MathFraction num={seriesData.m} den={seriesData.k} className="text-yellow-300 font-bold" barColor="border-yellow-300" />
                      <MathOp className="text-purple-300">×</MathOp>
                    </>
                  )}
                  <span className="font-bold text-purple-300">(</span>
                  <MathFraction num="1" den={seriesData.start} className="text-emerald-300 font-bold" barColor="border-emerald-300" />
                  <MathOp className="text-rose-300 font-bold">−</MathOp>
                  <MathFraction num="1" den={seriesData.end} className="text-rose-300 font-bold" barColor="border-rose-300" />
                  <span className="font-bold text-purple-300">)</span>

                  <MathOp className="text-purple-300">=</MathOp>

                  {seriesData.isScaled && (
                    <>
                      <MathFraction num={seriesData.scaleFactor.num} den={seriesData.scaleFactor.den} className="text-yellow-300 font-bold" barColor="border-yellow-300" />
                      <MathOp className="text-purple-300">×</MathOp>
                    </>
                  )}

                  <MathFraction
                    num={seriesData.end - seriesData.start}
                    den={seriesData.start * seriesData.end}
                    className="text-purple-200 font-bold"
                    barColor="border-purple-200"
                  />

                  <MathOp className="text-yellow-300 font-bold">=</MathOp>

                  <span className="text-2xl font-black text-yellow-300 px-2 py-0.5 bg-yellow-400/10 rounded-lg border border-yellow-400/40 inline-flex items-center">
                    <MathFraction
                      num={seriesData.finalSimp.num}
                      den={seriesData.finalSimp.den}
                      className="text-yellow-300 font-black text-xl"
                      barColor="border-yellow-300"
                    />
                  </span>
                </div>

                <div className="text-xs text-purple-200 pt-1 flex items-center justify-center gap-1.5">
                  <span>Giá trị rút gọn tối giản =</span>
                  <MathFraction
                    num={seriesData.finalSimp.num}
                    den={seriesData.finalSimp.den}
                    className="text-yellow-300 font-bold text-sm"
                    barColor="border-yellow-300"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODE 3: MẪU ẨN TÍCH (BÀI 3: 1/12 + 1/20 + 1/30... HOẶC 1/4 + 1/28...) */}
        {/* ========================================================================= */}
        {activeMode === 'hidden-factors' && (
          <div className="space-y-5">
            {/* Choose 3a or 3b */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setHiddenInputMode('3a');
                  setHiddenDensInput('12, 20, 30, 42, 56, 72, 90');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hiddenInputMode === '3a'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <MathText text="Bài 3a: M = 1/12 + 1/20 + 1/30 + 1/42 + ... + 1/90" />
              </button>
              <button
                onClick={() => {
                  setHiddenInputMode('3b');
                  setHiddenDensInput('4, 28, 70, 130, 10300');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hiddenInputMode === '3b'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <MathText text="Bài 3b: N = 1/4 + 1/28 + 1/70 + ... + 1/10300" />
              </button>
            </div>

            {/* Analysis card for Hidden Factors */}
            <div className="p-5 bg-slate-900 text-white rounded-3xl border-2 border-purple-500/50 shadow-lg space-y-4">
              <div className="border-b border-purple-800/80 pb-3">
                <span className="text-xs font-mono text-purple-300 uppercase tracking-wide">
                  Đề bài đang xét:
                </span>
                <div className="text-base sm:text-lg font-mono font-bold text-yellow-300 mt-1">
                  {hiddenInputMode === '3a' ? (
                    <MathText text="M = 1/12 + 1/20 + 1/30 + 1/42 + 1/56 + 1/72 + 1/90" />
                  ) : (
                    <MathText text="N = 1/4 + 1/28 + 1/70 + ... + 1/10300" />
                  )}
                </div>
              </div>

              {/* Factor Decomposition Table */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-yellow-400" />
                  Bước 1: Giải mã quy luật phân tích các mẫu số thành tích 2 thừa số liên tiếp:
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
                  {hiddenInputMode === '3a' ? (
                    <>
                      {[
                        { den: 12, f1: 3, f2: 4 },
                        { den: 20, f1: 4, f2: 5 },
                        { den: 30, f1: 5, f2: 6 },
                        { den: 42, f1: 6, f2: 7 },
                        { den: 56, f1: 7, f2: 8 },
                        { den: 72, f1: 8, f2: 9 },
                        { den: 90, f1: 9, f2: 10 },
                      ].map((item, i) => (
                        <div key={i} className="p-2.5 bg-purple-950/70 border border-purple-500/40 rounded-xl text-center font-mono space-y-1">
                          <span className="text-slate-400 block text-xs">Mẫu = {item.den}</span>
                          <span className="text-yellow-300 font-bold block text-sm">
                            {item.f1} × {item.f2}
                          </span>
                          <span className="text-xs text-emerald-300 block">k = 1</span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      {[
                        { den: 4, f1: 1, f2: 4 },
                        { den: 28, f1: 4, f2: 7 },
                        { den: 70, f1: 7, f2: 10 },
                        { den: '...', f1: '...', f2: '...' },
                        { den: 10300, f1: 100, f2: 103 },
                      ].map((item, i) => (
                        <div key={i} className="p-2.5 bg-purple-950/70 border border-purple-500/40 rounded-xl text-center font-mono space-y-1">
                          <span className="text-slate-400 block text-xs">Mẫu = {item.den}</span>
                          <span className="text-yellow-300 font-bold block text-sm">
                            {item.f1} × {item.f2}
                          </span>
                          <span className="text-xs text-emerald-300 block">k = 3</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* Step 2: Rewrite & Telescoping */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-purple-500/30 space-y-2 text-xs sm:text-sm">
                <div className="text-xs font-bold text-amber-300">
                  Bước 2: Viết lại biểu thức dưới dạng tích sai phân:
                </div>

                {hiddenInputMode === '3a' ? (
                  <div className="space-y-2 font-mono">
                    <p className="text-slate-200 flex items-center flex-wrap">
                      <span>M =</span>
                      <MathFraction num="1" den="3 × 4" />
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="4 × 5" />
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="5 × 6" />
                      <MathOp>+</MathOp>
                      <span>...</span>
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="9 × 10" />
                    </p>
                    <p className="text-purple-300 flex items-center flex-wrap">
                      <span>M = (</span>
                      <MathFraction num="1" den="3" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="4" />
                      <span>) + (</span>
                      <MathFraction num="1" den="4" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="5" />
                      <span>) + ... + (</span>
                      <MathFraction num="1" den="9" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="10" />
                      <span>)</span>
                    </p>
                    <p className="text-yellow-300 font-bold flex items-center flex-wrap">
                      <span>M =</span>
                      <MathFraction num="1" den="3" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="10" />
                      <MathOp>=</MathOp>
                      <MathFraction num="10 − 3" den="30" />
                      <MathOp>=</MathOp>
                      <MathFraction num="7" den="30" className="text-yellow-300 font-black text-base" />
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 font-mono">
                    <p className="text-slate-200 flex items-center flex-wrap">
                      <span>N =</span>
                      <MathFraction num="1" den="1 × 4" />
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="4 × 7" />
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="7 × 10" />
                      <MathOp>+</MathOp>
                      <span>...</span>
                      <MathOp>+</MathOp>
                      <MathFraction num="1" den="100 × 103" />
                    </p>
                    <p className="text-purple-300">
                      <MathText text="Vì khoảng cách giữa 2 thừa số ở mẫu là 3 (4 − 1 = 3), ta nhân cả 2 vế với 3 (hoặc rút 1/3 ra ngoài):" />
                    </p>
                    <p className="text-slate-200 pl-4 flex items-center flex-wrap">
                      <span>3 × N =</span>
                      <MathFraction num="3" den="1 × 4" />
                      <MathOp>+</MathOp>
                      <MathFraction num="3" den="4 × 7" />
                      <MathOp>+</MathOp>
                      <span>...</span>
                      <MathOp>+</MathOp>
                      <MathFraction num="3" den="100 × 103" />
                    </p>
                    <p className="text-purple-300 pl-4 flex items-center flex-wrap">
                      <span>3 × N =</span>
                      <MathFraction num="1" den="1" />
                      <MathOp className="text-rose-300">−</MathOp>
                      <MathFraction num="1" den="103" />
                      <MathOp>=</MathOp>
                      <MathFraction num="102" den="103" />
                    </p>
                    <p className="text-yellow-300 font-bold pl-4 flex items-center flex-wrap">
                      <span>N =</span>
                      <MathFraction num="102" den="103" />
                      <MathOp>:</MathOp>
                      <span>3</span>
                      <MathOp>=</MathOp>
                      <MathFraction num="34" den="103" className="text-yellow-300 font-black text-base" />
                    </p>
                  </div>
                )}
              </div>

              {/* Final Answer Banner */}
              <div className="p-3.5 bg-gradient-to-r from-purple-950 to-indigo-950 rounded-xl border border-yellow-400/60 text-center">
                <span className="text-xs text-purple-200 block">Đáp số chính xác:</span>
                <span className="font-mono text-xl text-yellow-300 font-black inline-flex items-center justify-center">
                  {hiddenInputMode === '3a' ? <MathText text="M = 7/30" /> : <MathText text="N = 34/103" />}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODE 4: TÌM X TRONG DÃY PHÂN SỐ (BÀI 4 & BÀI 5) */}
        {/* ========================================================================= */}
        {activeMode === 'find-x' && (
          <div className="space-y-5">
            {/* Sub-buttons for Find X exercises */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                onClick={() => setFindXMode('4a')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  findXMode === '4a'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <span className="block font-bold mb-1">Bài 4a:</span>
                <span className="font-mono text-xs opacity-90"><MathText text="2/3 + 2/15 + ... + 2/x(x+2) = 398/399" /></span>
              </button>

              <button
                onClick={() => setFindXMode('4b')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  findXMode === '4b'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <span className="block font-bold mb-1">Bài 4b:</span>
                <span className="font-mono text-xs opacity-90"><MathText text="1/(1×5) + ... + 1/x(x+4) = 11/45" /></span>
              </button>

              <button
                onClick={() => setFindXMode('4c')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  findXMode === '4c'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <span className="block font-bold mb-1">Bài 4c:</span>
                <span className="font-mono text-xs opacity-90"><MathText text="1/10 + 1/40 + ... + 1/x(x+3) = 33/202" /></span>
              </button>

              <button
                onClick={() => setFindXMode('5a')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  findXMode === '5a'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <span className="block font-bold mb-1">Bài 5a:</span>
                <span className="font-mono text-xs opacity-90"><MathText text="x - (2/(3×5) + ... + 2/(97×99)) = 1/99" /></span>
              </button>
            </div>

            {/* Step-by-Step Find X Equation Solver */}
            <div className="p-5 bg-slate-900 text-white rounded-3xl border-2 border-purple-500/50 shadow-lg space-y-4">
              <div className="border-b border-purple-800/80 pb-3">
                <span className="text-xs font-mono text-purple-300 uppercase tracking-wide">
                  Phương trình tìm x:
                </span>
                <div className="text-base sm:text-lg font-mono font-bold text-yellow-300 mt-1">
                  {findXMode === '4a' && <MathText text="2/3 + 2/15 + 2/35 + ... + 2/(x × (x + 2)) = 398/399" />}
                  {findXMode === '4b' && <MathText text="1/(1 × 5) + 1/(5 × 9) + 1/(9 × 13) + ... + 1/(x × (x + 4)) = 11/45" />}
                  {findXMode === '4c' && <MathText text="1/10 + 1/40 + 1/88 + ... + 1/(x × (x + 3)) = 33/202" />}
                  {findXMode === '5a' && <MathText text="x - (2/(3 × 5) + 2/(5 × 7) + ... + 2/(97 × 99)) = 1/99" />}
                </div>
              </div>

              {/* Step-by-step breakdown */}
              <div className="space-y-3 font-mono text-xs sm:text-sm">
                {findXMode === '4a' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Tách các mẫu số thành tích có khoảng cách k = 2</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="2" den="1 × 3" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="3 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="5 × 7" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="x × (x + 2)" />
                        <MathOp>=</MathOp>
                        <MathFraction num="398" den="399" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Áp dụng sai phân triệt tiêu vế trái</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>(</span><MathFraction num="1" den="1" /><MathOp className="text-rose-300">−</MathOp><MathFraction num="1" den="3" /><span>) + (</span><MathFraction num="1" den="3" /><MathOp className="text-rose-300">−</MathOp><MathFraction num="1" den="5" /><span>) + ... + (</span><MathFraction num="1" den="x" /><MathOp className="text-rose-300">−</MathOp><MathFraction num="1" den="x + 2" /><span>)</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="398" den="399" />
                      </p>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <span>1</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="x + 2" />
                        <MathOp>=</MathOp>
                        <MathFraction num="398" den="399" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 3: Chuyển vế tìm phân số chứa x</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="1" den="x + 2" />
                        <MathOp>=</MathOp>
                        <span>1</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="398" den="399" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="399" />
                      </p>
                      <p className="text-yellow-300 font-bold">
                        ➔ x + 2 = 399
                        <br />
                        ➔ x = 399 − 2 = 397
                      </p>
                    </div>
                  </>
                )}

                {findXMode === '4b' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Nhân cả 2 vế với khoảng cách k = 4</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="4" den="1 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="4" den="5 × 9" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="4" den="x × (x + 4)" />
                        <MathOp>=</MathOp>
                        <MathFraction num="11" den="45" />
                        <MathOp>×</MathOp>
                        <span>4</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="44" den="45" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Thu gọn vế trái</span>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <MathFraction num="1" den="1" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="x + 4" />
                        <MathOp>=</MathOp>
                        <MathFraction num="44" den="45" />
                      </p>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="1" den="x + 4" />
                        <MathOp>=</MathOp>
                        <span>1</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="44" den="45" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="45" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 3: Giải tìm x</span>
                      <p className="text-yellow-300 font-bold">
                        ➔ x + 4 = 45
                        <br />
                        ➔ x = 45 − 4 = 41
                      </p>
                    </div>
                  </>
                )}

                {findXMode === '4c' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Tách mẫu và nhân cả 2 vế với 2 và 3</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>Biến đổi:</span>
                        <MathFraction num="1" den="2 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="5 × 8" />
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="8 × 11" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="x × (x + 3)" />
                        <MathOp>=</MathOp>
                        <MathFraction num="33" den="202" />
                      </p>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <span>Nhân cả 2 vế với khoảng cách 3:</span>
                        <MathFraction num="3" den="2 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="3" den="5 × 8" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="99" den="202" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Thu gọn</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="1" den="2" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="x + 3" />
                        <MathOp>=</MathOp>
                        <MathFraction num="99" den="202" />
                      </p>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <MathFraction num="1" den="x + 3" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="2" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="99" den="202" />
                        <MathOp>=</MathOp>
                        <MathFraction num="101 − 99" den="202" />
                        <MathOp>=</MathOp>
                        <MathFraction num="2" den="202" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="101" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 3: Giải tìm x</span>
                      <p className="text-yellow-300 font-bold">
                        ➔ x + 3 = 101
                        <br />
                        ➔ x = 101 − 3 = 98 (thừa số đầu x = 98 − 3 = ... tại số hạng cuối là 98 × 101, tức x = 98).
                      </p>
                    </div>
                  </>
                )}

                {findXMode === '5a' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Tính giá trị biểu thức trong ngoặc trước</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>Đặt A =</span>
                        <MathFraction num="2" den="3 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="5 × 7" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="97 × 99" />
                      </p>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <span>A =</span>
                        <MathFraction num="1" den="3" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="99" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Thay A vào phương trình ban đầu</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>x</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <span>(</span>
                        <MathFraction num="1" den="3" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="99" />
                        <span>)</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="99" />
                      </p>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>x</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="3" />
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="99" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="99" />
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block"><MathText text="Bước 3: Triệt tiêu 1/99 hai vế" /></span>
                      <p className="text-yellow-300 font-bold text-base flex items-center flex-wrap">
                        <span>➔ x</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="3" />
                        <MathOp>=</MathOp>
                        <span>0</span>
                        <span className="ml-3">➔ x =</span>
                        <MathFraction num="1" den="3" />
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Conclusion Box */}
              <div className="p-3 bg-gradient-to-r from-purple-950 to-indigo-950 rounded-xl border border-yellow-400/60 text-center">
                <span className="text-xs text-purple-200 block">Kết luận:</span>
                <span className="font-mono text-xl text-yellow-300 font-black inline-flex items-center justify-center">
                  {findXMode === '4a' && 'x = 397'}
                  {findXMode === '4b' && 'x = 41'}
                  {findXMode === '4c' && 'x = 98'}
                  {findXMode === '5a' && <MathText text="x = 1/3" />}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODE 5: BIẾN ĐỔI HSG & THỬ THÁCH (BÀI 6 & THỬ THÁCH) */}
        {/* ========================================================================= */}
        {activeMode === 'advanced-transform' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                onClick={() => setAdvMode('6a')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  advMode === '6a'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <MathText text="Bài 6a: 1/5 + 1/20 + 1/44 + ... + 1/230" />
              </button>

              <button
                onClick={() => setAdvMode('6b')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  advMode === '6b'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <MathText text="Bài 6b: 1/30 + 1/70 + 1/126 + ... + 1/390" />
              </button>

              <button
                onClick={() => setAdvMode('6c')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  advMode === '6c'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <MathText text="Bài 6c: 1/9 + 1/45 + 1/105 + ... + 1/1449" />
              </button>

              <button
                onClick={() => setAdvMode('challenge')}
                className={`p-2.5 rounded-xl text-xs font-bold transition text-left cursor-pointer ${
                  advMode === 'challenge'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-white border border-amber-300 text-amber-900 hover:bg-amber-50'
                }`}
              >
                <MathText text="⭐ Thử thách: 3/2 + 7/6 + 13/12 + ... + 421/420" />
              </button>
            </div>

            {/* Card Content for Advanced */}
            <div className="p-5 bg-slate-900 text-white rounded-3xl border-2 border-purple-500/50 shadow-lg space-y-4">
              <div className="border-b border-purple-800/80 pb-3">
                <span className="text-xs font-mono text-purple-300 uppercase tracking-wide">
                  {advMode === 'challenge' ? 'Bài toán thử thách đặc biệt:' : 'Bài toán biến đổi nhân đôi mẫu:'}
                </span>
                <div className="text-base sm:text-lg font-mono font-bold text-yellow-300 mt-1">
                  {advMode === '6a' && <MathText text="A = 1/5 + 1/20 + 1/44 + 1/77 + ... + 1/230" />}
                  {advMode === '6b' && <MathText text="B = 1/30 + 1/70 + 1/126 + 1/198 + 1/286 + 1/390" />}
                  {advMode === '6c' && <MathText text="C = 1/9 + 1/45 + 1/105 + 1/189 + ... + 1/1449" />}
                  {advMode === 'challenge' && <MathText text="A = 3/2 + 7/6 + 13/12 + 21/20 + ... + 421/420" />}
                </div>
              </div>

              {/* Advanced Transformation Steps */}
              <div className="space-y-3 font-mono text-xs sm:text-sm">
                {advMode === '6a' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Mẹo nhân cả tử và mẫu với 2 (hoặc xét 2 × A)</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>A =</span>
                        <MathFraction num="2" den="10" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="40" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="88" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="154" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="460" />
                      </p>
                      <p className="text-purple-300">
                        Tách mẫu: 10 = 2×5, 40 = 5×8, 88 = 8×11, 154 = 11×14, 460 = 20×23 (Khoảng cách k = 3).
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Rút hệ số 2/3 ra ngoài</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>A =</span>
                        <MathFraction num="2" den="3" />
                        <MathOp>×</MathOp>
                        <span>(</span>
                        <MathFraction num="3" den="2 × 5" />
                        <MathOp>+</MathOp>
                        <MathFraction num="3" den="5 × 8" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="3" den="20 × 23" />
                        <span>)</span>
                      </p>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <span>A =</span>
                        <MathFraction num="2" den="3" />
                        <MathOp>×</MathOp>
                        <span>(</span>
                        <MathFraction num="1" den="2" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="23" />
                        <span>)</span>
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 3: Tính kết quả</span>
                      <p className="text-yellow-300 font-bold text-base flex items-center flex-wrap">
                        <span>A =</span>
                        <MathFraction num="2" den="3" />
                        <MathOp>×</MathOp>
                        <MathFraction num="21" den="46" />
                        <MathOp>=</MathOp>
                        <MathFraction num="7" den="23" className="text-yellow-300 font-black text-lg" />
                      </p>
                    </div>
                  </>
                )}

                {advMode === '6b' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Nhân cả tử và mẫu với 2</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>B =</span>
                        <MathFraction num="2" den="60" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="140" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="252" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="396" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="572" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="780" />
                      </p>
                      <p className="text-purple-300">
                        Tách mẫu: 60 = 6×10, 140 = 10×14, 252 = 14×18, 396 = 18×22, 572 = 22×26, 780 = 26×30 (Khoảng cách k = 4).
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Rút hệ số 2/4 = 1/2</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>B =</span>
                        <MathFraction num="1" den="2" />
                        <MathOp>×</MathOp>
                        <span>(</span>
                        <MathFraction num="1" den="6" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="30" />
                        <span>)</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="2" />
                        <MathOp>×</MathOp>
                        <MathFraction num="4" den="30" />
                        <MathOp>=</MathOp>
                        <MathFraction num="2" den="30" />
                        <MathOp>=</MathOp>
                        <MathFraction num="1" den="15" className="text-yellow-300 font-black text-lg" />
                      </p>
                    </div>
                  </>
                )}

                {advMode === '6c' && (
                  <>
                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Nhân cả tử và mẫu với 2</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>C =</span>
                        <MathFraction num="2" den="18" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="90" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="210" />
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="378" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="2" den="2898" />
                      </p>
                      <p className="text-purple-300">
                        Tách mẫu: 18 = 3×6, 90 = 6×9, 210 = 9×12, ..., 2898 = 51×54 (Khoảng cách k = 3).
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Rút hệ số 2/3</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>C =</span>
                        <MathFraction num="2" den="3" />
                        <MathOp>×</MathOp>
                        <span>(</span>
                        <MathFraction num="1" den="3" />
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="54" />
                        <span>)</span>
                        <MathOp>=</MathOp>
                        <MathFraction num="2" den="3" />
                        <MathOp>×</MathOp>
                        <MathFraction num="17" den="54" />
                        <MathOp>=</MathOp>
                        <MathFraction num="17" den="81" className="text-yellow-300 font-black text-lg" />
                      </p>
                    </div>
                  </>
                )}

                {advMode === 'challenge' && (
                  <>
                    <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 1: Nhận xét các phân số đều lớn hơn 1 và tách thành 1 + phân số:</span>
                      <p className="text-slate-200 space-y-1">
                        <span className="flex items-center flex-wrap">• <MathFraction num="3" den="2" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="2" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="1 × 2" /></span>
                        <span className="flex items-center flex-wrap">• <MathFraction num="7" den="6" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="6" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="2 × 3" /></span>
                        <span className="flex items-center flex-wrap">• <MathFraction num="13" den="12" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="12" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="3 × 4" /></span>
                        <span>...</span>
                        <span className="flex items-center flex-wrap">• <MathFraction num="421" den="420" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="420" /><MathOp>=</MathOp>1 + <MathFraction num="1" den="20 × 21" /></span>
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 2: Đếm số lượng số 1 và nhóm dãy sai phân</span>
                      <p className="text-slate-200">
                        Dãy có 20 số hạng (từ 1 đến 20), do đó có 20 số 1.
                      </p>
                      <p className="text-purple-300 flex items-center flex-wrap">
                        <span>A = (1 + 1 + ... + 1) [20 số] + (</span>
                        <MathFraction num="1" den="1 × 2" />
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="2 × 3" />
                        <MathOp>+</MathOp>
                        <span>...</span>
                        <MathOp>+</MathOp>
                        <MathFraction num="1" den="20 × 21" />
                        <span>)</span>
                      </p>
                    </div>

                    <div className="p-3 bg-purple-950/60 border border-purple-500/30 rounded-xl space-y-1">
                      <span className="text-amber-300 font-bold block">Bước 3: Tính tổng</span>
                      <p className="text-slate-200 flex items-center flex-wrap">
                        <span>A = 20 + (1</span>
                        <MathOp className="text-rose-300">−</MathOp>
                        <MathFraction num="1" den="21" />
                        <span>) = 20 +</span>
                        <MathFraction num="20" den="21" />
                        <MathOp>=</MathOp>
                        <span className="text-yellow-300 font-bold text-base inline-flex items-center">
                          <span>20</span>
                          <MathFraction num="20" den="21" />
                          <MathOp>=</MathOp>
                          <MathFraction num="440" den="21" className="text-yellow-300 font-black text-lg" />
                        </span>
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Conclusion */}
              <div className="p-3 bg-gradient-to-r from-purple-950 to-indigo-950 rounded-xl border border-yellow-400/60 text-center">
                <span className="text-xs text-purple-200 block">Đáp số bài toán:</span>
                <span className="font-mono text-xl text-yellow-300 font-black inline-flex items-center justify-center">
                  {advMode === '6a' && <MathText text="A = 7/23" />}
                  {advMode === '6b' && <MathText text="B = 1/15" />}
                  {advMode === '6c' && <MathText text="C = 17/81" />}
                  {advMode === 'challenge' && <MathText text="A = 440/21 (hoặc hỗn số 20 20/21)" />}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. KHUNG GIẢI MẪU SƯ PHẠM CHI TIẾT & NÚT CHUYỂN SANG SOLVER */}
      <div className="bg-white rounded-3xl p-5 border-2 border-purple-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-black">
              ★
            </span>
            <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
              Bài Giải Sư Phạm Chuẩn SGK & Ôn Thi Học Sinh Giỏi Toán 5
            </h3>
          </div>

          <button
            onClick={() => {
              let prob = '';
              if (activeMode === 'standard' || activeMode === 'scaled' || activeMode === 'custom-builder') {
                prob = `Tính giá trị biểu thức dãy phân số có quy luật: S = ${seriesData.m}/(${seriesData.terms[0].a}x${seriesData.terms[0].b}) + ${seriesData.m}/(${seriesData.terms[1].a}x${seriesData.terms[1].b}) + ... + ${seriesData.m}/(${seriesData.terms[seriesData.terms.length - 1].a}x${seriesData.terms[seriesData.terms.length - 1].b})`;
              } else if (activeMode === 'hidden-factors') {
                prob = hiddenInputMode === '3a'
                  ? 'Tính giá trị biểu thức: M = 1/12 + 1/20 + 1/30 + 1/42 + 1/56 + 1/72 + 1/90'
                  : 'Tính giá trị biểu thức: N = 1/4 + 1/28 + 1/70 + ... + 1/10300';
              } else if (activeMode === 'find-x') {
                prob = findXMode === '4a'
                  ? 'Tìm x biết: 2/3 + 2/15 + 2/35 + ... + 2/(x*(x+2)) = 398/399'
                  : findXMode === '4b'
                  ? 'Tìm x biết: 1/(1*5) + 1/(5*9) + 1/(9*13) + ... + 1/(x*(x+4)) = 11/45'
                  : findXMode === '4c'
                  ? 'Tìm x biết: 1/10 + 1/40 + 1/88 + ... + 1/(x*(x+3)) = 33/202'
                  : 'Tìm x biết: x - (2/(3*5) + 2/(5*7) + ... + 2/(97*99)) = 1/99';
              } else {
                prob = advMode === '6a'
                  ? 'Tính giá trị biểu thức: A = 1/5 + 1/20 + 1/44 + 1/77 + ... + 1/230'
                  : advMode === '6b'
                  ? 'Tính giá trị biểu thức: B = 1/30 + 1/70 + 1/126 + 1/198 + 1/286 + 1/390'
                  : advMode === '6c'
                  ? 'Tính giá trị biểu thức: C = 1/9 + 1/45 + 1/105 + 1/189 + ... + 1/1449'
                  : 'Tính giá trị biểu thức thử thách: A = 3/2 + 7/6 + 13/12 + 21/20 + ... + 421/420';
              }
              onSelectProblemToSolve(prob, 'Lớp 5');
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            Gửi bài toán này sang AI Giải Chi Tiết
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 text-xs text-slate-800 space-y-2 leading-relaxed font-sans">
          <p className="font-bold text-purple-950">
            📌 Tóm tắt phương pháp cốt lõi cần nhớ khi đi thi:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-700">
            <li>
              <strong>Bước 1:</strong> Xác định khoảng cách <em>k</em> giữa hai thừa số ở mẫu số.
            </li>
            <li>
              <strong>Bước 2:</strong> So sánh tử số <em>m</em> với khoảng cách <em>k</em>. Nếu <em>m = k</em>, áp dụng trực tiếp công thức sai phân. Nếu <em>m ≠ k</em>, rút hệ số <MathFraction num="m" den="k" /> ra ngoài dấu ngoặc.
            </li>
            <li>
              <strong>Bước 3:</strong> Khai triển hiệu các phân số và triệt tiêu các cặp đối nhau ở giữa, chỉ giữ lại <span className="font-bold text-purple-900">phân số đầu tiên trừ đi phân số cuối cùng</span>.
            </li>
            <li>
              <strong>Bước 4:</strong> Thực hiện phép trừ phân số và rút gọn kết quả về phân số tối giản.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
