import React, { useState } from 'react';
import {
  Users,
  BookOpen,
  Brain,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  Layers,
  Scale,
  Compass,
  Award,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction, MathOp } from './MathFraction';

interface AgeProblemVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

// Utility: Tìm ước chung lớn nhất (GCD)
const gcd = (a: number, b: number): number => {
  return b === 0 ? a : gcd(b, a % b);
};

// Rút gọn phân số
const simplifyFraction = (num: number, den: number): [number, number] => {
  if (den === 0) return [0, 1];
  const g = gcd(Math.abs(num), Math.abs(den));
  return [num / g, den / g];
};

export const AgeProblemVisualizer: React.FC<AgeProblemVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  // Main Tab: 'ratio-only' (Dạng nâng cao: Chưa biết tuổi ai, chỉ biết tỉ số) OR 'known-ages' (Dạng cơ bản: Đã biết tuổi)
  const [activeTab, setActiveTab] = useState<'ratio-only' | 'known-ages'>('ratio-only');

  // =========================================================================
  // DẠNG 1: CHƯA BIẾT TUỔI CỦA AI - CHỈ BIẾT 2 TỈ SỐ (ÔN THI VÀO 6 - MATHEXPRESS/HSG)
  // =========================================================================
  const [p1Name, setP1Name] = useState<string>('Mẹ');
  const [p2Name, setP2Name] = useState<string>('Con');

  // Thời điểm 1 (Thường là Hiện nay): Tuổi P1 gấp ratio1 lần P2
  const [ratio1, setRatio1] = useState<number>(3); // Hiện nay mẹ gấp 3 lần con

  // Thời điểm 2:
  // type: 'past' (năm trước) | 'future' (năm sau)
  const [time2Type, setTime2Type] = useState<'past' | 'future'>('past');
  const [yearsDiff, setYearsDiff] = useState<number>(12); // 12 năm trước
  const [ratio2, setRatio2] = useState<number>(7); // 12 năm trước mẹ gấp 7 lần con

  // TÍNH TOÁN TOÁN HỌC CHO DẠNG CHƯA BIẾT TUỔI:
  // Chọn Hiệu số tuổi H làm đơn vị chuẩn (H = P1 - P2 không đổi):
  // Thời điểm 1 (Hiện nay): P1 = ratio1 * P2 => H = (ratio1 - 1) * P2
  // => P2_now = 1 / (ratio1 - 1) * H  (Phân số f1 = 1 / (ratio1 - 1))
  const den1 = ratio1 - 1; // Ví dụ 3 - 1 = 2 => con = 1/2 hiệu
  const f1_num = 1;
  const f1_den = den1 > 0 ? den1 : 1;

  // Thời điểm 2:
  // Nếu time2Type === 'past': P2_past = 1 / (ratio2 - 1) * H (Phân số f2 = 1 / (ratio2 - 1))
  // Nếu time2Type === 'future': P2_future = 1 / (ratio2 - 1) * H
  const den2 = ratio2 - 1; // Ví dụ 7 - 1 = 6 => con 12 năm trước = 1/6 hiệu
  const f2_num = 1;
  const f2_den = den2 > 0 ? den2 : 1;

  // Phân số chênh lệch: |f1 - f2| = |1/den1 - 1/den2| = |den2 - den1| / (den1 * den2)
  const diff_num_raw = Math.abs(f1_num * f2_den - f2_num * f1_den);
  const diff_den_raw = f1_den * f2_den;
  const [diff_num, diff_den] = simplifyFraction(diff_num_raw, diff_den_raw);

  // Hiệu số tuổi H = yearsDiff / (diff_num / diff_den) = yearsDiff * diff_den / diff_num
  const calculatedAgeDiff = diff_num > 0 ? (yearsDiff * diff_den) / diff_num : 0;

  // Tuổi hiện nay của người 2 (Con) = calculatedAgeDiff * f1_num / f1_den
  const p2CurrentAge = (calculatedAgeDiff * f1_num) / f1_den;
  // Tuổi hiện nay của người 1 (Mẹ) = p2CurrentAge * ratio1 (hoặc p2CurrentAge + calculatedAgeDiff)
  const p1CurrentAge = p2CurrentAge * ratio1;

  // Tuổi ở thời điểm 2 để kiểm tra:
  const p2Time2Age = time2Type === 'past' ? p2CurrentAge - yearsDiff : p2CurrentAge + yearsDiff;
  const p1Time2Age = time2Type === 'past' ? p1CurrentAge - yearsDiff : p1CurrentAge + yearsDiff;
  const verifiedRatio2 = p2Time2Age > 0 ? p1Time2Age / p2Time2Age : 0;

  // =========================================================================
  // DẠNG 2: ĐÃ BIẾT SỐ TUỔI HIỆN NAY & TRỤC THỜI GIAN
  // =========================================================================
  const [kAge1, setKAge1] = useState<number>(36);
  const [kAge2, setKAge2] = useState<number>(12);
  const [yearOffset, setYearOffset] = useState<number>(0);
  const [targetRatio, setTargetRatio] = useState<number>(2);

  const kAgeDiff = Math.max(1, kAge1 - kAge2);
  const offsetAge1 = kAge1 + yearOffset;
  const offsetAge2 = kAge2 + yearOffset;

  const age2AtTargetRatio = targetRatio > 1 ? kAgeDiff / (targetRatio - 1) : 0;
  const yearsUntilTargetRatio = age2AtTargetRatio - kAge2;

  return (
    <div className="space-y-6">
      {/* 1. Header & Navigation Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-rose-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-black uppercase tracking-wider border border-rose-300">
              Toán Lớp 4 - 5 • Ôn Thi Vào Lớp 6 & HSG
            </span>
            <span className="text-xs text-slate-500 font-medium">Bí quyết "Hiệu số tuổi không đổi"</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-rose-600" />
            <span>MÔ HÌNH TRỰC QUAN BÀI TOÁN TÍNH TUỔI</span>
          </h2>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setActiveTab('ratio-only')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'ratio-only'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Dạng Nâng Cao: Chưa biết tuổi (Chỉ biết tỉ số)</span>
          </button>
          <button
            onClick={() => setActiveTab('known-ages')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'known-ages'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Dạng Cơ Bản: Đã biết tuổi hiện nay</span>
          </button>
        </div>
      </div>

      {/* 2. KHUNG NGUYÊN LÝ BẤT BIẾN CỐT LÕI */}
      <div className="bg-gradient-to-r from-rose-50/90 via-amber-50/80 to-rose-50/90 rounded-2xl p-4.5 border-2 border-rose-300 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-rose-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-rose-600" />
          <span>NGUYÊN LÝ VÀNG: HIỆU SỐ TUỔI KHÔNG BAO GIỜ THAY ĐỔI THEO THỜI GIAN</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/95 p-3 rounded-xl border border-rose-200 space-y-1 shadow-2xs">
            <span className="font-bold text-rose-900 block">① Nguyên lý bất biến then chốt:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Mỗi năm mỗi người đều tăng thêm đúng 1 tuổi. Do đó, <strong>Hiệu số tuổi của hai người luôn luôn KHÔNG ĐỔI</strong> qua mọi năm (quá khứ, hiện tại hay tương lai).
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-rose-200 space-y-1 shadow-2xs">
            <span className="font-bold text-rose-900 block">② Chọn "Hiệu số tuổi" làm đơn vị:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Khi <em>chưa biết số tuổi của ai</em> mà chỉ biết tỉ số ở 2 thời điểm, ta luôn <strong>quy đổi tuổi của người nhỏ thành phân số so với Hiệu số tuổi</strong>.
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-rose-200 space-y-1 shadow-2xs">
            <span className="font-bold text-rose-900 block">③ Tìm Hiệu số tuổi:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Khoảng thời gian cách nhau giữa 2 thời điểm chính là giá trị của <strong>hiệu hai phân số</strong> đó. Lấy số năm chia cho hiệu hai phân số ta tìm được Hiệu số tuổi!
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. DẠNG NÂNG CAO: CHƯA BIẾT TUỔI CỦA AI - CHỈ BIẾT 2 TỈ SỐ                 */}
      {/* ========================================================================= */}
      {activeTab === 'ratio-only' && (
        <div className="space-y-6">
          {/* Preset Buttons & Controller */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-rose-600" />
                <span>Chọn bài toán mẫu kinh điển (Đề thi Chuyên & HSG):</span>
              </span>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    setP1Name('Mẹ');
                    setP2Name('Con');
                    setRatio1(3);
                    setTime2Type('past');
                    setYearsDiff(12);
                    setRatio2(7);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 hover:bg-rose-50 cursor-pointer font-bold text-rose-900 shadow-2xs"
                >
                  ⭐ Bài trong ảnh: Mẹ gấp 3 con, 12 năm trước gấp 7
                </button>
                <button
                  onClick={() => {
                    setP1Name('Anh');
                    setP2Name('Em');
                    setRatio1(2);
                    setTime2Type('past');
                    setYearsDiff(6);
                    setRatio2(5);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 cursor-pointer font-medium text-slate-800"
                >
                  Anh gấp 2 em, 6 năm trước gấp 5
                </button>
                <button
                  onClick={() => {
                    setP1Name('Bố');
                    setP2Name('Con');
                    setRatio1(4);
                    setTime2Type('future');
                    setYearsDiff(20);
                    setRatio2(2);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 cursor-pointer font-medium text-slate-800"
                >
                  Bố gấp 4 con, 20 năm sau gấp 2
                </button>
                <button
                  onClick={() => {
                    setP1Name('Mẹ');
                    setP2Name('Con');
                    setRatio1(4);
                    setTime2Type('past');
                    setYearsDiff(5);
                    setRatio2(7);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 cursor-pointer font-medium text-slate-800"
                >
                  Mẹ gấp 4 con, 5 năm trước gấp 7
                </button>
              </div>
            </div>

            {/* Input Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Tên 2 người */}
              <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-1">
                <label className="text-xs font-bold text-rose-950 block">Hai đối tượng:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    placeholder="Người lớn"
                    className="px-2 py-1 text-center font-bold text-xs bg-rose-50/60 border border-rose-300 rounded-lg text-rose-900"
                  />
                  <input
                    type="text"
                    value={p2Name}
                    onChange={(e) => setP2Name(e.target.value)}
                    placeholder="Người nhỏ"
                    className="px-2 py-1 text-center font-bold text-xs bg-rose-50/60 border border-rose-300 rounded-lg text-rose-900"
                  />
                </div>
              </div>

              {/* Tỉ số hiện nay */}
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-950 block">Hiện nay: {p1Name} gấp mấy lần {p2Name}?</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="2"
                    max="15"
                    value={ratio1}
                    onChange={(e) => setRatio1(Math.max(2, Number(e.target.value) || 2))}
                    className="w-full px-2 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
                  />
                  <span className="text-xs font-bold text-amber-900 shrink-0">lần</span>
                </div>
              </div>

              {/* Thời điểm 2: Quá khứ / Tương lai */}
              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-950 block">Thời điểm so sánh thứ 2:</label>
                <div className="grid grid-cols-2 gap-1">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={yearsDiff}
                    onChange={(e) => setYearsDiff(Math.max(1, Number(e.target.value) || 1))}
                    className="px-2 py-1.5 text-center font-mono font-black text-sm text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
                  />
                  <select
                    value={time2Type}
                    onChange={(e) => setTime2Type(e.target.value as 'past' | 'future')}
                    className="px-1 py-1.5 text-center font-bold text-xs text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
                  >
                    <option value="past">năm trước</option>
                    <option value="future">năm sau</option>
                  </select>
                </div>
              </div>

              {/* Tỉ số thời điểm 2 */}
              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
                <label className="text-xs font-bold text-emerald-950 block">Khi đó: {p1Name} gấp mấy lần {p2Name}?</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="2"
                    max="20"
                    value={ratio2}
                    onChange={(e) => setRatio2(Math.max(2, Number(e.target.value) || 2))}
                    className="w-full px-2 py-1.5 text-center font-mono font-black text-base text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-lg"
                  />
                  <span className="text-xs font-bold text-emerald-900 shrink-0">lần</span>
                </div>
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ ĐOẠN THẲNG TRỰC QUAN QUY ĐỔI THEO HIỆU SỐ TUỔI (SVG MASTERPIECE) */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-rose-400/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-rose-400" />
                <span className="text-xs font-black uppercase tracking-wider text-rose-300">
                  SƠ ĐỒ TRỰC QUAN: QUY ĐỔI TUỔI {p2Name.toUpperCase()} THEO HIỆU SỐ TUỔI BẤT BIẾN (H)
                </span>
              </div>
              <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40">
                Hiệu số tuổi (H) = {calculatedAgeDiff} tuổi | {p2Name} = {p2CurrentAge} tuổi | {p1Name} = {p1CurrentAge} tuổi
              </div>
            </div>

            {/* SVG Scale Visualizer */}
            <div className="py-2 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 760 250" className="w-full max-w-3xl h-64">
                {/* Reference Bar: Hiệu số tuổi H (100% Benchmark = 600px width from x=80 to x=680) */}
                <g>
                  {/* Background Track for H */}
                  <rect x="80" y="45" width="600" height="26" rx="6" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
                  <text x="380" y="62" textAnchor="middle" fill="#fecdd3" fontSize="12" fontWeight="black" letterSpacing="1">
                    HIỆU SỐ TUỔI CỦA HAI {p1Name.toUpperCase()} {p2Name.toUpperCase()} = 1 (ĐƠN VỊ CHUẨN BẤT BIẾN)
                  </text>
                  <text x="690" y="62" textAnchor="start" fill="#fb7185" fontSize="11" fontWeight="bold">
                    = {calculatedAgeDiff} tuổi
                  </text>
                </g>

                {/* Level 1: Tuổi hiện nay của P2 so với H */}
                {(() => {
                  const frac1 = f1_num / f1_den; // e.g. 1/2 = 0.5
                  const w1 = 600 * frac1;

                  const frac2 = f2_num / f2_den; // e.g. 1/6 = 0.1667
                  const w2 = 600 * frac2;

                  const diffW = Math.abs(w1 - w2);
                  const minW = Math.min(w1, w2);

                  return (
                    <g>
                      {/* Bar 1: Hiện nay */}
                      <g>
                        <text x="70" y="115" textAnchor="end" fill="#fde047" fontSize="11" fontWeight="bold">
                          Hiện nay:
                        </text>
                        <rect x="80" y="100" width={w1} height="24" rx="4" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
                        <text x={80 + w1 / 2} y="116" textAnchor="middle" fill="#000000" fontSize="11" fontWeight="black">
                          Tuổi {p2Name} = {f1_num}/{f1_den} Hiệu ({p2CurrentAge} tuổi)
                        </text>
                      </g>

                      {/* Bar 2: Thời điểm 2 */}
                      <g>
                        <text x="70" y="165" textAnchor="end" fill="#38bdf8" fontSize="11" fontWeight="bold">
                          {yearsDiff} năm {time2Type === 'past' ? 'trước' : 'sau'}:
                        </text>
                        <rect x="80" y="150" width={w2} height="24" rx="4" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.5" />
                        <text x={80 + w2 / 2} y="166" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="black">
                          Tuổi {p2Name} = {f2_num}/{f2_den} Hiệu ({p2Time2Age} tuổi)
                        </text>
                      </g>

                      {/* Bracket indicating difference (yearsDiff) */}
                      <g>
                        {/* Red gap highlighting difference between the two fractions */}
                        <line x1={80 + minW} y1="124" x2={80 + minW + diffW} y2="124" stroke="#f43f5e" strokeWidth="4" />
                        <line x1={80 + minW} y1="115" x2={80 + minW} y2="155" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
                        <line x1={80 + minW + diffW} y1="115" x2={80 + minW + diffW} y2="155" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />

                        <rect x={80 + minW + diffW / 2 - 80} y="200" width="160" height="28" rx="6" fill="#881337" stroke="#f43f5e" strokeWidth="1.5" />
                        <text x={80 + minW + diffW / 2} y="218" textAnchor="middle" fill="#fecdd3" fontSize="11" fontWeight="bold">
                          Chênh lệch = {yearsDiff} năm = {diff_num}/{diff_den} Hiệu
                        </text>
                      </g>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Core Mathematical Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-amber-500/40 space-y-1">
                <span className="font-bold text-amber-300 block">① Hiện nay:</span>
                <p className="text-slate-200">
                  {p1Name} gấp {ratio1} lần {p2Name}.<br />
                  Hiệu số phần: {ratio1} − 1 = <strong>{den1} phần</strong>.<br />
                  <span className="inline-flex items-center flex-wrap gap-1 mt-1">
                    <span>⟹ Tuổi {p2Name} =</span>
                    <MathFraction num={f1_num} den={f1_den} className="text-yellow-300 font-bold" />
                    <span>(Hiệu số tuổi)</span>
                  </span>
                </p>
              </div>

              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-sky-500/40 space-y-1">
                <span className="font-bold text-sky-300 block">② {yearsDiff} năm {time2Type === 'past' ? 'trước' : 'sau'}:</span>
                <p className="text-slate-200">
                  {p1Name} gấp {ratio2} lần {p2Name}.<br />
                  Hiệu số phần: {ratio2} − 1 = <strong>{den2} phần</strong>.<br />
                  <span className="inline-flex items-center flex-wrap gap-1 mt-1">
                    <span>⟹ Tuổi {p2Name} =</span>
                    <MathFraction num={f2_num} den={f2_den} className="text-sky-300 font-bold" />
                    <span>(Hiệu số tuổi)</span>
                  </span>
                </p>
              </div>

              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-rose-500/40 space-y-1">
                <span className="font-bold text-rose-300 block">③ Tìm Hiệu số tuổi (H):</span>
                <div className="text-slate-200 space-y-1">
                  <div className="flex items-center flex-wrap gap-1">
                    <span>Chênh lệch:</span>
                    <MathFraction num={f1_num} den={f1_den} />
                    <MathOp>−</MathOp>
                    <MathFraction num={f2_num} den={f2_den} />
                    <MathOp>=</MathOp>
                    <MathFraction num={diff_num} den={diff_den} className="text-rose-300 font-bold" />
                    <span>Hiệu.</span>
                  </div>
                  <div className="flex items-center flex-wrap gap-1">
                    <span>{yearsDiff} năm ứng với</span>
                    <MathFraction num={diff_num} den={diff_den} />
                    <span>Hiệu.</span>
                  </div>
                  <div className="flex items-center flex-wrap gap-1">
                    <span>⟹ Hiệu số tuổi =</span>
                    <span>{yearsDiff}</span>
                    <MathOp>:</MathOp>
                    <MathFraction num={diff_num} den={diff_den} />
                    <MathOp>=</MathOp>
                    <strong className="text-emerald-300 font-bold">{calculatedAgeDiff} tuổi</strong>.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LỜI GIẢI CHI TIẾT THEO CHUẨN SƯ PHẠM TIỂU HỌC */}
          <div className="bg-white p-5.5 rounded-2xl border-2 border-rose-200 shadow-sm space-y-4 font-sans leading-relaxed text-sm text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-rose-100">
              <h4 className="font-black text-rose-950 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>BÀI GIẢI CHI TIẾT (CHUẨN BẢN QUYỀN ĐỀ THI VÀO LỚP 6):</span>
              </h4>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
                Phương pháp Hiệu số tuổi không đổi
              </span>
            </div>

            {/* Statement */}
            <div className="bg-rose-50/50 p-3.5 rounded-xl border border-rose-200 text-base text-slate-800">
              <strong className="text-rose-900 block font-bold mb-1">📝 Đề bài:</strong>
              <p>
                "Năm nay tuổi {p1Name.toLowerCase()} gấp {ratio1} lần tuổi {p2Name.toLowerCase()}.{' '}
                {yearsDiff} năm {time2Type === 'past' ? 'trước' : 'nữa'}, tuổi {p1Name.toLowerCase()} gấp {ratio2} lần tuổi {p2Name.toLowerCase()}.{' '}
                Tính tuổi hiện nay của mỗi người."
              </p>
            </div>

            {/* Step-by-step Solution */}
            <div className="space-y-3.5 text-sm text-slate-800">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  • Bước 1: Phân tích tỉ số tuổi hiện nay so với Hiệu số tuổi:
                </p>
                <p className="ml-4 text-slate-700">
                  Vì mỗi năm mỗi người đều tăng thêm 1 tuổi nên <strong>hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()} không bao giờ thay đổi theo thời gian</strong>.
                </p>
                <p className="ml-4 text-slate-700">
                  Hiện nay, coi tuổi {p2Name.toLowerCase()} là 1 phần thì tuổi {p1Name.toLowerCase()} là {ratio1} phần như thế.
                </p>
                <p className="ml-4 font-mono font-bold text-rose-900">
                  Hiệu số phần bằng nhau hiện nay là: {ratio1} − 1 = {den1} (phần).
                </p>
                <p className="ml-4 text-slate-700 flex items-center flex-wrap gap-1">
                  <span>Do đó, tuổi {p2Name.toLowerCase()} hiện nay bằng</span>
                  <MathFraction num={f1_num} den={f1_den} className="text-rose-900 font-bold" />
                  <span>hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()}.</span>
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  • Bước 2: Phân tích tỉ số tuổi {yearsDiff} năm {time2Type === 'past' ? 'trước' : 'nữa'} so với Hiệu số tuổi:
                </p>
                <p className="ml-4 text-slate-700">
                  {yearsDiff} năm {time2Type === 'past' ? 'trước' : 'nữa'}, coi tuổi {p2Name.toLowerCase()} là 1 phần thì tuổi {p1Name.toLowerCase()} là {ratio2} phần như thế.
                </p>
                <p className="ml-4 font-mono font-bold text-rose-900">
                  Hiệu số phần bằng nhau khi đó là: {ratio2} − 1 = {den2} (phần).
                </p>
                <p className="ml-4 text-slate-700 flex items-center flex-wrap gap-1">
                  <span>Do đó, tuổi {p2Name.toLowerCase()} khi đó bằng</span>
                  <MathFraction num={f2_num} den={f2_den} className="text-rose-900 font-bold" />
                  <span>hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()}.</span>
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  • Bước 3: Tìm Hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()}:
                </p>
                <p className="ml-4 text-slate-700">
                  Phân số chỉ sự chênh lệch tuổi {p2Name.toLowerCase()} giữa hai thời điểm là:
                </p>
                <div className="ml-4 font-mono font-bold text-amber-900 text-sm flex items-center flex-wrap gap-1 py-1">
                  <MathFraction num={f1_num} den={f1_den} />
                  <MathOp>−</MathOp>
                  <MathFraction num={f2_num} den={f2_den} />
                  <MathOp>=</MathOp>
                  <MathFraction num={diff_num} den={diff_den} />
                  <span className="font-sans font-normal text-xs text-slate-700 ml-1">(hiệu số tuổi)</span>
                </div>
                <p className="ml-4 text-slate-700">
                  Hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()} là:
                </p>
                <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center flex-wrap gap-1 py-1">
                  <span>{yearsDiff}</span>
                  <MathOp>:</MathOp>
                  <MathFraction num={diff_num} den={diff_den} />
                  <MathOp>=</MathOp>
                  <span>{calculatedAgeDiff}</span>
                  <span className="font-sans font-normal text-xs text-slate-700 ml-1">(tuổi)</span>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  • Bước 4: Tính tuổi hiện nay của mỗi người:
                </p>
                <p className="ml-4 text-slate-700">
                  Tuổi hiện nay của {p2Name.toLowerCase()} là:
                </p>
                <div className="ml-4 font-mono font-bold text-indigo-800 text-sm flex items-center flex-wrap gap-1 py-1">
                  <span>{calculatedAgeDiff}</span>
                  <MathOp>×</MathOp>
                  <MathFraction num={f1_num} den={f1_den} />
                  <MathOp>=</MathOp>
                  <span>{p2CurrentAge}</span>
                  <span className="font-sans font-normal text-xs text-slate-700 ml-1">(tuổi)</span>
                </div>
                <p className="ml-4 text-slate-700">
                  Tuổi hiện nay của {p1Name.toLowerCase()} là:
                </p>
                <div className="ml-4 font-mono font-bold text-rose-800 text-sm flex items-center flex-wrap gap-1 py-1">
                  <span>{p2CurrentAge}</span>
                  <MathOp>×</MathOp>
                  <span>{ratio1}</span>
                  <MathOp>=</MathOp>
                  <span>{p1CurrentAge}</span>
                  <span className="font-sans font-normal text-xs text-slate-700 ml-1">(tuổi)</span>
                </div>
              </div>

              {/* Final Answer */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-end sm:items-center justify-between gap-2 font-bold text-slate-900 text-sm">
                <span className="text-xs text-slate-500 italic">
                  * Thử lại: {yearsDiff} năm trước, {p1Name.toLowerCase()} {p1Time2Age} tuổi, {p2Name.toLowerCase()} {p2Time2Age} tuổi ⟹ {p1Time2Age} : {p2Time2Age} = {verifiedRatio2} lần (Đúng đề bài).
                </span>
                <span className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-3 py-1.5 rounded-xl">
                  Đáp số: <strong>{p1Name}: {p1CurrentAge} tuổi; {p2Name}: {p2CurrentAge} tuổi</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DẠNG CƠ BẢN: ĐÃ BIẾT SỐ TUỔI HIỆN NAY & TRỤC THỜI GIAN                 */}
      {/* ========================================================================= */}
      {activeTab === 'known-ages' && (
        <div className="space-y-6">
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
              <span className="text-xs sm:text-sm font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-rose-600" /> NHẬP SỐ TUỔI HIỆN NAY & MỤC TIÊU TỈ SỐ:
              </span>

              {/* Preset mẫu chuẩn SGK */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    setP1Name('Mẹ');
                    setP2Name('Con');
                    setKAge1(36);
                    setKAge2(12);
                    setTargetRatio(2);
                    setYearOffset(12);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 hover:bg-rose-50 cursor-pointer font-bold text-rose-900 shadow-2xs"
                >
                  ⭐ Mẫu 1: Mẹ 36, Con 12 (Gấp 2 lần)
                </button>
                <button
                  onClick={() => {
                    setP1Name('Bố');
                    setP2Name('Con');
                    setKAge1(40);
                    setKAge2(10);
                    setTargetRatio(3);
                    setYearOffset(5);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 cursor-pointer font-medium text-slate-800"
                >
                  Mẫu 2: Bố 40, Con 10 (Gấp 3 lần)
                </button>
                <button
                  onClick={() => {
                    setP1Name('Mẹ');
                    setP2Name('Con');
                    setKAge1(35);
                    setKAge2(11);
                    setTargetRatio(4);
                    setYearOffset(-3);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 cursor-pointer font-medium text-slate-800"
                >
                  Mẫu 3 (Quá khứ): Mẹ 35, Con 11 (Gấp 4 lần)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-rose-200 space-y-1.5">
                <label className="text-xs sm:text-sm font-bold text-rose-950 flex justify-between">
                  <span>Tuổi hiện nay của {p1Name}:</span>
                  <span className="font-mono font-bold text-rose-600">{kAge1} tuổi</span>
                </label>
                <input
                  type="number"
                  min="2"
                  max="100"
                  value={kAge1}
                  onChange={(e) => setKAge1(Math.max(Number(e.target.value) || 2, kAge2 + 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-rose-900 bg-rose-50/50 border border-rose-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-1.5">
                <label className="text-xs sm:text-sm font-bold text-amber-950 flex justify-between">
                  <span>Tuổi hiện nay của {p2Name}:</span>
                  <span className="font-mono font-bold text-amber-600">{kAge2} tuổi</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max={kAge1 - 1}
                  value={kAge2}
                  onChange={(e) => setKAge2(Math.max(1, Math.min(kAge1 - 1, Number(e.target.value) || 1)))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-1.5">
                <label className="text-xs sm:text-sm font-bold text-indigo-950 flex justify-between">
                  <span>Mục tiêu tỉ số:</span>
                  <span className="font-mono font-bold text-indigo-600">gấp {targetRatio} lần</span>
                </label>
                <select
                  value={targetRatio}
                  onChange={(e) => {
                    const nextRatio = Number(e.target.value);
                    setTargetRatio(nextRatio);
                    const nextAge2 = kAgeDiff / (nextRatio - 1);
                    if (Number.isInteger(nextAge2)) {
                      setYearOffset(nextAge2 - kAge2);
                    }
                  }}
                  className="w-full px-2.5 py-1.5 text-center font-bold text-sm sm:text-base text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg cursor-pointer"
                >
                  <option value={2}>Gấp 2 lần</option>
                  <option value={3}>Gấp 3 lần</option>
                  <option value={4}>Gấp 4 lần</option>
                  <option value={5}>Gấp 5 lần</option>
                  <option value={6}>Gấp 6 lần</option>
                </select>
              </div>
            </div>

            {/* Timeline Slider */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Trục trượt thời gian tương tác:</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {Number.isInteger(yearsUntilTargetRatio) && yearOffset !== yearsUntilTargetRatio && (
                    <button
                      type="button"
                      onClick={() => setYearOffset(yearsUntilTargetRatio)}
                      className="px-2.5 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-extrabold transition cursor-pointer"
                    >
                      🎯 Nhảy tới lúc gấp {targetRatio} lần ({yearsUntilTargetRatio > 0 ? `Sau ${yearsUntilTargetRatio} năm` : yearsUntilTargetRatio < 0 ? `Trước đây ${Math.abs(yearsUntilTargetRatio)} năm` : 'Hiện nay'})
                    </button>
                  )}
                  <span className="font-mono font-bold px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-900">
                    {yearOffset === 0
                      ? 'HIỆN NAY'
                      : yearOffset > 0
                      ? `Sau ${yearOffset} năm nữa`
                      : `Trước đây ${Math.abs(yearOffset)} năm`}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={-Math.max(1, kAge2 - 1)}
                max={Math.max(25, Math.ceil(Math.abs(yearsUntilTargetRatio)) + 6)}
                value={yearOffset}
                onChange={(e) => setYearOffset(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Sơ đồ đoạn thẳng cơ bản theo Trục trượt thời gian */}
          <div className="bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-rose-400" />
                <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-rose-200">
                  SƠ ĐỒ ĐOẠN THẲNG: HIỆU = {kAgeDiff} TUỔI LUÔN BẤT BIẾN
                </span>
              </div>
              <div className="text-xs sm:text-sm font-mono font-bold px-3 py-1 rounded-full bg-rose-500/30 text-rose-200 border border-rose-400/30">
                {p1Name} = {offsetAge1} tuổi, {p2Name} = {offsetAge2} tuổi
                {offsetAge2 > 0 && offsetAge1 % offsetAge2 === 0 && (
                  <span className="ml-1.5 text-amber-300 font-black">
                    (Gấp {offsetAge1 / offsetAge2} lần)
                  </span>
                )}
              </div>
            </div>

            <div className="py-3 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 540 180" className="w-full max-w-xl h-48">
                {(() => {
                  const maxVal = Math.max(offsetAge1, 60);
                  const scale = 360 / maxVal;
                  const w2 = offsetAge2 * scale;
                  const w1 = offsetAge1 * scale;
                  const diffW = kAgeDiff * scale;

                  return (
                    <g>
                      <text x="80" y="55" fill="#fbcfe8" fontSize="13" fontWeight="bold" textAnchor="end">
                        {p2Name}:
                      </text>
                      <rect x="90" y="40" width={w2} height="26" rx="4" fill="#ec4899" />
                      <text x={90 + w2 / 2} y="57" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                        {offsetAge2} tuổi
                      </text>

                      <text x="80" y="115" fill="#fbcfe8" fontSize="13" fontWeight="bold" textAnchor="end">
                        {p1Name}:
                      </text>
                      <rect x="90" y="100" width={w2} height="26" rx="4" fill="#ec4899" opacity="0.6" />
                      <rect x={90 + w2} y="100" width={diffW} height="26" rx="4" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
                      <text x={90 + w2 + diffW / 2} y="117" fill="#000000" fontSize="12" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                        Hiệu: {kAgeDiff}
                      </text>

                      <line x1={90 + w2} y1="35" x2={90 + w2} y2="132" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
                      <text x={90 + w1 / 2} y="150" fill="#fde047" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                        Tổng tuổi {p1Name}: {offsetAge1} tuổi
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* BÀI GIẢI CHI TIẾT CHUẨN SGK CHO DẠNG ĐÃ BIẾT TUỔI HIỆN NAY */}
          {(() => {
            const diffParts = targetRatio - 1;
            const isCleanInteger = kAgeDiff % diffParts === 0;
            const targetAge2 = isCleanInteger ? kAgeDiff / diffParts : Number((kAgeDiff / diffParts).toFixed(2));
            const targetAge1 = isCleanInteger ? targetAge2 * targetRatio : Number((targetAge2 * targetRatio).toFixed(2));
            const rawYearsDiff = targetAge2 - kAge2;
            const absYearsDiff = isCleanInteger ? Math.abs(rawYearsDiff) : Number(Math.abs(rawYearsDiff).toFixed(2));
            const isFuture = rawYearsDiff >= 0;

            return (
              <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-rose-200 shadow-sm space-y-5 font-sans leading-relaxed text-sm text-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rose-100">
                  <h4 className="font-black text-rose-950 text-sm sm:text-base flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>TRÌNH BÀY BÀI GIẢI CHI TIẾT CHUẨN SGK (DẠNG HIỆU - TỈ):</span>
                  </h4>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                    Phương pháp Sơ đồ đoạn thẳng & Hiệu số tuổi không đổi
                  </span>
                </div>

                {!isCleanInteger && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-900 font-semibold">
                    💡 <strong>Lưu ý số liệu:</strong> Với hiệu số tuổi là <strong>{kAgeDiff} tuổi</strong> và tỉ số <strong>gấp {targetRatio} lần</strong> (hiệu số phần là {diffParts}), phép chia {kAgeDiff} : {diffParts} cho kết quả số lẻ ({targetAge2}). Bạn có thể chọn các nút <strong>Mẫu 1, Mẫu 2, Mẫu 3</strong> ở trên hoặc điều chỉnh tuổi để hiệu số tuổi chia hết cho {diffParts}!
                  </div>
                )}

                {/* Đề bài chuẩn SGK */}
                <div className="bg-rose-50/60 p-4 rounded-xl border border-rose-200 text-base text-slate-900">
                  <strong className="text-rose-900 block font-bold mb-1">📝 Đề bài toán:</strong>
                  <p className="font-semibold italic">
                    &quot;Hiện nay {p1Name.toLowerCase()} {kAge1} tuổi, {p2Name.toLowerCase()} {kAge2} tuổi. Hỏi{' '}
                    {rawYearsDiff >= 0
                      ? `sau bao nhiêu năm nữa thì tuổi ${p1Name.toLowerCase()} gấp ${targetRatio} lần tuổi ${p2Name.toLowerCase()}?`
                      : `cách đây bao nhiêu năm thì tuổi ${p1Name.toLowerCase()} gấp ${targetRatio} lần tuổi ${p2Name.toLowerCase()}?`}
                    &quot;
                  </p>
                </div>

                {/* Nội dung Bài giải chuẩn SGK */}
                <div className="space-y-4 text-sm sm:text-base text-slate-800 bg-slate-50/60 p-4 sm:p-5 rounded-2xl border border-slate-200">
                  <div className="text-center font-black text-rose-950 uppercase tracking-wider border-b border-slate-200 pb-2">
                    Bài giải
                  </div>

                  {/* Bước 1: Tìm hiệu số tuổi */}
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">
                      1. Hiệu số tuổi của {p1Name.toLowerCase()} và {p2Name.toLowerCase()} hiện nay là:
                    </p>
                    <p className="ml-4 font-mono font-black text-rose-800 text-base">
                      {kAge1} − {kAge2} = {kAgeDiff} (tuổi)
                    </p>
                    <p className="ml-4 text-slate-700 italic text-sm">
                      Vì mỗi năm mỗi người đều tăng thêm 1 tuổi nên hiệu số tuổi của hai {p1Name.toLowerCase()} {p2Name.toLowerCase()} không bao giờ thay đổi theo thời gian và luôn bằng <strong>{kAgeDiff} tuổi</strong>.
                    </p>
                  </div>

                  {/* Bước 2: Vẽ sơ đồ đoạn thẳng chuẩn SGK khi đạt tỉ số */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-200">
                    <p className="font-bold text-slate-900">
                      2. Ta có sơ đồ đoạn thẳng khi tuổi {p1Name.toLowerCase()} gấp {targetRatio} lần tuổi {p2Name.toLowerCase()}:
                    </p>

                    {/* Sơ đồ đoạn thẳng chuẩn SGK (Chia phần bằng nhau + Ngoặc hiệu) */}
                    <div className="ml-0 sm:ml-4 p-3 sm:p-4 bg-white rounded-xl border border-rose-200">
                      <div className="w-full max-w-xl space-y-4 py-1">
                        {/* Dòng 1: Tuổi người nhỏ (1 phần) */}
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-20 sm:w-28 text-right font-bold text-slate-800 text-xs sm:text-sm shrink-0">
                            Tuổi {p2Name.toLowerCase()} khi đó:
                          </div>
                          <div className="flex-1 flex items-center">
                            <div
                              style={{ width: `${(1 / targetRatio) * 100}%` }}
                              className="relative flex flex-col items-center"
                            >
                              <div className="text-xs font-bold text-rose-700 mb-0.5 whitespace-nowrap">? tuổi</div>
                              <div className="w-full h-3 flex items-center">
                                <div className="w-1 h-4 bg-slate-900" />
                                <div className="flex-1 h-1 bg-rose-600" />
                                <div className="w-1 h-4 bg-slate-900" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Dòng 2: Tuổi người lớn (targetRatio phần) + Ngoặc hiệu */}
                        <div className="flex items-start gap-2 sm:gap-3">
                          <div className="w-20 sm:w-28 text-right font-bold text-slate-800 text-xs sm:text-sm shrink-0 pt-1">
                            Tuổi {p1Name.toLowerCase()} khi đó:
                          </div>
                          <div className="flex-1">
                            <div className="w-full h-3 flex items-center relative">
                              <div className="w-1 h-4 bg-slate-900" />
                              {Array.from({ length: targetRatio }).map((_, idx) => (
                                <div key={idx} className="flex-1 flex items-center">
                                  <div
                                    className={`flex-1 h-1 ${
                                      idx === 0 ? 'bg-rose-600' : 'bg-amber-600'
                                    }`}
                                  />
                                  <div className="w-1 h-4 bg-slate-900" />
                                </div>
                              ))}

                              {/* Đường gióng nét đứt từ phần thứ nhất xuống */}
                              <div
                                style={{ left: `${(1 / targetRatio) * 100}%` }}
                                className="absolute -top-8 bottom-0 border-l-2 border-dashed border-rose-400 pointer-events-none"
                              />
                            </div>

                            {/* Ngoặc Hiệu số tuổi (targetRatio - 1 phần) */}
                            <div className="w-full flex mt-1">
                              <div style={{ width: `${(1 / targetRatio) * 100}%` }} />
                              <div
                                style={{ width: `${((targetRatio - 1) / targetRatio) * 100}%` }}
                                className="flex flex-col items-center"
                              >
                                <div className="w-full border-b-2 border-x-2 border-dashed border-amber-600 rounded-b-lg h-3" />
                                <span className="text-xs sm:text-sm font-black text-amber-800 mt-1">
                                  Hiệu: {kAgeDiff} tuổi ({diffParts} phần)
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="font-bold text-slate-900 pt-1">
                      Theo sơ đồ, hiệu số phần bằng nhau là:
                    </p>
                    <p className="ml-4 font-mono font-black text-amber-800 text-base">
                      {targetRatio} − 1 = {diffParts} (phần)
                    </p>
                  </div>

                  {/* Bước 3: Tính tuổi khi đó */}
                  <div className="space-y-1 pt-2 border-t border-slate-200">
                    <p className="font-bold text-slate-900">
                      3. Tuổi của {p2Name.toLowerCase()} khi tuổi {p1Name.toLowerCase()} gấp {targetRatio} lần tuổi {p2Name.toLowerCase()} là:
                    </p>
                    <p className="ml-4 font-mono font-black text-indigo-800 text-base">
                      {kAgeDiff} : {diffParts} × 1 = {targetAge2} (tuổi)
                    </p>
                    <p className="ml-4 text-sm text-slate-600">
                      (Khi đó tuổi của {p1Name.toLowerCase()} là: <span className="font-mono font-bold text-slate-800">{targetAge2} × {targetRatio} = {targetAge1} tuổi</span>)
                    </p>
                  </div>

                  {/* Bước 4: Tính số năm cần tìm */}
                  <div className="space-y-1 pt-2 border-t border-slate-200">
                    {rawYearsDiff > 0 ? (
                      <>
                        <p className="font-bold text-slate-900">
                          4. Thời gian từ nay đến khi tuổi {p1Name.toLowerCase()} gấp {targetRatio} lần tuổi {p2Name.toLowerCase()} là:
                        </p>
                        <p className="ml-4 font-mono font-black text-emerald-800 text-base">
                          {targetAge2} − {kAge2} = {absYearsDiff} (năm)
                        </p>
                      </>
                    ) : rawYearsDiff < 0 ? (
                      <>
                        <p className="font-bold text-slate-900">
                          4. Thời gian cách đây để tuổi {p1Name.toLowerCase()} gấp {targetRatio} lần tuổi {p2Name.toLowerCase()} là:
                        </p>
                        <p className="ml-4 font-mono font-black text-emerald-800 text-base">
                          {kAge2} − {targetAge2} = {absYearsDiff} (năm)
                        </p>
                      </>
                    ) : (
                      <p className="font-bold text-emerald-800">
                        4. Vì tuổi của {p2Name.toLowerCase()} hiện nay đã là {kAge2} tuổi nên ngay hiện nay tuổi {p1Name.toLowerCase()} đã gấp {targetRatio} lần tuổi {p2Name.toLowerCase()}.
                      </p>
                    )}
                  </div>

                  {/* Đáp số & Thử lại */}
                  <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm text-slate-600 italic">
                      * Thử lại: {rawYearsDiff > 0 ? `Sau ${absYearsDiff} năm nữa` : rawYearsDiff < 0 ? `Cách đây ${absYearsDiff} năm` : 'Hiện nay'}, {p1Name.toLowerCase()} {targetAge1} tuổi, {p2Name.toLowerCase()} {targetAge2} tuổi ⟹ {targetAge1} : {targetAge2} = {targetRatio} lần (Đúng).
                    </span>
                    <span className="bg-emerald-50 border-2 border-emerald-400 text-emerald-950 px-4 py-2 rounded-xl font-black text-sm sm:text-base shrink-0 shadow-2xs">
                      Đáp số:{' '}
                      {rawYearsDiff > 0
                        ? `Sau ${absYearsDiff} năm nữa`
                        : rawYearsDiff < 0
                        ? `Cách đây ${absYearsDiff} năm`
                        : 'Ngay hiện nay (0 năm)'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 5. NÚT CHUYỂN BÀI TOÁN SANG AI GIA SƯ */}
      <div className="bg-white p-4.5 rounded-2xl border border-rose-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
          <Sparkles className="w-4 h-4 text-rose-600" />
          <span>
            {activeTab === 'ratio-only'
              ? `Luyện giải bài toán chưa biết tuổi (${p1Name} gấp ${ratio1} lần ${p2Name}, ${yearsDiff} năm ${time2Type === 'past' ? 'trước' : 'nữa'} gấp ${ratio2} lần)`
              : `Luyện giải bài toán tuổi hiện nay (${p1Name} ${kAge1} tuổi, ${p2Name} ${kAge2} tuổi, mục tiêu gấp ${targetRatio} lần)`}
          </span>
        </div>

        <button
          onClick={() => {
            const promptText =
              activeTab === 'ratio-only'
                ? `Năm nay tuổi ${p1Name.toLowerCase()} gấp ${ratio1} lần tuổi ${p2Name.toLowerCase()}. ${yearsDiff} năm ${time2Type === 'past' ? 'trước' : 'nữa'}, tuổi ${p1Name.toLowerCase()} gấp ${ratio2} lần tuổi ${p2Name.toLowerCase()}. Tính tuổi hiện nay của mỗi người. Hãy giải theo phương pháp quy về hiệu số tuổi không đổi và vẽ sơ đồ phân số.`
                : `Hiện nay ${p1Name} ${kAge1} tuổi, ${p2Name} ${kAge2} tuổi. Hỏi sau bao nhiêu năm nữa thì tuổi ${p1Name} gấp ${targetRatio} lần tuổi ${p2Name}?`;
            onSelectProblemToSolve(promptText, 'Lớp 5');
          }}
          className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>Gửi bài toán này sang AI Gia Sư giải chi tiết</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
