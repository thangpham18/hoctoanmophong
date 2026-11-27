import React, { useState } from 'react';
import { Scale, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';

interface SumDiffVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const SumDiffVisualizer: React.FC<SumDiffVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [sdSum, setSdSum] = useState<number>(120);
  const [sdDiff, setSdDiff] = useState<number>(30);

  // Calculations
  const sdBig = (sdSum + sdDiff) / 2;
  const sdSmall = (sdSum - sdDiff) / 2;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            ⚖️
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>TÌM HAI SỐ KHI BIẾT TỔNG VÀ HIỆU (TOÁN LỚP 4)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Sơ đồ đoạn thẳng
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hóa qua 2 thanh đoạn thẳng Số lớn và Số bé, trình bày đầy đủ cả 2 cách giải sư phạm chuẩn mực.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>KIẾN THỨC CẦN NHỚ VÀ 2 CÁCH GIẢI BÀI TOÁN TỔNG - HIỆU</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200 space-y-1.5">
            <span className="font-bold text-blue-900 block text-sm">💡 CÁCH 1: Tìm Số lớn trước</span>
            <div className="p-2 bg-blue-50/80 rounded-lg border border-blue-200 font-mono font-bold text-blue-900 text-center">
              Số lớn = (Tổng + Hiệu) : 2
            </div>
            <p className="text-slate-600 text-xs">
              Sau đó tìm Số bé = Số lớn - Hiệu (hoặc lấy Tổng - Số lớn).
            </p>
          </div>

          <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200 space-y-1.5">
            <span className="font-bold text-emerald-900 block text-sm">💡 CÁCH 2: Tìm Số bé trước</span>
            <div className="p-2 bg-emerald-50/80 rounded-lg border border-emerald-200 font-mono font-bold text-emerald-900 text-center">
              Số bé = (Tổng - Hiệu) : 2
            </div>
            <p className="text-slate-600 text-xs">
              Sau đó tìm Số lớn = Số bé + Hiệu (hoặc lấy Tổng - Số bé).
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-600" /> NHẬP / GÕ TRỰC TIẾP TỔNG VÀ HIỆU:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Nhập số tùy ý (Tổng luôn lớn hơn hoặc bằng Hiệu)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Sum input */}
          <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-amber-900">Tổng của hai số (S):</label>
              <input
                type="number"
                min="0"
                max="10000"
                value={sdSum}
                onChange={(e) => {
                  const s = Number(e.target.value) || 0;
                  setSdSum(s);
                  if (sdDiff > s) setSdDiff(s);
                }}
                className="w-24 px-2 py-1 text-center font-mono font-black text-lg text-amber-800 bg-amber-50 border-2 border-amber-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <input
              type="range"
              min="20"
              max="300"
              value={sdSum}
              onChange={(e) => {
                const s = Number(e.target.value);
                setSdSum(s);
                if (sdDiff > s) setSdDiff(s);
              }}
              className="w-full h-2 bg-amber-100 rounded-lg cursor-pointer accent-amber-600"
            />
          </div>

          {/* Diff input */}
          <div className="bg-white p-3.5 rounded-xl border border-orange-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-orange-900">Hiệu của hai số (H):</label>
              <input
                type="number"
                min="0"
                max={sdSum}
                value={sdDiff}
                onChange={(e) => setSdDiff(Math.min(sdSum, Math.max(0, Number(e.target.value) || 0)))}
                className="w-24 px-2 py-1 text-center font-mono font-black text-lg text-orange-800 bg-orange-50 border-2 border-orange-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <input
              type="range"
              min="0"
              max={sdSum}
              value={sdDiff}
              onChange={(e) => setSdDiff(Number(e.target.value))}
              className="w-full h-2 bg-orange-100 rounded-lg cursor-pointer accent-orange-600"
            />
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN SƠ ĐỒ ĐOẠN THẲNG */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono">
          <span className="text-amber-300 font-bold">
            Tổng = {sdSum} | Hiệu = {sdDiff}
          </span>
          <div className="flex items-center gap-4 text-sm font-bold">
            <span className="text-blue-300">Số lớn: <strong>{sdBig}</strong></span>
            <span className="text-emerald-300">Số bé: <strong>{sdSmall}</strong></span>
          </div>
        </div>

        {/* Diagram Bars */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4 font-mono">
          {/* Big number bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-blue-300 font-bold">
              <span>Số lớn:</span>
              <span>{sdBig}</span>
            </div>
            <div className="relative flex h-10 rounded-xl overflow-hidden bg-slate-800 border border-blue-500/40">
              <div
                className="bg-blue-600 flex items-center justify-center font-bold text-white text-xs transition-all duration-150"
                style={{ width: `${sdSum > 0 ? (sdSmall / sdSum) * 100 : 50}%` }}
              >
                Phần bằng số bé ({sdSmall})
              </div>
              <div
                className="bg-amber-500 flex items-center justify-center font-bold text-slate-950 text-xs transition-all duration-150 border-l-2 border-dashed border-white"
                style={{ width: `${sdSum > 0 ? (sdDiff / sdSum) * 100 : 50}%` }}
              >
                Hiệu ({sdDiff})
              </div>
            </div>
          </div>

          {/* Small number bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-emerald-300 font-bold">
              <span>Số bé:</span>
              <span>{sdSmall}</span>
            </div>
            <div className="flex h-10 rounded-xl overflow-hidden bg-slate-800 border border-emerald-500/40">
              <div
                className="bg-emerald-600 flex items-center justify-center font-bold text-white text-xs transition-all duration-150"
                style={{ width: `${sdSum > 0 ? (sdSmall / sdSum) * 100 : 50}%` }}
              >
                {sdSmall}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-amber-50/70 via-white to-yellow-50/70 rounded-2xl p-5 border-2 border-amber-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-amber-100">
          <div className="flex items-center gap-2 text-amber-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            2 Cách giải chuẩn Sư phạm Lớp 4
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-amber-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <p>
            "Tổng của hai số bằng <strong>{sdSum}</strong>. Hiệu của hai số đó bằng <strong>{sdDiff}</strong>. Tìm hai số đó."
          </p>
        </div>

        {/* Step-by-step solution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-sans leading-relaxed text-slate-800">
          {/* Method 1 */}
          <div className="bg-white p-4.5 rounded-2xl border border-blue-200 space-y-2.5 shadow-2xs">
            <span className="font-bold text-blue-900 uppercase text-xs block pb-1 border-b border-blue-100">
              📖 CÁCH 1: TÌM SỐ LỚN TRƯỚC
            </span>
            <p className="text-slate-700">• Hai lần số lớn là: {sdSum} + {sdDiff} = {sdSum + sdDiff}</p>
            <div>
              <p className="font-bold text-slate-900">• Số lớn là:</p>
              <p className="ml-3 font-mono font-bold text-blue-800 text-sm">
                ({sdSum} + {sdDiff}) : 2 = <strong>{sdBig}</strong>
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-900">• Số bé là:</p>
              <p className="ml-3 font-mono font-bold text-emerald-800 text-sm">
                {sdBig} - {sdDiff} = <strong>{sdSmall}</strong>
              </p>
              <p className="text-xs text-slate-500 ml-3">(Hoặc: {sdSum} - {sdBig} = {sdSmall})</p>
            </div>
            <p className="font-bold text-slate-900 pt-2 border-t border-slate-100 text-sm">
              Đáp số: Số lớn: <strong>{sdBig}</strong>; Số bé: <strong>{sdSmall}</strong>
            </p>
          </div>

          {/* Method 2 */}
          <div className="bg-white p-4.5 rounded-2xl border border-emerald-200 space-y-2.5 shadow-2xs">
            <span className="font-bold text-emerald-900 uppercase text-xs block pb-1 border-b border-emerald-100">
              📖 CÁCH 2: TÌM SỐ BÉ TRƯỚC
            </span>
            <p className="text-slate-700">• Hai lần số bé là: {sdSum} - {sdDiff} = {sdSum - sdDiff}</p>
            <div>
              <p className="font-bold text-slate-900">• Số bé là:</p>
              <p className="ml-3 font-mono font-bold text-emerald-800 text-sm">
                ({sdSum} - {sdDiff}) : 2 = <strong>{sdSmall}</strong>
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-900">• Số lớn là:</p>
              <p className="ml-3 font-mono font-bold text-blue-800 text-sm">
                {sdSmall} + {sdDiff} = <strong>{sdBig}</strong>
              </p>
              <p className="text-xs text-slate-500 ml-3">(Hoặc: {sdSum} - {sdSmall} = {sdBig})</p>
            </div>
            <p className="font-bold text-slate-900 pt-2 border-t border-slate-100 text-sm">
              Đáp số: Số lớn: <strong>{sdBig}</strong>; Số bé: <strong>{sdSmall}</strong>
            </p>
          </div>
        </div>

        {/* Verification */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2 text-slate-700 font-mono">
          <span>✓ Thử lại Tổng: {sdBig} + {sdSmall} = {sdBig + sdSmall} (Đúng bằng {sdSum})</span>
          <span>✓ Thử lại Hiệu: {sdBig} - {sdSmall} = {sdBig - sdSmall} (Đúng bằng {sdDiff})</span>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Tổng của hai số là ${sdSum}, hiệu của hai số đó là ${sdDiff}. Tìm hai số đó bằng hai cách khác nhau.`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
