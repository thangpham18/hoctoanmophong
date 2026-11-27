import React, { useState } from 'react';
import { Percent, BookOpen, CheckCircle2, Brain, Compass, Eye, EyeOff, Sparkles, Layers } from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';
import { getExactFraction, formatExactQuotientString } from '../../utils/exactMath';

interface RatioVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const RatioVisualizer: React.FC<RatioVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [ratioType, setRatioType] = useState<'sum' | 'diff'>('sum');
  const [partsSmall, setPartsSmall] = useState<number>(2);
  const [partsBig, setPartsBig] = useState<number>(5);
  const [ratioAmount, setRatioAmount] = useState<number>(140);
  const [showValues, setShowValues] = useState<boolean>(true);

  // Calculations
  const totalParts = partsSmall + partsBig;
  const diffParts = Math.max(1, Math.abs(partsBig - partsSmall));
  const activeDivParts = ratioType === 'sum' ? totalParts : diffParts;

  // Exact fractions (never round non-terminating fractions like 4:6=2/3 to 0.67!)
  const onePartFrac = getExactFraction(ratioAmount, activeDivParts);
  const valSmallFrac = getExactFraction(ratioAmount * partsSmall, activeDivParts);
  const valBigFrac = getExactFraction(ratioAmount * partsBig, activeDivParts);

  const onePartText = formatExactQuotientString(onePartFrac.num, onePartFrac.den);
  const valSmallText = formatExactQuotientString(valSmallFrac.num, valSmallFrac.den);
  const valBigText = formatExactQuotientString(valBigFrac.num, valBigFrac.den);

  const onePartVal =
    ratioType === 'sum'
      ? totalParts > 0 ? ratioAmount / totalParts : 0
      : diffParts > 0 ? ratioAmount / diffParts : 0;

  const valSmall = partsSmall * onePartVal;
  const valBig = partsBig * onePartVal;

  // Percentage width of small number relative to big number
  const smallPercent = partsBig > 0 ? (partsSmall / partsBig) * 100 : 40;
  const diffPercent = partsBig > 0 ? (diffParts / partsBig) * 100 : 60;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            📊
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>TỔNG - TỈ & HIỆU - TỈ (TOÁN LỚP 4)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800">
                Sơ Đồ Đoạn Thẳng SGK Chuẩn Sư Phạm
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Biểu diễn trực quan bằng sơ đồ đoạn thẳng có dấu móc thể hiện tổng các phần bằng nhau của hai số.
            </p>
          </div>
        </div>

        {/* Mode switch */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRatioType('sum')}
            className={`px-3.5 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
              ratioType === 'sum'
                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            1. Bài toán Tổng - Tỉ
          </button>
          <button
            onClick={() => setRatioType('diff')}
            className={`px-3.5 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
              ratioType === 'diff'
                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            2. Bài toán Hiệu - Tỉ
          </button>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC 4 BƯỚC */}
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 border-2 border-violet-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-violet-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-violet-700" />
          <span>4 BƯỚC GIẢI CHUẨN BÀI TOÁN {ratioType === 'sum' ? 'TỔNG - TỈ' : 'HIỆU - TỈ'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-violet-200 space-y-1">
            <span className="font-bold text-violet-900 block">Bước 1: Vẽ sơ đồ đoạn thẳng</span>
            <p className="text-slate-600 text-xs">
              Vẽ đoạn thẳng số bé gồm {partsSmall} phần bằng nhau, số lớn gồm {partsBig} phần như thế; có dấu móc gom tổng/hiệu.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-violet-200 space-y-1">
            <span className="font-bold text-indigo-900 block">
              Bước 2: {ratioType === 'sum' ? 'Tổng số phần bằng nhau' : 'Hiệu số phần bằng nhau'}
            </span>
            <p className="font-mono text-indigo-900 bg-indigo-50 p-1 rounded font-bold text-center">
              {ratioType === 'sum' ? `${partsSmall} + ${partsBig} = ${totalParts} (phần)` : `${partsBig} - ${partsSmall} = ${diffParts} (phần)`}
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-violet-200 space-y-1">
            <span className="font-bold text-emerald-900 block">Bước 3: Giá trị 1 phần</span>
            <p className="font-mono text-emerald-900 bg-emerald-50 p-1 rounded font-bold text-center">
              {ratioAmount} : {ratioType === 'sum' ? totalParts : diffParts} = {onePartText}
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-violet-200 space-y-1">
            <span className="font-bold text-amber-900 block">Bước 4: Tìm hai số</span>
            <p className="text-slate-600 text-xs">
              Số bé = Giá trị 1 phần × {partsSmall}<br />
              Số lớn = {ratioType === 'sum' ? 'Tổng - Số bé' : 'Số bé + Hiệu'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-violet-600" /> NHẬP TỈ SỐ VÀ {ratioType === 'sum' ? 'TỔNG HAI SỐ' : 'HIỆU HAI SỐ'}:
          </span>
          <button
            onClick={() => setShowValues(!showValues)}
            className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-300 hover:bg-violet-50 text-slate-700 hover:text-violet-800 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs"
          >
            {showValues ? <Eye className="w-3.5 h-3.5 text-violet-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
            <span>{showValues ? 'Đang hiện kết quả trên sơ đồ' : 'Ẩn kết quả (Chế độ SGK dấu ?)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Small parts */}
          <div className="bg-white p-3.5 rounded-xl border border-blue-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-blue-900">Số phần số bé (Tử số):</label>
              <input
                type="number"
                min="1"
                max="12"
                value={partsSmall}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(12, Number(e.target.value) || 1));
                  setPartsSmall(val);
                  if (val >= partsBig) setPartsBig(val + 1);
                }}
                className="w-16 px-2 py-1 text-center font-mono font-black text-base text-blue-800 bg-blue-50 border border-blue-300 rounded-lg"
              />
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={partsSmall}
              onChange={(e) => {
                const val = Number(e.target.value);
                setPartsSmall(val);
                if (val >= partsBig) setPartsBig(val + 1);
              }}
              className="w-full h-2 bg-blue-100 rounded-lg cursor-pointer accent-blue-600"
            />
          </div>

          {/* Big parts */}
          <div className="bg-white p-3.5 rounded-xl border border-purple-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-purple-900">Số phần số lớn (Mẫu số):</label>
              <input
                type="number"
                min={partsSmall + 1}
                max="15"
                value={partsBig}
                onChange={(e) => setPartsBig(Math.max(partsSmall + 1, Math.min(15, Number(e.target.value) || (partsSmall + 1))))}
                className="w-16 px-2 py-1 text-center font-mono font-black text-base text-purple-800 bg-purple-50 border border-purple-300 rounded-lg"
              />
            </div>
            <input
              type="range"
              min={partsSmall + 1}
              max="15"
              value={partsBig}
              onChange={(e) => setPartsBig(Number(e.target.value))}
              className="w-full h-2 bg-purple-100 rounded-lg cursor-pointer accent-purple-600"
            />
          </div>

          {/* Amount input */}
          <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-indigo-900">
                {ratioType === 'sum' ? 'Tổng của hai số:' : 'Hiệu của hai số:'}
              </label>
              <input
                type="number"
                min="1"
                max="10000"
                value={ratioAmount}
                onChange={(e) => setRatioAmount(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 px-2 py-1 text-center font-mono font-black text-base text-indigo-800 bg-indigo-50 border-2 border-indigo-300 rounded-lg"
              />
            </div>
            <input
              type="range"
              min="10"
              max="500"
              step="5"
              value={ratioAmount}
              onChange={(e) => setRatioAmount(Number(e.target.value))}
              className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* 4. SƠ ĐỒ ĐOẠN THẲNG CHUẨN SƯ PHẠM VỚI DẤU MÓC TỔNG / HIỆU */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-black uppercase text-red-600 tracking-wider">
              TA CÓ SƠ ĐỒ ĐOẠN THẲNG:
            </h4>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800">
              {ratioType === 'sum' ? 'Bài toán Tổng - Tỉ' : 'Bài toán Hiệu - Tỉ'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold">
            <div className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700">
              <span>Tỉ số:</span>
              <MathFraction num={partsSmall} den={partsBig} />
            </div>
            <div className="bg-indigo-50 text-indigo-900 border border-indigo-200 px-2.5 py-1 rounded-lg">
              {ratioType === 'sum' ? `Tổng = ${ratioAmount}` : `Hiệu = ${ratioAmount}`}
            </div>
            <div className="bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg">
              1 phần = <strong className="text-amber-700">{Number.isInteger(onePartVal) ? onePartVal : onePartVal.toFixed(1)}</strong>
            </div>
          </div>
        </div>

        {/* VÙNG VẼ SƠ ĐỒ ĐOẠN THẲNG KÈM DẤU MÓC ÔM BÊN PHẢI CHUẨN SGK */}
        <div className="p-6 bg-slate-50/90 rounded-2xl border border-slate-200/90 overflow-x-auto print:overflow-visible">
          <div className="w-full min-w-[580px] py-2">
            
            {/* Flex Layout: Cột vẽ các đoạn thẳng bên trái + Cột Dấu Móc Tổng bên phải */}
            <div className="flex items-center gap-3">
              
              {/* CỘT TRÁI: HAI ĐOẠN THẲNG SỐ BÉ & SỐ LỚN */}
              <div className="flex-1 space-y-10 relative">

                {/* TẦNG 1: SỐ BÉ */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span className="text-blue-950 font-black text-sm flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                      Số bé:
                    </span>
                    <span className="text-blue-900 font-mono text-xs">
                      [Chia làm <strong className="text-blue-700 font-black">{partsSmall}</strong> phần bằng nhau]
                    </span>
                  </div>

                  {/* Trục đoạn thẳng Số bé */}
                  <div className="relative pt-1 pb-6">
                    <div style={{ width: `${smallPercent}%` }} className="relative">
                      <div className="h-6 flex items-center relative">
                        {/* Vạch chặn đầu trái */}
                        <div className="w-1.5 h-6 bg-blue-950 rounded-xs z-10 shrink-0" />

                        {/* Các đoạn phần bằng nhau */}
                        {Array.from({ length: partsSmall }).map((_, idx) => (
                          <div
                            key={`sm-seg-${idx}`}
                            className="flex-1 h-2 bg-blue-600 border-y border-blue-700 relative flex items-center justify-center"
                          >
                            {/* Nhãn giá trị 1 phần */}
                            {showValues && (
                              <span className="text-xs font-mono font-bold text-blue-100 select-none">
                                {onePartText}
                              </span>
                            )}
                            {/* Vạch chia đứng giữa các phần */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-950 rounded-xs z-10" />
                          </div>
                        ))}
                      </div>

                      {/* Ngoặc nét đứt Số bé bên dưới */}
                      <div className="w-full flex flex-col items-center mt-1">
                        <div className="w-full border-b-2 border-x-2 border-blue-500 rounded-b-xl h-3.5 border-dashed" />
                        <span className="text-xs font-black text-blue-700 mt-1 flex items-center gap-1">
                          <span>Số bé: </span>
                          {showValues ? (
                            <strong className="text-blue-900 font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              {valSmallText}
                            </strong>
                          ) : (
                            <strong className="text-blue-800 text-sm">?</strong>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ĐƯỜNG GIÓNG THẲNG ĐỨNG NÉT ĐỨT */}
                <div className="relative h-0">
                  <div
                    style={{ left: `calc(${smallPercent}% - 2px)` }}
                    className="absolute -top-10 bottom-0 w-0 border-l-2 border-dashed border-red-500/80 z-20 pointer-events-none h-28"
                  />
                </div>

                {/* TẦNG 2: SỐ LỚN */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span className="text-purple-950 font-black text-sm flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" />
                      Số lớn:
                    </span>
                    <span className="text-purple-900 font-mono text-xs">
                      [Chia làm <strong className="text-purple-700 font-black">{partsBig}</strong> phần bằng nhau]
                    </span>
                  </div>

                  {/* Trục đoạn thẳng Số lớn */}
                  <div className="relative pt-1 pb-6">
                    <div className="w-full">
                      <div className="h-6 flex items-center relative">
                        {/* Vạch chặn đầu trái */}
                        <div className="w-1.5 h-6 bg-slate-900 rounded-xs z-10 shrink-0" />

                        {/* Các đoạn phần bằng nhau */}
                        {Array.from({ length: partsBig }).map((_, idx) => {
                          const isSameAsSmall = idx < partsSmall;
                          return (
                            <div
                              key={`bg-seg-${idx}`}
                              className={`flex-1 h-2 relative flex items-center justify-center transition-colors ${
                                isSameAsSmall
                                  ? 'bg-blue-600 border-y border-blue-700'
                                  : ratioType === 'diff'
                                  ? 'bg-amber-500 border-y border-amber-600'
                                  : 'bg-purple-600 border-y border-purple-700'
                              }`}
                            >
                              {/* Giá trị 1 phần */}
                              {showValues && (
                                <span className="text-xs font-mono font-bold text-white select-none">
                                  {onePartText}
                                </span>
                              )}
                              {/* Vạch chia đứng */}
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-slate-900 rounded-xs z-10" />
                            </div>
                          );
                        })}
                      </div>

                      {/* Ngoặc nét đứt Số lớn bên dưới */}
                      {ratioType === 'sum' ? (
                        /* Tổng - Tỉ: Ngoặc toàn bộ số lớn */
                        <div className="w-full flex flex-col items-center mt-1">
                          <div className="w-full border-b-2 border-x-2 border-purple-500 rounded-b-xl h-3.5 border-dashed" />
                          <span className="text-xs font-black text-purple-700 mt-1 flex items-center gap-1">
                            <span>Số lớn: </span>
                            {showValues ? (
                              <strong className="text-purple-900 font-mono bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                                {valBigText}
                              </strong>
                            ) : (
                              <strong className="text-purple-800 text-sm">?</strong>
                            )}
                          </span>
                        </div>
                      ) : (
                        /* Hiệu - Tỉ: 2 Ngoặc tách biệt (Phần bằng số bé + Phần hiệu nhiều hơn) */
                        <div className="w-full flex mt-1">
                          {/* Ngoặc phần bằng số bé */}
                          <div style={{ width: `${smallPercent}%` }} className="flex flex-col items-center px-0.5">
                            <div className="w-full border-b-2 border-x-2 border-blue-400 rounded-b-xl h-3.5 border-dashed" />
                            <span className="text-xs font-bold text-blue-700 mt-1">
                              Phần bằng Số bé ({partsSmall} phần)
                            </span>
                          </div>

                          {/* Ngoặc phần hiệu nhiều hơn */}
                          <div style={{ width: `${diffPercent}%` }} className="flex flex-col items-center px-0.5">
                            <div className="w-full border-b-2 border-x-2 border-amber-500 rounded-b-xl h-3.5 border-dashed" />
                            <span className="text-xs font-black text-amber-800 mt-1 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                              <span>Hiệu: <strong>{ratioAmount}</strong> ({diffParts} phần)</span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* CỘT PHẢI: DẤU MÓC ÔM TỔNG HAI SỐ (ĐỐI VỚI BÀI TOÁN TỔNG - TỈ) */}
              {ratioType === 'sum' && (
                <div className="flex items-center shrink-0 pl-2">
                  {/* Dấu móc nhọn SVG chuẩn */}
                  <svg width="36" height="150" viewBox="0 0 36 150" className="overflow-visible select-none shrink-0">
                    <path
                      d="M 6 12 C 18 12, 18 64, 30 75 C 18 86, 18 138, 6 138"
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Khung nhãn Tổng 2 số và tổng số phần */}
                  <div className="bg-gradient-to-br from-violet-50 to-purple-100 border-2 border-violet-400 p-3 rounded-2xl shadow-sm text-left space-y-1 shrink-0 ml-1">
                    <div className="flex items-center gap-1 text-violet-950 font-black text-sm">
                      <span className="text-base">🌟</span>
                      <span>Tổng: <strong className="text-violet-900 font-mono text-base">{ratioAmount}</strong></span>
                    </div>
                    <div className="text-xs font-bold text-purple-900">
                      [{partsSmall} + {partsBig} = <span className="text-violet-700 font-black text-xs">{totalParts} phần</span> bằng nhau]
                    </div>
                    {showValues && (
                      <div className="text-xs font-mono text-emerald-800 font-bold bg-white/80 px-2 py-0.5 rounded-md border border-violet-200">
                        1 phần = {ratioAmount} : {totalParts} = {Number.isInteger(onePartVal) ? onePartVal : onePartVal.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-violet-50/70 via-white to-purple-50/70 rounded-2xl p-5 border-2 border-violet-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-violet-100">
          <div className="flex items-center gap-2 text-violet-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-violet-100 text-violet-800">
            Dạng {ratioType === 'sum' ? 'Tổng - Tỉ' : 'Hiệu - Tỉ'}
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-violet-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-violet-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {ratioType === 'sum' ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tổng của hai số là <strong>{ratioAmount}</strong>. Tỉ số của hai số đó là</span>
              <MathFraction num={partsSmall} den={partsBig} />.
              <span>Tìm hai số đó."</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Hiệu của hai số là <strong>{ratioAmount}</strong>. Tỉ số của hai số đó là</span>
              <MathFraction num={partsSmall} den={partsBig} />.
              <span>Tìm hai số đó."</span>
            </div>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-violet-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-900">
              • Bước 1: Theo bài ra ta có sơ đồ đoạn thẳng:
            </p>
            <p className="ml-4 text-slate-700">
              Số bé: gồm {partsSmall} phần bằng nhau.<br />
              Số lớn: gồm {partsBig} phần bằng nhau như thế.
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-900">
              • Bước 2: Tìm {ratioType === 'sum' ? 'tổng số phần bằng nhau' : 'hiệu số phần bằng nhau'}:
            </p>
            <p className="ml-4 text-slate-700">
              Theo sơ đồ, {ratioType === 'sum' ? 'tổng số phần bằng nhau là' : 'hiệu số phần bằng nhau là'}:
            </p>
            <p className="ml-4 font-mono font-bold text-violet-800 text-sm">
              {ratioType === 'sum' ? `${partsSmall} + ${partsBig} = ${totalParts} (phần)` : `${partsBig} - ${partsSmall} = ${diffParts} (phần)`}
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-900">
              • Bước 3 & 4: Tìm số bé và số lớn:
            </p>
            <p className="ml-4 text-slate-700">Số bé là:</p>
            <p className="ml-4 font-mono font-bold text-blue-800 text-sm">
              {ratioAmount} : {ratioType === 'sum' ? totalParts : diffParts} × {partsSmall} = <strong>{valSmallText}</strong>
            </p>
            <p className="ml-4 text-slate-700 pt-1">Số lớn là:</p>
            <p className="ml-4 font-mono font-bold text-purple-800 text-sm">
              {ratioType === 'sum'
                ? `${ratioAmount} - ${valSmallText} = ${valBigText}`
                : `${valSmallText} + ${ratioAmount} = ${valBigText}`}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>
              Đáp số: Số bé: <strong>{valSmallText}</strong>; Số lớn: <strong>{valBigText}</strong>
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                ratioType === 'sum'
                  ? `Tổng của hai số là ${ratioAmount}, tỉ số của hai số là ${partsSmall}/${partsBig}. Tìm hai số đó.`
                  : `Hiệu của hai số là ${ratioAmount}, tỉ số của hai số là ${partsSmall}/${partsBig}. Tìm hai số đó.`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
