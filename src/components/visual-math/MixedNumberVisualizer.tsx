import React, { useState } from 'react';
import { Layers, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction, MathMixedNumber } from './MathFraction';

interface MixedNumberVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const MixedNumberVisualizer: React.FC<MixedNumberVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [wholePart, setWholePart] = useState<number>(2);
  const [mixedNum, setMixedNum] = useState<number>(3);
  const [mixedDenom, setMixedDenom] = useState<number>(4);

  // Conversion: Mixed to Improper Fraction
  const improperNumerator = wholePart * mixedDenom + mixedNum;
  const improperDenominator = mixedDenom;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🧁
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>HỖN SỐ TRỰC QUAN (TOÁN LỚP 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Phần nguyên + Phần phân số
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hỗn số qua các chiếc bánh nguyên vẹn kết hợp phần bánh lẻ, chuyển đổi hai chiều với phân số.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ HỖN SỐ (TOÁN 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
            <span className="font-bold text-amber-900 block">① Cấu tạo của hỗn số:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Hỗn số gồm 2 phần: <strong>Phần nguyên</strong> (số tự nhiên) và <strong>Phần phân số</strong> (luôn bé hơn 1, tử số bé hơn mẫu số).
            </p>
            <div className="font-mono text-amber-900 bg-amber-50 p-2 rounded-lg font-bold text-center flex items-center justify-center gap-1.5 text-xs">
              <MathMixedNumber whole="A" num="b" den="c" />
              <span>=</span>
              <span>A + </span>
              <MathFraction num="b" den="c" />
            </div>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
            <span className="font-bold text-orange-900 block">② Đổi hỗn số ra phân số:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Tử số mới = (Phần nguyên × Mẫu số) + Tử số.<br />Mẫu số giữ nguyên.
            </p>
            <div className="font-mono text-orange-900 bg-orange-50 p-2 rounded-lg font-bold text-center flex items-center justify-center gap-1.5 text-xs">
              <MathMixedNumber whole="A" num="b" den="c" />
              <span>=</span>
              <MathFraction num="A × c + b" den="c" />
            </div>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
            <span className="font-bold text-emerald-900 block">③ Đổi phân số ra hỗn số:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Lấy tử số chia cho mẫu số: Thương là phần nguyên, số dư là tử số mới, mẫu số giữ nguyên.
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-600" /> NHẬP / GÕ TRỰC TIẾP THÔNG SỐ HỖN SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Bạn có thể gõ trực tiếp các số vào ô
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Whole part */}
          <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-900">Phần nguyên (A):</label>
              <input
                type="number"
                min="0"
                max="10"
                value={wholePart}
                onChange={(e) => setWholePart(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 px-2 py-1 text-center font-mono font-black text-base text-amber-800 bg-amber-50 border border-amber-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <input
              type="range"
              min="0"
              max="5"
              value={wholePart}
              onChange={(e) => setWholePart(Number(e.target.value))}
              className="w-full h-2 bg-amber-100 rounded-lg cursor-pointer accent-amber-600"
            />
          </div>

          {/* Numerator */}
          <div className="bg-white p-3 rounded-xl border border-orange-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-orange-900">Tử số phân số (b):</label>
              <input
                type="number"
                min="0"
                max={mixedDenom - 1}
                value={mixedNum}
                onChange={(e) => setMixedNum(Math.min(mixedDenom - 1, Math.max(0, Number(e.target.value) || 0)))}
                className="w-16 px-2 py-1 text-center font-mono font-black text-base text-orange-800 bg-orange-50 border border-orange-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <input
              type="range"
              min="0"
              max={Math.max(1, mixedDenom - 1)}
              value={mixedNum}
              onChange={(e) => setMixedNum(Number(e.target.value))}
              className="w-full h-2 bg-orange-100 rounded-lg cursor-pointer accent-orange-600"
            />
          </div>

          {/* Denominator */}
          <div className="bg-white p-3 rounded-xl border border-yellow-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-yellow-900">Mẫu số phân số (c):</label>
              <input
                type="number"
                min="2"
                max="12"
                value={mixedDenom}
                onChange={(e) => {
                  const d = Math.max(2, Number(e.target.value) || 2);
                  setMixedDenom(d);
                  if (mixedNum >= d) setMixedNum(d - 1);
                }}
                className="w-16 px-2 py-1 text-center font-mono font-black text-base text-yellow-800 bg-yellow-50 border border-yellow-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-yellow-500"
              />
            </div>
            <input
              type="range"
              min="2"
              max="8"
              value={mixedDenom}
              onChange={(e) => {
                const d = Number(e.target.value);
                setMixedDenom(d);
                if (mixedNum >= d) setMixedNum(d - 1);
              }}
              className="w-full h-2 bg-yellow-100 rounded-lg cursor-pointer accent-yellow-600"
            />
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN KHỐI HÌNH BÁNH */}
      <div className="bg-amber-950 text-white rounded-2xl p-5 space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm sm:text-base">
            <span>Hỗn số hiển thị:</span>
            <div className="inline-flex items-center text-amber-200 text-xl sm:text-2xl font-black bg-amber-900/60 px-3 py-1.5 rounded-xl border border-amber-500/40">
              <MathMixedNumber
                whole={wholePart > 0 ? wholePart : ''}
                num={mixedNum}
                den={mixedDenom}
                wholeClassName="text-2xl sm:text-3xl font-black mr-1.5"
                className="text-lg sm:text-xl"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-emerald-300 font-bold text-sm">
            <span>= Phân số:</span>
            <span className="inline-flex items-center text-emerald-200 text-base sm:text-lg font-bold bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-500/40">
              <MathFraction num={improperNumerator} den={improperDenominator} />
            </span>
            <span className="text-slate-300">= Số thập phân:</span>
            <strong className="text-emerald-200 text-base font-mono">{(wholePart + mixedNum / mixedDenom).toFixed(3)}</strong>
          </div>
        </div>

        {/* Visual pies */}
        <div className="bg-slate-900/80 border border-amber-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-6">
          {/* Whole pies */}
          {Array.from({ length: wholePart }).map((_, i) => (
            <div key={`whole-${i}`} className="flex flex-col items-center gap-1.5">
              <div className="relative w-20 h-20 rounded-full border-2 border-amber-400 bg-amber-500 flex items-center justify-center font-black text-amber-950 shadow-md">
                <span className="text-xs font-mono bg-white/90 px-2 py-0.5 rounded-full shadow-xs">1 Đơn vị</span>
              </div>
              <span className="text-xs text-amber-300 font-bold font-mono flex items-center gap-1">
                <MathFraction num={mixedDenom} den={mixedDenom} /> phần
              </span>
            </div>
          ))}

          {/* Partial pie */}
          {mixedNum > 0 && (
            <div className="flex flex-col items-center gap-1.5">
              <svg width="80" height="80" viewBox="0 0 100 100" className="transform -rotate-90">
                <circle cx="50" cy="50" r="40" fill="#334155" stroke="#64748b" strokeWidth="2" />
                <circle
                  cx="50"
                  cy="50"
                  r="20"
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="40"
                  strokeDasharray={`${(mixedNum / mixedDenom) * (2 * Math.PI * 20)} ${2 * Math.PI * 20}`}
                />
              </svg>
              <span className="text-xs text-amber-300 font-bold font-mono flex items-center gap-1">
                Phần dư: <MathFraction num={mixedNum} den={mixedDenom} />
              </span>
            </div>
          )}
        </div>

        <div className="text-xs text-center text-amber-200/90 font-mono flex flex-wrap items-center justify-center gap-1">
          <span>Tổng cộng có: {wholePart} bánh nguyên × {mixedDenom} miếng + {mixedNum} miếng lẻ = </span>
          <strong className="text-amber-100">{improperNumerator} miếng bánh</strong>
          <span>(mỗi miếng là </span>
          <MathFraction num="1" den={mixedDenom} />
          <span>)</span>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-amber-50/70 via-white to-orange-50/70 rounded-2xl p-5 border-2 border-amber-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-amber-100">
          <div className="flex items-center gap-2 text-amber-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            Chuyển đổi hỗn số và phân số
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 text-base text-slate-800 leading-relaxed shadow-2xs space-y-1.5">
          <strong className="text-amber-900 font-bold block">📝 Đề bài toán:</strong>
          <div className="flex flex-wrap items-center gap-1 text-slate-800">
            <span>a) Chuyển hỗn số</span>
            <span className="font-bold text-amber-950 inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200">
              <MathMixedNumber whole={wholePart > 0 ? wholePart : ''} num={mixedNum} den={mixedDenom} />
            </span>
            <span>thành phân số.</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 text-slate-800">
            <span>b) Chuyển ngược lại phân số</span>
            <span className="font-bold text-amber-950 inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200">
              <MathFraction num={improperNumerator} den={improperDenominator} />
            </span>
            <span>thành hỗn số.</span>
          </div>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-amber-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {/* Part A */}
          <div className="space-y-2">
            <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1">
              <span>• Phần a) Chuyển hỗn số</span>
              <span className="inline-flex items-center text-amber-900">
                <MathMixedNumber whole={wholePart > 0 ? wholePart : ''} num={mixedNum} den={mixedDenom} />
              </span>
              <span>thành phân số:</span>
            </div>
            <p className="ml-4 text-slate-700">
              Quy tắc: Tử số mới bằng phần nguyên nhân với mẫu số rồi cộng với tử số ở phần phân số. Mẫu số giữ nguyên.
            </p>
            <div className="ml-4 p-3 bg-amber-50/80 rounded-xl border border-amber-200 font-mono text-sm flex flex-wrap items-center gap-2">
              <MathMixedNumber whole={wholePart > 0 ? wholePart : ''} num={mixedNum} den={mixedDenom} />
              <span>=</span>
              <MathFraction num={`${wholePart} × ${mixedDenom} + ${mixedNum}`} den={mixedDenom} />
              <span>=</span>
              <MathFraction num={`${wholePart * mixedDenom} + ${mixedNum}`} den={mixedDenom} />
              <span>=</span>
              <strong className="text-amber-950 inline-flex items-center text-base">
                <MathFraction num={improperNumerator} den={improperDenominator} />
              </strong>
            </div>
          </div>

          {/* Part B */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1">
              <span>• Phần b) Chuyển phân số</span>
              <span className="inline-flex items-center text-amber-900">
                <MathFraction num={improperNumerator} den={improperDenominator} />
              </span>
              <span>thành hỗn số:</span>
            </div>
            <p className="ml-4 text-slate-700">
              Quy tắc: Thực hiện phép chia tử số cho mẫu số:
            </p>
            <div className="ml-4 p-3 bg-orange-50/80 rounded-xl border border-orange-200 font-mono text-sm space-y-1.5">
              <p className="text-slate-800">
                Ta có: {improperNumerator} : {improperDenominator} = <strong>{wholePart}</strong> (dư <strong>{mixedNum}</strong>)
              </p>
              <p className="text-slate-800 text-xs pt-1 leading-relaxed">
                - Thương là <strong>{wholePart}</strong> làm phần nguyên.<br />
                - Số dư là <strong>{mixedNum}</strong> làm tử số của phần phân số.<br />
                - Mẫu số giữ nguyên là <strong>{improperDenominator}</strong>.
              </p>
              <div className="font-bold text-orange-950 pt-1 flex items-center gap-1.5">
                <span>Vậy:</span>
                <MathFraction num={improperNumerator} den={improperDenominator} />
                <span>=</span>
                <MathMixedNumber whole={wholePart > 0 ? wholePart : ''} num={mixedNum} den={mixedDenom} />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Đáp số: a)</span>
              <strong className="text-amber-950 inline-flex items-center">
                <MathFraction num={improperNumerator} den={improperDenominator} />
              </strong>
              <span>; b)</span>
              <strong className="text-amber-950 inline-flex items-center">
                <MathMixedNumber whole={wholePart > 0 ? wholePart : ''} num={mixedNum} den={mixedDenom} />
              </strong>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Chuyển hỗn số ${wholePart} và ${mixedNum}/${mixedDenom} thành phân số và giải thích các bước thực hiện.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
