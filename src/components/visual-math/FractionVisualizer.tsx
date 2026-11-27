import React, { useState } from 'react';
import { PieChart, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';

interface FractionVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

export const FractionVisualizer: React.FC<FractionVisualizerProps> = ({ onSelectProblemToSolve }) => {
  // Fraction 1
  const [fracNum, setFracNum] = useState<number>(3);
  const [fracDenom, setFracDenom] = useState<number>(4);

  // Fraction 2 for comparison
  const [enableCompare, setEnableCompare] = useState<boolean>(true);
  const [frac2Num, setFrac2Num] = useState<number>(5);
  const [frac2Denom, setFrac2Denom] = useState<number>(6);

  // Rút gọn phân số 1
  const simpGcd = gcd(fracNum, fracDenom);
  const simpNum = fracNum / simpGcd;
  const simpDenom = fracDenom / simpGcd;

  // Quy đồng mẫu số 2 phân số
  const commonDenom = fracDenom * frac2Denom;
  const qdNum1 = fracNum * frac2Denom;
  const qdNum2 = frac2Num * fracDenom;

  const compareResult =
    qdNum1 > qdNum2 ? 'lớn hơn (>)' : qdNum1 < qdNum2 ? 'nhỏ hơn (<)' : 'bằng nhau (=)';

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🍕
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>PHÂN SỐ TRỰC QUAN & SO SÁNH (TOÁN LỚP 4)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Tử số, Mẫu số, Rút gọn & Quy đồng
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Mô hình thanh chữ nhật, bánh tròn chia lát, tự động tính rút gọn tối giản và quy đồng so sánh 2 phân số.
            </p>
          </div>
        </div>

        <button
          onClick={() => setEnableCompare(!enableCompare)}
          className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
            enableCompare
              ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {enableCompare ? '✓ Đang bật so sánh 2 phân số' : '+ Mở rộng so sánh 2 phân số'}
        </button>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-purple-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-purple-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ PHÂN SỐ (TOÁN 4)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-purple-900 block">① Khái niệm cơ bản:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Phân số gồm <strong>Tử số</strong> (viết trên gạch ngang, chỉ số phần lấy ra) và <strong>Mẫu số</strong> (viết dưới gạch ngang, là số tự nhiên khác 0 chỉ tổng số phần bằng nhau mà đơn vị được chia ra).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-indigo-900 block">② Rút gọn phân số:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Chia cả tử số và mẫu số cho cùng một số tự nhiên lớn hơn 1 (ƯCLN) để được phân số tối giản (không thể chia được nữa).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-emerald-900 block">③ Quy đồng & So sánh:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Để so sánh hai phân số khác mẫu: Quy đồng mẫu số rồi so sánh hai tử số. Phân số nào có tử số lớn hơn thì phân số đó lớn hơn.
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-purple-600" /> NHẬP / GÕ TRỰC TIẾP TỬ SỐ VÀ MẪU SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Nhập số tự nhiên vào các ô
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fraction 1 Controls */}
          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-purple-900 uppercase">Phân số thứ nhất:</span>
              <span className="inline-flex items-center text-base font-black font-mono text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-lg border border-purple-200">
                <MathFraction num={fracNum} den={fracDenom} />
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Tử số 1:</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={fracNum}
                  onChange={(e) => setFracNum(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-purple-700 bg-purple-50 border border-purple-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Mẫu số 1:</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={fracDenom}
                  onChange={(e) => setFracDenom(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-purple-700 bg-purple-50 border border-purple-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <input
              type="range"
              min="0"
              max={fracDenom}
              value={fracNum}
              onChange={(e) => setFracNum(Number(e.target.value))}
              className="w-full h-2 bg-purple-100 rounded-lg cursor-pointer accent-purple-600"
            />
          </div>

          {/* Fraction 2 Controls (Compare) */}
          {enableCompare && (
            <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-indigo-900 uppercase">Phân số thứ hai (Để so sánh):</span>
                <span className="inline-flex items-center text-base font-black font-mono text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                  <MathFraction num={frac2Num} den={frac2Denom} />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Tử số 2:</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={frac2Num}
                    onChange={(e) => setFrac2Num(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-700 bg-indigo-50 border border-indigo-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Mẫu số 2:</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={frac2Denom}
                    onChange={(e) => setFrac2Denom(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-700 bg-indigo-50 border border-indigo-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <input
                type="range"
                min="0"
                max={frac2Denom}
                value={frac2Num}
                onChange={(e) => setFrac2Num(Number(e.target.value))}
                className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN THANH CHỮ NHẬT VÀ BÁNH TRÒN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fraction 1 Visual Model */}
        <div className="bg-purple-50/60 p-5 rounded-2xl border border-purple-200 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-black uppercase text-purple-900 flex items-center gap-1.5">
              <span>MÔ HÌNH PHÂN SỐ 1:</span>
              <MathFraction num={fracNum} den={fracDenom} />
            </span>
            <span className="text-xs font-mono font-bold text-purple-700">
              = {((fracNum / fracDenom) * 100).toFixed(1)}%
            </span>
          </div>

          {/* Bar Model */}
          <div className="flex h-12 rounded-xl overflow-hidden border-2 border-purple-500 bg-white shadow-xs">
            {Array.from({ length: Math.min(24, fracDenom) }).map((_, i) => (
              <button
                key={i}
                onClick={() => setFracNum(i + 1)}
                className={`flex-1 border-r border-purple-300 last:border-r-0 flex items-center justify-center font-bold text-xs transition cursor-pointer ${
                  i < fracNum ? 'bg-purple-600 text-white' : 'bg-white text-slate-400 hover:bg-purple-100'
                }`}
                title={`Chọn ${i + 1}/${fracDenom}`}
              >
                <MathFraction num={1} den={fracDenom} className="text-xs" />
              </button>
            ))}
          </div>

          {/* Pie */}
          <div className="flex items-center justify-around pt-2">
            <svg width="100" height="100" viewBox="0 0 100 100" className="transform -rotate-90">
              <circle cx="50" cy="50" r="40" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
              <circle
                cx="50"
                cy="50"
                r="20"
                fill="transparent"
                stroke="#9333ea"
                strokeWidth="40"
                strokeDasharray={`${Math.min(1, fracNum / fracDenom) * (2 * Math.PI * 20)} ${2 * Math.PI * 20}`}
              />
            </svg>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1">
                <span>Phân số:</span>
                <strong className="font-mono text-purple-800 text-base inline-flex items-center">
                  <MathFraction num={fracNum} den={fracDenom} />
                </strong>
              </div>
              {simpGcd > 1 && (
                <div className="text-emerald-700 font-bold flex items-center gap-1 flex-wrap">
                  <span>Tối giản:</span>
                  <span className="font-mono text-base inline-flex items-center">
                    <MathFraction num={simpNum} den={simpDenom} />
                  </span>
                  <span className="text-xs font-normal text-slate-600">(chia cả 2 cho {simpGcd})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fraction 2 Visual Model / Comparison */}
        {enableCompare ? (
          <div className="bg-indigo-50/60 p-5 rounded-2xl border border-indigo-200 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black uppercase text-indigo-900 flex items-center gap-1.5">
                <span>MÔ HÌNH PHÂN SỐ 2:</span>
                <MathFraction num={frac2Num} den={frac2Denom} />
              </span>
              <span className="text-xs font-mono font-bold text-indigo-700">
                = {((frac2Num / frac2Denom) * 100).toFixed(1)}%
              </span>
            </div>

            {/* Bar Model */}
            <div className="flex h-12 rounded-xl overflow-hidden border-2 border-indigo-500 bg-white shadow-xs">
              {Array.from({ length: Math.min(24, frac2Denom) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setFrac2Num(i + 1)}
                  className={`flex-1 border-r border-indigo-300 last:border-r-0 flex items-center justify-center font-bold text-xs transition cursor-pointer ${
                    i < frac2Num ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 hover:bg-indigo-100'
                  }`}
                  title={`Chọn ${i + 1}/${frac2Denom}`}
                >
                  <MathFraction num={1} den={frac2Denom} className="text-xs" />
                </button>
              ))}
            </div>

            {/* Pie */}
            <div className="flex items-center justify-around pt-2">
              <svg width="100" height="100" viewBox="0 0 100 100" className="transform -rotate-90">
                <circle cx="50" cy="50" r="40" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
                <circle
                  cx="50"
                  cy="50"
                  r="20"
                  fill="transparent"
                  stroke="#4f46e5"
                  strokeWidth="40"
                  strokeDasharray={`${Math.min(1, frac2Num / frac2Denom) * (2 * Math.PI * 20)} ${2 * Math.PI * 20}`}
                />
              </svg>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center gap-1">
                  <span>Phân số 2:</span>
                  <strong className="font-mono text-indigo-800 text-base inline-flex items-center">
                    <MathFraction num={frac2Num} den={frac2Denom} />
                  </strong>
                </div>
                <div className="p-1.5 rounded-lg bg-indigo-100 font-bold text-indigo-900 text-xs flex items-center gap-1.5 flex-wrap">
                  <span>So sánh:</span>
                  <MathFraction num={fracNum} den={fracDenom} />
                  <span>{compareResult.includes('>') ? '>' : compareResult.includes('<') ? '<' : '='}</span>
                  <MathFraction num={frac2Num} den={frac2Denom} />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-purple-50/30 p-5 rounded-2xl border border-dashed border-purple-200 flex flex-col items-center justify-center text-center space-y-2">
            <span className="text-3xl">⚖️</span>
            <span className="text-xs font-bold text-purple-900">Tính năng so sánh 2 phân số đang tắt</span>
            <button
              onClick={() => setEnableCompare(true)}
              className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition"
            >
              Bật mô hình so sánh
            </button>
          </div>
        )}
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/70 rounded-2xl p-5 border-2 border-purple-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2 text-purple-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800">
            Toán lớp 4
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-purple-100 text-base text-slate-800 leading-relaxed shadow-2xs space-y-1.5">
          <strong className="text-purple-900 font-bold block">📝 Đề bài toán:</strong>
          <div className="flex flex-wrap items-center gap-1 text-slate-800">
            <span>a) Rút gọn phân số</span>
            <strong className="text-purple-950 inline-flex items-center">
              <MathFraction num={fracNum} den={fracDenom} />
            </strong>
            <span>thành phân số tối giản.</span>
          </div>
          {enableCompare && (
            <div className="flex flex-wrap items-center gap-1 text-slate-800">
              <span>b) So sánh hai phân số</span>
              <strong className="text-purple-950 inline-flex items-center">
                <MathFraction num={fracNum} den={fracDenom} />
              </strong>
              <span>và</span>
              <strong className="text-indigo-950 inline-flex items-center">
                <MathFraction num={frac2Num} den={frac2Denom} />
              </strong>.
            </div>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-purple-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {/* Part A: Simplify */}
          <div className="space-y-2">
            <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1">
              <span>• Phần a) Rút gọn phân số</span>
              <MathFraction num={fracNum} den={fracDenom} />:
            </div>
            {simpGcd > 1 ? (
              <div className="ml-4 space-y-2">
                <p className="text-slate-700">
                  Ta thấy cả tử số {fracNum} và mẫu số {fracDenom} đều chia hết cho <strong>{simpGcd}</strong> (ƯCLN của {fracNum} và {fracDenom}).
                </p>
                <div className="p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm flex flex-wrap items-center gap-2">
                  <MathFraction num={fracNum} den={fracDenom} />
                  <span>=</span>
                  <MathFraction num={`${fracNum} : ${simpGcd}`} den={`${fracDenom} : ${simpGcd}`} />
                  <span>=</span>
                  <strong className="text-purple-950 inline-flex items-center text-base">
                    <MathFraction num={simpNum} den={simpDenom} />
                  </strong>
                </div>
                <p className="text-slate-600 text-xs flex items-center gap-1 flex-wrap">
                  <span>Vì</span>
                  <strong>{simpNum}</strong>
                  <span>và</span>
                  <strong>{simpDenom}</strong>
                  <span>không cùng chia hết cho số tự nhiên nào lớn hơn 1 nên</span>
                  <strong className="text-purple-950 inline-flex items-center"><MathFraction num={simpNum} den={simpDenom} /></strong>
                  <span>là phân số tối giản.</span>
                </p>
              </div>
            ) : (
              <div className="ml-4 space-y-1">
                <p className="text-slate-700">
                  Ta thấy tử số {fracNum} và mẫu số {fracDenom} không cùng chia hết cho số tự nhiên nào lớn hơn 1.
                </p>
                <div className="font-mono font-bold text-emerald-800 text-sm flex items-center gap-1">
                  <span>Do đó phân số</span>
                  <MathFraction num={fracNum} den={fracDenom} />
                  <span>đã là phân số tối giản.</span>
                </div>
              </div>
            )}
          </div>

          {/* Part B: Compare */}
          {enableCompare && (
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1">
                <span>• Phần b) So sánh hai phân số</span>
                <MathFraction num={fracNum} den={fracDenom} />
                <span>và</span>
                <MathFraction num={frac2Num} den={frac2Denom} />:
              </div>
              {fracDenom === frac2Denom ? (
                <div className="ml-4 space-y-1.5">
                  <p className="text-slate-700">
                    Hai phân số có cùng mẫu số là {fracDenom}:
                  </p>
                  <p className="font-bold text-indigo-800">
                    Vì {fracNum} {fracNum > frac2Num ? '>' : fracNum < frac2Num ? '<' : '='} {frac2Num}, nên:
                  </p>
                  <div className="font-mono font-bold text-indigo-900 text-base flex items-center gap-2">
                    <MathFraction num={fracNum} den={fracDenom} />
                    <span>{fracNum > frac2Num ? '>' : fracNum < frac2Num ? '<' : '='}</span>
                    <MathFraction num={frac2Num} den={frac2Denom} />
                  </div>
                </div>
              ) : (
                <div className="ml-4 space-y-2">
                  <p className="text-slate-700">
                    * Bước 1: Quy đồng mẫu số hai phân số (chọn mẫu số chung là {fracDenom} × {frac2Denom} = {commonDenom}):
                  </p>
                  <div className="p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <MathFraction num={fracNum} den={fracDenom} />
                      <span>=</span>
                      <MathFraction num={`${fracNum} × ${frac2Denom}`} den={`${fracDenom} × ${frac2Denom}`} />
                      <span>=</span>
                      <strong><MathFraction num={qdNum1} den={commonDenom} /></strong>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <MathFraction num={frac2Num} den={frac2Denom} />
                      <span>=</span>
                      <MathFraction num={`${frac2Num} × ${fracDenom}`} den={`${frac2Denom} × ${fracDenom}`} />
                      <span>=</span>
                      <strong><MathFraction num={qdNum2} den={commonDenom} /></strong>
                    </div>
                  </div>
                  <p className="text-slate-700 pt-1">
                    * Bước 2: So sánh hai tử số sau khi đã quy đồng:
                  </p>
                  <div className="ml-4 text-slate-800 flex items-center gap-1.5 flex-wrap">
                    <span>Vì {qdNum1} {qdNum1 > qdNum2 ? '>' : qdNum1 < qdNum2 ? '<' : '='} {qdNum2}, nên</span>
                    <MathFraction num={qdNum1} den={commonDenom} />
                    <span>{qdNum1 > qdNum2 ? '>' : qdNum1 < qdNum2 ? '<' : '='}</span>
                    <MathFraction num={qdNum2} den={commonDenom} />.
                  </div>
                  <div className="font-bold text-slate-900 ml-4 flex items-center gap-1.5 flex-wrap">
                    <span>Kết luận: Phân số</span>
                    <strong className="text-purple-900"><MathFraction num={fracNum} den={fracDenom} /></strong>
                    <span>{compareResult}</span>
                    <strong className="text-indigo-900"><MathFraction num={frac2Num} den={frac2Denom} /></strong>.
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Đáp số: a) Tối giản:</span>
              <strong className="text-purple-950 inline-flex items-center"><MathFraction num={simpNum} den={simpDenom} /></strong>
              {enableCompare && (
                <>
                  <span>; b) So sánh:</span>
                  <MathFraction num={fracNum} den={fracDenom} />
                  <span>{compareResult.includes('>') ? '>' : compareResult.includes('<') ? '<' : '='}</span>
                  <MathFraction num={frac2Num} den={frac2Denom} />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Rút gọn phân số ${fracNum}/${fracDenom} và so sánh hai phân số ${fracNum}/${fracDenom} và ${frac2Num}/${frac2Denom}.`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
