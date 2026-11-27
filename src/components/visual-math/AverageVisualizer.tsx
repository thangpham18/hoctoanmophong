import React, { useState } from 'react';
import {
  BarChart2,
  BookOpen,
  Brain,
  CheckCircle2,
  Plus,
  Trash2,
  Scale,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Shapes,
  Layers,
  ListOrdered,
  Zap,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface AverageVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type AvgMode =
  | 'basic-bars'
  | 'diff-two-num'
  | 'equal-group-avg'
  | 'diff-group-avg'
  | 'change-avg'
  | 'matchstick-challenge';

export const AverageVisualizer: React.FC<AverageVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [mode, setMode] = useState<AvgMode>('diff-group-avg');

  // ==========================================
  // 1. MODE: BASIC BARS (San bằng cột số liệu)
  // ==========================================
  const [basicSubMode, setBasicSubMode] = useState<'findAvg' | 'findMissing'>('findAvg');
  const [numbers, setNumbers] = useState<number[]>([25, 38, 42, 35]);
  const [targetAverage, setTargetAverage] = useState<number>(36);
  const [knownNumbers, setKnownNumbers] = useState<number[]>([32, 40, 30]);

  const sumMode1 = numbers.reduce((acc, curr) => acc + curr, 0);
  const countMode1 = numbers.length;
  const averageMode1 = countMode1 > 0 ? sumMode1 / countMode1 : 0;

  const totalCountMode2 = knownNumbers.length + 1;
  const targetSumMode2 = targetAverage * totalCountMode2;
  const knownSumMode2 = knownNumbers.reduce((acc, curr) => acc + curr, 0);
  const missingNumberMode2 = targetSumMode2 - knownSumMode2;

  // Max value for SVG bar scale
  const activeNums = basicSubMode === 'findAvg' ? numbers : [...knownNumbers, Math.max(0, missingNumberMode2)];
  const maxBarVal = Math.max(10, ...activeNums, basicSubMode === 'findMissing' ? targetAverage : averageMode1) * 1.25;

  // ==========================================
  // 2. MODE: TBC HƠN - KÉM 2 SỐ (Bài 3 SGK / Chuyên đề)
  // ==========================================
  const [twoNumA, setTwoNumA] = useState<number>(50);
  const [twoNumDiff, setTwoNumDiff] = useState<number>(10);
  const [twoNumType, setTwoNumType] = useState<'more' | 'less'>('more'); // ST2 lớn hơn hay kém hơn TBC 2 số

  // Calculations for 2 numbers:
  // If ST2 > TBC by k: TBC = a + k, ST2 = TBC + k = a + 2k
  // If ST2 < TBC by k: TBC = a - k, ST2 = TBC - k = a - 2k
  const tbcTwoNum = twoNumType === 'more' ? twoNumA + twoNumDiff : twoNumA - twoNumDiff;
  const twoNumB = twoNumType === 'more' ? tbcTwoNum + twoNumDiff : tbcTwoNum - twoNumDiff;

  // ==========================================
  // 3. MODE: BẰNG TBC CỦA CẢ NHÓM (Bài 4 - An, Bình, Dũng)
  // ==========================================
  const [groupName1, setGroupName1] = useState<string>('An');
  const [groupVal1, setGroupVal1] = useState<number>(18);
  const [groupName2, setGroupName2] = useState<string>('Bình');
  const [groupVal2, setGroupVal2] = useState<number>(16);
  const [groupName3, setGroupName3] = useState<string>('Dũng');
  const [groupUnit, setGroupUnit] = useState<string>('viên bi');

  const sumKnownTwo = groupVal1 + groupVal2;
  const tbcGroupEqual = sumKnownTwo / 2; // Dũng = TBC 3 bạn -> TBC = (An + Bình) / 2

  // ==========================================
  // 4. MODE: NHIỀU HƠN / ÍT HƠN TBC CỦA CẢ NHÓM (Bài 5 - Lớp 4C)
  // ==========================================
  const [class4A, setClass4A] = useState<number>(30);
  const [class4B, setClass4B] = useState<number>(36);
  const [class4CDiff, setClass4CDiff] = useState<number>(6);
  const [class4CType, setClass4CType] = useState<'more' | 'less'>('more'); // Lớp 4C nhiều hơn hay ít hơn TBC 3 lớp

  // Calculations for Class 4C:
  // 2 * TBC = (4A + 4B) + diff (if more) OR (4A + 4B) - diff (if less)
  const sum4A4B = class4A + class4B;
  const twoTimesTBC = class4CType === 'more' ? sum4A4B + class4CDiff : sum4A4B - class4CDiff;
  const tbc3Classes = twoTimesTBC / 2;
  const class4CTotal = class4CType === 'more' ? tbc3Classes + class4CDiff : tbc3Classes - class4CDiff;

  // ==========================================
  // 5. MODE: THAY ĐỔI TBC (Bài 2 - Thùng hàng / Chai nước)
  // ==========================================
  const [initItemsCount, setInitItemsCount] = useState<number>(4);
  const [initAvgVal, setInitAvgVal] = useState<number>(800);
  const [targetNewAvg, setTargetNewAvg] = useState<number>(850);
  const [itemUnit, setItemUnit] = useState<string>('g');
  const [itemObject, setItemObject] = useState<string>('gói hàng');

  const totalInitWeight = initItemsCount * initAvgVal;
  const newItemsCount = initItemsCount + 1;
  const totalNewWeight = newItemsCount * targetNewAvg;
  const addedItemWeight = totalNewWeight - totalInitWeight;

  // ==========================================
  // 6. MODE: THỬ THÁCH QUE DIÊM QUY LUẬT
  // ==========================================
  const [matchstickStep, setMatchstickStep] = useState<number>(5);
  // Pattern: Hexagon matchsticks:
  // Figure 1: 6 matches
  // Figure 2: 11 matches (6 + 5)
  // Figure 3: 16 matches (6 + 5*2)
  // Figure n: 6 + 5*(n-1) = 5n + 1
  const matchesCount = 6 + 5 * (matchstickStep - 1);

  return (
    <div className="space-y-6">
      {/* 1. HEADER & MODE SWITCHING TABS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider border border-amber-300">
              Chuyên đề Toán Lớp 4 & 5
            </span>
            <span className="text-xs text-slate-500 font-medium">Toán Trung Bình Cộng Toàn Tập</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-amber-600" />
            <span>TRỰC QUAN HÓA TOÁN TRUNG BÌNH CỘNG (TBC HƠN KÉM)</span>
          </h2>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setMode('diff-group-avg')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'diff-group-avg'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Hơn / Kém TBC cả nhóm (Bài 5)</span>
          </button>

          <button
            onClick={() => setMode('equal-group-avg')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'equal-group-avg'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Bằng TBC cả nhóm (Bài 4)</span>
          </button>

          <button
            onClick={() => setMode('diff-two-num')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'diff-two-num'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>TBC Hơn Kém 2 số (Bài 3)</span>
          </button>

          <button
            onClick={() => setMode('change-avg')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'change-avg'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm gói hàng / Thổi TBC (Bài 2)</span>
          </button>

          <button
            onClick={() => setMode('basic-bars')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'basic-bars'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>San bằng số liệu cơ bản</span>
          </button>

          <button
            onClick={() => setMode('matchstick-challenge')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              mode === 'matchstick-challenge'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Shapes className="w-3.5 h-3.5" />
            <span>Thử thách Que Diêm</span>
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC CẦN NHỚ THEO TÀI LIỆU */}
      <div className="bg-gradient-to-r from-amber-50/90 via-yellow-50/80 to-amber-50/90 rounded-2xl p-4.5 border-2 border-amber-300 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-amber-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>KIẾN THỨC TRỌNG TÂM CẦN NHỚ (CHUYÊN ĐỀ TRUNG BÌNH CỘNG - MATHEXPRESS)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/95 p-3 rounded-xl border border-amber-200 space-y-1 shadow-2xs">
            <span className="font-bold text-amber-900 block">① Tìm TBC & Tìm Tổng:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              • <strong>TBC</strong> = Tổng các số : Số các số hạng<br />
              • <strong>Tổng</strong> = Trung bình cộng × Số các số hạng
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-amber-200 space-y-1 shadow-2xs">
            <span className="font-bold text-amber-900 block">② TBC của dãy số cách đều:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              • <strong>TBC dãy cách đều</strong> = (Số đầu + Số cuối) : 2<br />
              • Nếu số số hạng là số <em>lẻ</em> thì TBC chính là số nằm chính giữa dãy.
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-amber-200 space-y-1 shadow-2xs">
            <span className="font-bold text-amber-900 block">③ Phương pháp TBC Hơn - Kém:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              • <strong>Phương pháp VẼ SƠ ĐỒ ĐOẠN THẲNG</strong> là chìa khóa then chốt giúp nhìn rõ các phần bằng nhau và đoạn bù trừ chênh lệch.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. DẠNG 5: NHIỀU HƠN / ÍT HƠN TBC CỦA CẢ NHÓM (Bài 5 - Lớp 4C)            */}
      {/* ========================================================================= */}
      {mode === 'diff-group-avg' && (
        <div className="space-y-6">
          {/* Controls & Presets */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-amber-600" />
                <span>Thiết lập số liệu bài toán Hơn / Kém TBC của cả nhóm:</span>
              </span>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">Mẫu trong tài liệu:</span>
                <button
                  onClick={() => {
                    setClass4A(30);
                    setClass4B(36);
                    setClass4CDiff(6);
                    setClass4CType('more');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  Bài 5: Lớp 4A (30), 4B (36), 4C hơn TBC 6 HS
                </button>
                <button
                  onClick={() => {
                    setClass4A(28);
                    setClass4B(32);
                    setClass4CDiff(4);
                    setClass4CType('less');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-medium text-slate-800"
                >
                  Ví dụ kém TBC: 4A (28), 4B (32), 4C kém TBC 4 HS
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">Số HS Lớp 4A:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={class4A}
                  onChange={(e) => setClass4A(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">Số HS Lớp 4B:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={class4B}
                  onChange={(e) => setClass4B(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-900 block">Độ lệch TBC của Lớp 4C:</label>
                <select
                  value={class4CType}
                  onChange={(e) => setClass4CType(e.target.value as 'more' | 'less')}
                  className="w-full px-2.5 py-1.5 text-center font-bold text-xs text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
                >
                  <option value="more">Nhiều hơn TBC cả 3 lớp</option>
                  <option value="less">Ít hơn (kém) TBC cả 3 lớp</option>
                </select>
              </div>

              <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-1">
                <label className="text-xs font-bold text-rose-900 block">Số HS hơn / kém:</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={class4CDiff}
                  onChange={(e) => setClass4CDiff(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-rose-700 bg-rose-50/50 border border-rose-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ ĐOẠN THẲNG TRỰC QUAN SVG (Line Diagram as in MathExpress page 3 & 4) */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                  SƠ ĐỒ ĐOẠN THẲNG TRỰC QUAN: TỔNG SỐ HỌC SINH 3 LỚP 4A, 4B VÀ 4C
                </span>
              </div>
              <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/20 text-yellow-300 border border-amber-400/40">
                TBC 3 lớp = {tbc3Classes} học sinh | Lớp 4C = {class4CTotal} học sinh
              </div>
            </div>

            {/* Interactive SVG Diagram */}
            <div className="py-2 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 760 220" className="w-full max-w-3xl h-60">
                {/* 3 Equal segments representing 3 x TBC */}
                {/* Segment 1: TBC 1 */}
                <g>
                  <line x1="80" y1="90" x2="280" y2="90" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="80" cy="90" r="5" fill="#f59e0b" />
                  <circle cx="280" cy="90" r="5" fill="#f59e0b" />
                  <text x="180" y="70" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC
                  </text>
                </g>

                {/* Segment 2: TBC 2 */}
                <g>
                  <line x1="280" y1="90" x2="480" y2="90" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="480" cy="90" r="5" fill="#f59e0b" />
                  <text x="380" y="70" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC
                  </text>
                </g>

                {/* Segment 3: TBC 3 (For Class 4C) */}
                <g>
                  <line x1="480" y1="90" x2="680" y2="90" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="680" cy="90" r="5" fill="#f59e0b" />
                  <text x="580" y="70" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC
                  </text>
                </g>

                {/* Split line for 4A + 4B and 4C */}
                {/* 4A + 4B bracket */}
                {(() => {
                  const cutX = class4CType === 'more' ? 440 : 520;
                  return (
                    <g>
                      {/* Red bar for extra/less difference */}
                      {class4CType === 'more' ? (
                        <>
                          {/* Segment for 4A + 4B */}
                          <line x1="80" y1="130" x2={cutX} y2="130" stroke="#38bdf8" strokeWidth="4" />
                          <path d={`M 80 120 L 80 135 M ${cutX} 120 L ${cutX} 135`} stroke="#38bdf8" strokeWidth="2.5" />
                          <text x={(80 + cutX) / 2} y="155" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
                            Lớp 4A + 4B = {sum4A4B} HS
                          </text>

                          {/* Extra red piece */}
                          <line x1={cutX} y1="90" x2="480" y2="90" stroke="#f43f5e" strokeWidth="6" strokeDasharray="4 2" />
                          <text x={(cutX + 480) / 2} y="115" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="bold">
                            {class4CDiff}
                          </text>

                          {/* 4C bracket */}
                          <line x1={cutX} y1="170" x2="680" y2="170" stroke="#4ade80" strokeWidth="4" />
                          <path d={`M ${cutX} 160 L ${cutX} 175 M 680 160 L 680 175`} stroke="#4ade80" strokeWidth="2.5" />
                          <text x={(cutX + 680) / 2} y="195" textAnchor="middle" fill="#4ade80" fontSize="13" fontWeight="bold">
                            Lớp 4C = TBC + {class4CDiff} = {class4CTotal} HS
                          </text>
                        </>
                      ) : (
                        <>
                          {/* Segment for 4A + 4B (longer than 2 TBC) */}
                          <line x1="80" y1="130" x2={cutX} y2="130" stroke="#38bdf8" strokeWidth="4" />
                          <path d={`M 80 120 L 80 135 M ${cutX} 120 L ${cutX} 135`} stroke="#38bdf8" strokeWidth="2.5" />
                          <text x={(80 + cutX) / 2} y="155" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
                            Lớp 4A + 4B = {sum4A4B} HS
                          </text>

                          {/* Red dashed piece showing the shortfall (kém/lấn qua) */}
                          <line x1="480" y1="90" x2={cutX} y2="90" stroke="#f43f5e" strokeWidth="6" strokeDasharray="4 2" />
                          <text x={(480 + cutX) / 2} y="115" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="bold">
                            {class4CDiff}
                          </text>

                          {/* 4C bracket */}
                          <line x1={cutX} y1="170" x2="680" y2="170" stroke="#4ade80" strokeWidth="4" />
                          <path d={`M ${cutX} 160 L ${cutX} 175 M 680 160 L 680 175`} stroke="#4ade80" strokeWidth="2.5" />
                          <text x={(cutX + 680) / 2} y="195" textAnchor="middle" fill="#4ade80" fontSize="13" fontWeight="bold">
                            Lớp 4C = TBC − {class4CDiff} = {class4CTotal} HS
                          </text>
                        </>
                      )}
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Deductive Explanation Box */}
            <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 text-xs space-y-2">
              <span className="font-bold text-amber-300 block text-sm">
                💡 Phân tích sư phạm theo sơ đồ đoạn thẳng:
              </span>
              <p className="text-slate-200 leading-relaxed">
                Coi tổng số học sinh của cả 3 lớp gồm <strong>3 phần bằng nhau</strong> (mỗi phần là TBC của 3 lớp).
              </p>
              <p className="text-slate-200 leading-relaxed">
                {class4CType === 'more' ? (
                  <>
                    Vì Lớp 4C chiếm 1 phần TBC và thêm {class4CDiff} bạn, nên <strong>2 lần TBC</strong> của 3 lớp chính là tổng số học sinh của Lớp 4A, 4B cộng thêm {class4CDiff} bạn.
                    <br />
                    <span className="font-mono font-bold text-yellow-300 block mt-1">
                      2 × TBC = {class4A} + {class4B} + {class4CDiff} = {twoTimesTBC} (học sinh) ⟹ TBC = {twoTimesTBC} : 2 = {tbc3Classes} (học sinh).
                    </span>
                  </>
                ) : (
                  <>
                    Vì Lớp 4C chiếm 1 phần TBC bớt đi {class4CDiff} bạn, nên <strong>2 lần TBC</strong> của 3 lớp chính là tổng số học sinh của Lớp 4A, 4B trừ đi {class4CDiff} bạn.
                    <br />
                    <span className="font-mono font-bold text-yellow-300 block mt-1">
                      2 × TBC = {class4A} + {class4B} − {class4CDiff} = {twoTimesTBC} (học sinh) ⟹ TBC = {twoTimesTBC} : 2 = {tbc3Classes} (học sinh).
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Detailed Solution Box */}
          <div className="bg-white p-5 rounded-2xl border-2 border-amber-200 shadow-sm space-y-3 font-sans leading-relaxed text-sm text-slate-800">
            <h4 className="font-black text-amber-950 text-sm border-b border-slate-100 pb-2 flex items-center justify-between">
              <span>BÀI GIẢI CHI TIẾT (CHUẨN BÀI 5 MATHEXPRESS):</span>
              <span className="text-xs font-bold text-amber-800 px-2 py-0.5 rounded-full bg-amber-100">
                Toán Lớp 4 - Dạng TBC Hơn Kém
              </span>
            </h4>

            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900">
                1. Tổng số học sinh của lớp 4A và 4B là:
              </p>
              <div className="p-2 bg-amber-50 rounded-lg font-mono text-amber-900 font-bold ml-4">
                {class4A} + {class4B} = {sum4A4B} (học sinh)
              </div>

              <p className="font-bold text-slate-900">
                2. Hai lần trung bình cộng số học sinh của 3 lớp 4A, 4B và 4C là:
              </p>
              <div className="p-2 bg-amber-50 rounded-lg font-mono text-amber-900 font-bold ml-4">
                {sum4A4B} {class4CType === 'more' ? '+' : '−'} {class4CDiff} = {twoTimesTBC} (học sinh)
              </div>

              <p className="font-bold text-slate-900">
                3. Trung bình cộng số học sinh của cả 3 lớp là:
              </p>
              <div className="p-2 bg-amber-50 rounded-lg font-mono text-amber-900 font-bold ml-4">
                {twoTimesTBC} : 2 = {tbc3Classes} (học sinh)
              </div>

              <p className="font-bold text-slate-900">
                4. Số học sinh của lớp 4C là:
              </p>
              <div className="p-2 bg-emerald-50 border border-emerald-300 rounded-lg font-mono text-emerald-900 font-black text-sm ml-4">
                {tbc3Classes} {class4CType === 'more' ? '+' : '−'} {class4CDiff} = {class4CTotal} (học sinh)
              </div>

              <p className="text-right font-black text-base text-slate-900 pt-2">
                Đáp số: {class4CTotal} học sinh
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DẠNG 4: MỘT BẠN CÓ SỐ LƯỢNG BẰNG TBC CẢ NHÓM (Bài 4 - An, Bình, Dũng)  */}
      {/* ========================================================================= */}
      {mode === 'equal-group-avg' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-amber-600" />
                <span>Thiết lập số liệu bài toán Bằng TBC của cả nhóm:</span>
              </span>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    setGroupName1('An');
                    setGroupVal1(18);
                    setGroupName2('Bình');
                    setGroupVal2(16);
                    setGroupName3('Dũng');
                    setGroupUnit('viên bi');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  Bài 4: An (18 viên), Bình (16 viên), Dũng = TBC 3 bạn
                </button>
                <button
                  onClick={() => {
                    setGroupName1('Lan');
                    setGroupVal1(24);
                    setGroupName2('Mai');
                    setGroupVal2(20);
                    setGroupName3('Hương');
                    setGroupUnit('bông hoa');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  BTVN 5: Lan (24 bông), Mai (20 bông), Hương = TBC 3 bạn
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">{groupName1} có:</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={groupVal1}
                  onChange={(e) => setGroupVal1(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">{groupName2} có:</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={groupVal2}
                  onChange={(e) => setGroupVal2(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
                <label className="text-xs font-bold text-emerald-900 block">{groupName3} (bằng TBC 3 bạn):</label>
                <div className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg">
                  {tbcGroupEqual} {groupUnit}
                </div>
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ ĐOẠN THẲNG TRỰC QUAN (MathExpress Page 3) */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                SƠ ĐỒ TỔNG SỐ {groupUnit.toUpperCase()} CỦA {groupName1.toUpperCase()}, {groupName2.toUpperCase()} VÀ {groupName3.toUpperCase()}
              </span>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                {groupName3} = {tbcGroupEqual} {groupUnit}
              </span>
            </div>

            <div className="py-2 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 760 180" className="w-full max-w-3xl h-52">
                {/* Segment 1 */}
                <g>
                  <line x1="100" y1="70" x2="300" y2="70" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="100" cy="70" r="5" fill="#f59e0b" />
                  <circle cx="300" cy="70" r="5" fill="#f59e0b" />
                  <text x="200" y="50" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC
                  </text>
                </g>

                {/* Segment 2 */}
                <g>
                  <line x1="300" y1="70" x2="500" y2="70" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="500" cy="70" r="5" fill="#f59e0b" />
                  <text x="400" y="50" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC
                  </text>
                </g>

                {/* Segment 3 */}
                <g>
                  <line x1="500" y1="70" x2="700" y2="70" stroke="#4ade80" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="700" cy="70" r="5" fill="#22c55e" />
                  <text x="600" y="50" textAnchor="middle" fill="#86efac" fontSize="13" fontWeight="bold">
                    TBC ({groupName3})
                  </text>
                </g>

                {/* Bottom Brackets */}
                <g>
                  {/* Bracket for Name1 + Name2 (2 TBC) */}
                  <line x1="100" y1="110" x2="500" y2="110" stroke="#38bdf8" strokeWidth="4" />
                  <path d="M 100 100 L 100 115 M 500 100 L 500 115" stroke="#38bdf8" strokeWidth="2.5" />
                  <text x="300" y="135" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
                    {groupName1} + {groupName2} = {sumKnownTwo} {groupUnit} (gồm 2 phần TBC)
                  </text>

                  {/* Bracket for Name3 */}
                  <line x1="500" y1="110" x2="700" y2="110" stroke="#4ade80" strokeWidth="4" />
                  <path d="M 500 100 L 500 115 M 700 100 L 700 115" stroke="#4ade80" strokeWidth="2.5" />
                  <text x="600" y="135" textAnchor="middle" fill="#4ade80" fontSize="13" fontWeight="bold">
                    {groupName3} = {tbcGroupEqual} {groupUnit}
                  </text>
                </g>
              </svg>
            </div>

            <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 text-xs text-slate-200 leading-relaxed">
              <strong className="text-amber-300 block mb-1">💡 Nhận xét then chốt:</strong>
              Vì số {groupUnit} của bạn {groupName3} đúng bằng trung bình cộng số {groupUnit} của cả 3 bạn, nên tổng số {groupUnit} của 2 bạn {groupName1} và {groupName2} ứng với đúng <strong>2 lần trung bình cộng</strong>.
              <br />
              <span className="font-mono font-bold text-yellow-300 block mt-1">
                ⟹ Số {groupUnit} của {groupName3} = ({groupVal1} + {groupVal2}) : 2 = {tbcGroupEqual} ({groupUnit}).
              </span>
            </div>
          </div>

          {/* Solution steps */}
          <div className="bg-white p-5 rounded-2xl border-2 border-amber-200 shadow-sm space-y-3 font-sans leading-relaxed text-sm text-slate-800">
            <h4 className="font-black text-amber-950 text-sm border-b border-slate-100 pb-2">
              BÀI GIẢI CHI TIẾT (CHUẨN BÀI 4 MATHEXPRESS):
            </h4>
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-900">
                1. Tổng số {groupUnit} của {groupName1} và {groupName2} là:
              </p>
              <div className="p-2 bg-amber-50 rounded-lg font-mono text-amber-900 font-bold ml-4">
                {groupVal1} + {groupVal2} = {sumKnownTwo} ({groupUnit})
              </div>

              <p className="font-bold text-slate-900">
                2. Hai lần trung bình cộng số {groupUnit} của cả 3 bạn là {sumKnownTwo} {groupUnit}.
              </p>

              <p className="font-bold text-slate-900">
                3. Trung bình cộng số {groupUnit} của 3 bạn hay số {groupUnit} của bạn {groupName3} là:
              </p>
              <div className="p-2 bg-emerald-50 border border-emerald-300 rounded-lg font-mono text-emerald-900 font-black text-sm ml-4">
                {sumKnownTwo} : 2 = {tbcGroupEqual} ({groupUnit})
              </div>

              <p className="text-right font-black text-base text-slate-900 pt-2">
                Đáp số: {tbcGroupEqual} {groupUnit}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. DẠNG 3: TBC HƠN - KÉM 2 SỐ (Bài 3 SGK & MathExpress Page 2)             */}
      {/* ========================================================================= */}
      {mode === 'diff-two-num' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600" />
                <span>Thiết lập bài toán Số thứ hai Hơn / Kém TBC của 2 số:</span>
              </span>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    setTwoNumA(50);
                    setTwoNumDiff(10);
                    setTwoNumType('more');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  Bài 3a: ST1 = 50, ST2 lớn hơn TBC 2 số 10 đơn vị
                </button>
                <button
                  onClick={() => {
                    setTwoNumA(125);
                    setTwoNumDiff(25);
                    setTwoNumType('less');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  Bài 3b: ST1 = 125, ST2 kém TBC 2 số 25 đơn vị
                </button>
                <button
                  onClick={() => {
                    setTwoNumA(120);
                    setTwoNumDiff(15);
                    setTwoNumType('more');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-medium text-slate-800"
                >
                  BTVN 3: ST1 = 120, ST2 hơn TBC 15
                </button>
                <button
                  onClick={() => {
                    setTwoNumA(230);
                    setTwoNumDiff(20);
                    setTwoNumType('less');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-medium text-slate-800"
                >
                  BTVN 4: ST1 = 230, ST2 kém TBC 20
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">Số thứ nhất (ST1):</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={twoNumA}
                  onChange={(e) => setTwoNumA(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-900 block">Dạng quan hệ với TBC 2 số:</label>
                <select
                  value={twoNumType}
                  onChange={(e) => setTwoNumType(e.target.value as 'more' | 'less')}
                  className="w-full px-2.5 py-1.5 text-center font-bold text-xs text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
                >
                  <option value="more">ST2 lớn hơn TBC của 2 số</option>
                  <option value="less">ST2 kém hơn TBC của 2 số</option>
                </select>
              </div>

              <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-1">
                <label className="text-xs font-bold text-rose-900 block">Khoảng hơn / kém:</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={twoNumDiff}
                  onChange={(e) => setTwoNumDiff(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-rose-700 bg-rose-50/50 border border-rose-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ ĐOẠN THẲNG 2 SỐ (MathExpress Page 2 & 3) */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                SƠ ĐỒ ĐOẠN THẲNG TỔNG 2 SỐ (CHIA 2 PHẦN TBC BẰNG NHAU)
              </span>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/20 text-yellow-300 border border-amber-400/40">
                TBC = {tbcTwoNum} | Số thứ hai = {twoNumB}
              </span>
            </div>

            <div className="py-2 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 680 180" className="w-full max-w-2xl h-52">
                {/* 2 Segments for TBC */}
                <g>
                  {/* Segment 1: TBC 2 số */}
                  <line x1="80" y1="80" x2="340" y2="80" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="80" cy="80" r="5" fill="#f59e0b" />
                  <circle cx="340" cy="80" r="5" fill="#f59e0b" />
                  <text x="210" y="60" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC 2 số
                  </text>

                  {/* Segment 2: TBC 2 số */}
                  <line x1="340" y1="80" x2="600" y2="80" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="600" cy="80" r="5" fill="#f59e0b" />
                  <text x="470" y="60" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
                    TBC 2 số
                  </text>
                </g>

                {/* Brackets for ST1 and ST2 */}
                {twoNumType === 'more' ? (
                  <g>
                    {/* ST1 bracket (80 to 290) */}
                    <line x1="80" y1="120" x2="290" y2="120" stroke="#38bdf8" strokeWidth="4" />
                    <path d="M 80 110 L 80 125 M 290 110 L 290 125" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="185" y="145" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
                      ST1 = {twoNumA}
                    </text>

                    {/* Gap 10 */}
                    <line x1="290" y1="80" x2="340" y2="80" stroke="#f43f5e" strokeWidth="6" strokeDasharray="3 2" />
                    <text x="315" y="105" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="bold">
                      {twoNumDiff}
                    </text>

                    {/* ST2 bracket (290 to 600) */}
                    <line x1="290" y1="160" x2="600" y2="160" stroke="#4ade80" strokeWidth="4" />
                    <path d="M 290 150 L 290 165 M 600 150 L 600 165" stroke="#4ade80" strokeWidth="2.5" />
                    <text x="445" y="175" textAnchor="middle" fill="#4ade80" fontSize="13" fontWeight="bold">
                      ST2 = TBC + {twoNumDiff} = {twoNumB}
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* ST1 bracket (80 to 390 - longer than 1 TBC) */}
                    <line x1="80" y1="120" x2="390" y2="120" stroke="#38bdf8" strokeWidth="4" />
                    <path d="M 80 110 L 80 125 M 390 110 L 390 125" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="235" y="145" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">
                      ST1 = {twoNumA}
                    </text>

                    {/* Gap 25 */}
                    <line x1="340" y1="80" x2="390" y2="80" stroke="#f43f5e" strokeWidth="6" strokeDasharray="3 2" />
                    <text x="365" y="105" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="bold">
                      {twoNumDiff}
                    </text>

                    {/* ST2 bracket (390 to 600) */}
                    <line x1="390" y1="160" x2="600" y2="160" stroke="#4ade80" strokeWidth="4" />
                    <path d="M 390 150 L 390 165 M 600 150 L 600 165" stroke="#4ade80" strokeWidth="2.5" />
                    <text x="495" y="175" textAnchor="middle" fill="#4ade80" fontSize="13" fontWeight="bold">
                      ST2 = TBC − {twoNumDiff} = {twoNumB}
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 text-xs text-slate-200 leading-relaxed">
              <strong className="text-amber-300 block mb-1">💡 Suy luận từ sơ đồ đoạn thẳng:</strong>
              {twoNumType === 'more' ? (
                <>
                  Từ sơ đồ, ta thấy trung bình cộng của 2 số là: <strong>{twoNumA} + {twoNumDiff} = {tbcTwoNum}</strong>.<br />
                  Số thứ hai là: <strong>{tbcTwoNum} + {twoNumDiff} = {twoNumB}</strong>.
                </>
              ) : (
                <>
                  Từ sơ đồ, ta thấy trung bình cộng của 2 số là: <strong>{twoNumA} − {twoNumDiff} = {tbcTwoNum}</strong>.<br />
                  Số thứ hai là: <strong>{tbcTwoNum} − {twoNumDiff} = {twoNumB}</strong>.
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. DẠNG 2: THÊM GÓI HÀNG / THỔI TBC (Bài 2 MathExpress Page 2)             */}
      {/* ========================================================================= */}
      {mode === 'change-avg' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-amber-600" />
                <span>Thiết lập bài toán Thêm phần tử làm thay đổi TBC:</span>
              </span>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    setInitItemsCount(4);
                    setInitAvgVal(800);
                    setTargetNewAvg(850);
                    setItemUnit('g');
                    setItemObject('gói hàng');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  Bài 2: 4 gói (TBC 800g), thêm 1 gói để TBC là 850g
                </button>
                <button
                  onClick={() => {
                    setInitItemsCount(4);
                    setInitAvgVal(500);
                    setTargetNewAvg(550);
                    setItemUnit('ml');
                    setItemObject('chai nước');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 cursor-pointer font-bold text-slate-800"
                >
                  BTVN 2: 4 chai nước (TBC 500ml), thêm 1 chai để TBC 550ml
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">Số lượng ban đầu:</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={initItemsCount}
                  onChange={(e) => setInitItemsCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900 block">Mức TBC ban đầu ({itemUnit}):</label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={initAvgVal}
                  onChange={(e) => setInitAvgVal(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
                <label className="text-xs font-bold text-emerald-900 block">Mức TBC mong muốn sau khi thêm 1 ({itemUnit}):</label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={targetNewAvg}
                  onChange={(e) => setTargetNewAvg(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-lg text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Solution & Comparative Bars */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                SO SÁNH TỔNG KHỐI LƯỢNG TRƯỚC VÀ SAU KHI THÊM
              </span>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 border border-yellow-400/40">
                Khối lượng gói thêm = {addedItemWeight} {itemUnit}
              </span>
            </div>

            {/* Visual comparison rows */}
            <div className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Ban đầu ({initItemsCount} {itemObject}):</span>
                  <span className="text-cyan-300 font-bold">{initItemsCount} × {initAvgVal} = {totalInitWeight} {itemUnit}</span>
                </div>
                <div className="w-full bg-slate-800 h-8 rounded-xl overflow-hidden p-1 border border-slate-700 flex">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ width: `${(totalInitWeight / totalNewWeight) * 100}%` }}
                  >
                    {totalInitWeight} {itemUnit}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Sau khi thêm 1 {itemObject} ({newItemsCount} {itemObject}):</span>
                  <span className="text-yellow-300 font-bold">{newItemsCount} × {targetNewAvg} = {totalNewWeight} {itemUnit}</span>
                </div>
                <div className="w-full bg-slate-800 h-8 rounded-xl overflow-hidden p-1 border border-slate-700 flex">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-l-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ width: `${(totalInitWeight / totalNewWeight) * 100}%` }}
                  >
                    {totalInitWeight} {itemUnit}
                  </div>
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-r-lg flex items-center justify-center text-slate-950 text-xs font-black animate-pulse"
                    style={{ width: `${(addedItemWeight / totalNewWeight) * 100}%` }}
                  >
                    +{addedItemWeight} {itemUnit}
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Step Solution */}
            <div className="bg-slate-800/90 p-4.5 rounded-2xl border border-slate-700 space-y-2 text-xs text-slate-200">
              <p>
                1. Tổng {itemObject} của {initItemsCount} {itemObject} là: <strong className="text-cyan-300">{initAvgVal} × {initItemsCount} = {totalInitWeight} ({itemUnit})</strong>.
              </p>
              <p>
                2. Để trung bình cả {newItemsCount} {itemObject} là {targetNewAvg}{itemUnit} thì tổng khối lượng là: <strong className="text-yellow-300">{targetNewAvg} × {newItemsCount} = {totalNewWeight} ({itemUnit})</strong>.
              </p>
              <p>
                3. Khối lượng {itemObject} cần thêm vào là: <strong className="text-emerald-300 text-sm">{totalNewWeight} − {totalInitWeight} = {addedItemWeight} ({itemUnit})</strong>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DẠNG 6: THỬ THÁCH QUE DIÊM QUY LUẬT (MathExpress Page 4)                */}
      {/* ========================================================================= */}
      {mode === 'matchstick-challenge' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Shapes className="w-4 h-4 text-amber-600" />
                <span>Thử thách Que diêm quy luật (Hình lục giác nối tiếp - Trang 4):</span>
              </span>

              {/* Step slider */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Chọn Hình thứ n:</span>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={matchstickStep}
                  onChange={(e) => setMatchstickStep(Number(e.target.value))}
                  className="accent-amber-600 cursor-pointer"
                />
                <span className="w-8 h-8 rounded-lg bg-amber-600 text-white font-mono font-black text-sm flex items-center justify-center">
                  {matchstickStep}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Quan sát hình vẽ các hình lục giác ghép cạnh nối tiếp nhau trong đề bài MathExpress:
              Hình 1 gồm 6 que, Hình 2 gồm 11 que, Hình 3 gồm 16 que... Hỏi hình thứ {matchstickStep} cần bao nhiêu que diêm?
            </p>
          </div>

          {/* Hexagon Matchstick Visualizer SVG */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                MÔ HÌNH HÌNH THỨ {matchstickStep}: GHÉP NỐI {matchstickStep} HÌNH LỤC GIÁC
              </span>
              <span className="text-xs font-mono font-black px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 border border-yellow-400/40">
                Tổng số que diêm = {matchesCount} que
              </span>
            </div>

            {/* SVG drawing of n connected hexagons */}
            <div className="py-4 flex justify-center overflow-x-auto">
              <svg viewBox={`0 0 ${Math.max(600, matchstickStep * 90 + 60)} 160`} className="w-full max-w-3xl h-44">
                {Array.from({ length: matchstickStep }).map((_, i) => {
                  const xOffset = 50 + i * 80;
                  const cy = 80;
                  const r = 38;
                  const points = [
                    { x: xOffset, y: cy - r },
                    { x: xOffset + 40, y: cy - r / 2 },
                    { x: xOffset + 40, y: cy + r / 2 },
                    { x: xOffset, y: cy + r },
                    { x: xOffset - 40, y: cy + r / 2 },
                    { x: xOffset - 40, y: cy - r / 2 },
                  ];

                  return (
                    <g key={i}>
                      {/* Polygon fill */}
                      <polygon
                        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                        fill="rgba(245, 158, 11, 0.08)"
                        stroke="#f59e0b"
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                      />

                      {/* Vertex circles (Match heads in red/amber) */}
                      {points.map((p, pIdx) => (
                        <circle key={pIdx} cx={p.x} cy={p.y} r="4" fill="#ef4444" stroke="#fef08a" strokeWidth="1" />
                      ))}

                      {/* Number inside each hexagon */}
                      <text x={xOffset} y={cy + 5} textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="bold">
                        H{i + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Rule Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-center">
                <span className="text-slate-400 block text-xs">Hình 1 (1 lục giác):</span>
                <span className="text-white font-bold text-sm">6 que</span>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-center">
                <span className="text-slate-400 block text-xs">Hình 2 (+1 lục giác):</span>
                <span className="text-white font-bold text-sm">6 + 5 = 11 que</span>
              </div>
              <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-center">
                <span className="text-slate-400 block text-xs">Hình 3 (+1 lục giác):</span>
                <span className="text-white font-bold text-sm">6 + 5×2 = 16 que</span>
              </div>
              <div className="p-3 bg-emerald-950/80 rounded-xl border border-emerald-500/40 text-center">
                <span className="text-emerald-300 block text-xs">Hình {matchstickStep} (Công thức):</span>
                <span className="text-yellow-300 font-bold text-sm">6 + 5×({matchstickStep}−1) = {matchesCount}</span>
              </div>
            </div>

            {/* Pedagogical Formula Explanation */}
            <div className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 text-xs text-slate-200 leading-relaxed space-y-1.5">
              <span className="font-bold text-amber-300 block text-sm">
                📝 Lời giải chi tiết Thử thách Que diêm:
              </span>
              <p>• Hình thứ 1 gồm 1 hình lục giác, cần <strong>6 que diêm</strong>.</p>
              <p>• Mỗi hình lục giác tiếp theo ghép chung 1 cạnh với hình trước đó, do đó chỉ cần thêm <strong>5 que diêm</strong>.</p>
              <p>
                • Quy luật số que diêm ở hình thứ n là: <strong className="text-yellow-300">S(n) = 6 + 5 × (n − 1) = 5n + 1</strong>.
              </p>
              <p className="font-bold text-emerald-300 text-sm pt-1">
                ⟹ Với hình thứ 5 (đề bài yêu cầu): Số que diêm là 6 + 5 × (5 − 1) = 6 + 20 = 26 (que diêm).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. DẠNG 1: CƠ BẢN & SAN BẰNG ĐỘ CAO (BAR CHART)                           */}
      {/* ========================================================================= */}
      {mode === 'basic-bars' && (
        <div className="space-y-6">
          <div className="flex gap-2 border-b border-slate-200 pb-2">
            <button
              onClick={() => setBasicSubMode('findAvg')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                basicSubMode === 'findAvg' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Tìm TBC của nhiều số
            </button>
            <button
              onClick={() => setBasicSubMode('findMissing')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                basicSubMode === 'findMissing' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Tìm 1 số khi biết TBC
            </button>
          </div>

          {basicSubMode === 'findAvg' ? (
            <div className="space-y-3 bg-slate-50 p-4.5 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {numbers.map((num, idx) => (
                  <div key={idx} className="bg-white p-2.5 rounded-xl border border-amber-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                      <span>Số thứ {idx + 1}:</span>
                      {numbers.length > 2 && (
                        <button
                          onClick={() => setNumbers(numbers.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      value={num}
                      onChange={(e) => {
                        const updated = [...numbers];
                        updated[idx] = Math.max(0, Number(e.target.value) || 0);
                        setNumbers(updated);
                      }}
                      className="w-full px-2 py-1 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4.5 rounded-2xl border border-slate-200">
              <div className="bg-white p-3 rounded-xl border border-amber-300 space-y-1">
                <label className="text-xs font-bold text-amber-950 block">Số TBC (đã biết):</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={targetAverage}
                  onChange={(e) => setTargetAverage(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-slate-900 block">Các số đã biết:</label>
                <div className="flex gap-2">
                  {knownNumbers.map((kNum, idx) => (
                    <div key={idx} className="flex-1">
                      <span className="text-xs text-slate-500 block text-center">Số {idx + 1}</span>
                      <input
                        type="number"
                        min="0"
                        max="1000"
                        value={kNum}
                        onChange={(e) => {
                          const updated = [...knownNumbers];
                          updated[idx] = Math.max(0, Number(e.target.value) || 0);
                          setKnownNumbers(updated);
                        }}
                        className="w-full px-2 py-1 text-center font-mono font-black text-sm text-slate-800 bg-slate-50 border border-slate-300 rounded-lg"
                      />
                    </div>
                  ))}
                  <div className="flex-1 bg-amber-50 p-1 rounded-lg border border-amber-300 flex flex-col justify-center items-center">
                    <span className="text-xs text-amber-800 font-bold block">Số cần tìm (?)</span>
                    <span className="font-mono font-black text-base text-amber-700">{missingNumberMode2}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bar Chart Visualization SVG */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-amber-200">
                MÔ PHỎNG SAN BẰNG ĐỘ CAO CÁC CỘT SỐ LIỆU
              </span>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/30">
                Mức TBC = {basicSubMode === 'findAvg' ? averageMode1.toFixed(2).replace(/\.00$/, '') : targetAverage}
              </span>
            </div>

            <div className="relative py-4 flex items-center justify-center">
              <svg viewBox="0 0 540 220" className="w-full max-w-xl h-56">
                <line x1="40" y1="180" x2="520" y2="180" stroke="#475569" strokeWidth="2" />
                {(() => {
                  const currentAvg = basicSubMode === 'findAvg' ? averageMode1 : targetAverage;
                  const avgY = 180 - (currentAvg / maxBarVal) * 150;
                  return (
                    <g>
                      <line x1="35" y1={avgY} x2="525" y2={avgY} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4" />
                      <rect x="420" y={avgY - 18} width="100" height="16" rx="4" fill="#f59e0b" />
                      <text x="470" y={avgY - 6} textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="bold">
                        Vạch TBC = {currentAvg.toFixed(1).replace(/\.0$/, '')}
                      </text>
                    </g>
                  );
                })()}

                {(basicSubMode === 'findAvg' ? numbers : [...knownNumbers, missingNumberMode2]).map((val, idx, arr) => {
                  const barWidth = Math.min(60, 360 / arr.length);
                  const spacing = (460 - barWidth * arr.length) / (arr.length + 1);
                  const xPos = 40 + spacing + idx * (barWidth + spacing);
                  const barHeight = Math.max(4, (Math.max(0, val) / maxBarVal) * 150);
                  const yPos = 180 - barHeight;
                  const isMissingTarget = basicSubMode === 'findMissing' && idx === arr.length - 1;

                  return (
                    <g key={idx}>
                      <rect x={xPos} y="30" width={barWidth} height="150" rx="6" fill="#1e293b" opacity="0.4" />
                      <rect
                        x={xPos}
                        y={yPos}
                        width={barWidth}
                        height={barHeight}
                        rx="6"
                        fill={isMissingTarget ? 'url(#missingBarGrad)' : 'url(#barGrad)'}
                        stroke={isMissingTarget ? '#fbbf24' : '#60a5fa'}
                        strokeWidth="1.5"
                      />
                      <text
                        x={xPos + barWidth / 2}
                        y={Math.max(22, yPos - 6)}
                        textAnchor="middle"
                        fill={isMissingTarget ? '#fbbf24' : '#e2e8f0'}
                        fontSize="11"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {val}
                      </text>
                      <text x={xPos + barWidth / 2} y="198" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold">
                        {isMissingTarget ? 'Số cần tìm' : `Số ${idx + 1}`}
                      </text>
                    </g>
                  );
                })}

                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0369a1" />
                  </linearGradient>
                  <linearGradient id="missingBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* 9. AI TUTOR SENDER BAR */}
      <div className="bg-white p-4.5 rounded-2xl border border-amber-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>
            {mode === 'diff-group-avg' && `Luyện giải bài toán lớp 4A, 4B, 4C với số liệu (4A=${class4A}, 4B=${class4B}, 4C ${class4CType === 'more' ? 'hơn' : 'kém'} TBC ${class4CDiff} HS)`}
            {mode === 'equal-group-avg' && `Luyện giải bài toán An (${groupVal1}), Bình (${groupVal2}), Dũng bằng TBC 3 bạn`}
            {mode === 'diff-two-num' && `Luyện giải bài toán ST1=${twoNumA}, ST2 ${twoNumType === 'more' ? 'hơn' : 'kém'} TBC 2 số ${twoNumDiff} đơn vị`}
            {mode === 'change-avg' && `Luyện giải bài toán thêm gói hàng làm thay đổi TBC từ ${initAvgVal}${itemUnit} lên ${targetNewAvg}${itemUnit}`}
            {mode === 'matchstick-challenge' && `Luyện giải thử thách que diêm hình thứ ${matchstickStep} (kết quả ${matchesCount} que)`}
            {mode === 'basic-bars' && `Luyện giải bài toán trung bình cộng cơ bản`}
          </span>
        </div>

        <button
          onClick={() => {
            let promptText = '';
            if (mode === 'diff-group-avg') {
              promptText = `Lớp 4A có ${class4A} học sinh, lớp 4B có ${class4B} học sinh. Lớp 4C có số học sinh ${class4CType === 'more' ? 'nhiều hơn' : 'ít hơn'} trung bình cộng số học sinh của cả 3 lớp là ${class4CDiff} học sinh. Hỏi lớp 4C có bao nhiêu học sinh? Hãy vẽ sơ đồ đoạn thẳng và giải chi tiết.`;
            } else if (mode === 'equal-group-avg') {
              promptText = `${groupName1} có ${groupVal1} ${groupUnit}, ${groupName2} có ${groupVal2} ${groupUnit}, ${groupName3} có số ${groupUnit} bằng trung bình cộng số ${groupUnit} của cả 3 bạn. Hỏi ${groupName3} có bao nhiêu ${groupUnit}? Trình bày lời giải kèm sơ đồ đoạn thẳng.`;
            } else if (mode === 'diff-two-num') {
              promptText = `Số thứ nhất bằng ${twoNumA}. Số thứ hai ${twoNumType === 'more' ? 'lớn hơn' : 'kém'} trung bình cộng của 2 số là ${twoNumDiff} đơn vị. Tìm số thứ hai. Vẽ sơ đồ đoạn thẳng và giải thích.`;
            } else if (mode === 'change-avg') {
              promptText = `Trung bình khối lượng của ${initItemsCount} ${itemObject} là ${initAvgVal}${itemUnit}. Hỏi phải thêm một ${itemObject} nặng bao nhiêu ${itemUnit} để khối lượng trung bình của cả ${newItemsCount} ${itemObject} là ${targetNewAvg}${itemUnit}?`;
            } else if (mode === 'matchstick-challenge') {
              promptText = `Một chuỗi các hình lục giác ghép cạnh nối tiếp nhau bằng các que diêm: Hình 1 cần 6 que, Hình 2 cần 11 que, Hình 3 cần 16 que... Hỏi hình thứ ${matchstickStep} cần bao nhiêu que diêm? Nêu rõ quy luật.`;
            } else {
              promptText = `Tìm trung bình cộng của các số: ${numbers.join(', ')}. Trình bày các bước giải.`;
            }
            onSelectProblemToSolve(promptText, 'Lớp 4');
          }}
          className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>Gửi bài toán này sang AI Gia Sư giải chi tiết</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
