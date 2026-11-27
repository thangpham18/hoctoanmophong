import React, { useState } from 'react';
import { Sparkles, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';

interface DecimalFractionVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const DecimalFractionVisualizer: React.FC<DecimalFractionVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [gridSize, setGridSize] = useState<10 | 100>(100);
  const [activeBoxes, setActiveBoxes] = useState<number>(35);

  // Custom fraction to convert to decimal fraction
  const [customNum, setCustomNum] = useState<number>(3);
  const [customDenom, setCustomDenom] = useState<number>(4);

  // Conversion of custom fraction
  // Find multiplier to make denom 10, 100, 1000
  let targetPower = 10;
  let multiplier = 0;
  if (10 % customDenom === 0) {
    targetPower = 10;
    multiplier = 10 / customDenom;
  } else if (100 % customDenom === 0) {
    targetPower = 100;
    multiplier = 100 / customDenom;
  } else if (1000 % customDenom === 0) {
    targetPower = 1000;
    multiplier = 1000 / customDenom;
  }

  const decFracNum = customNum * multiplier;
  const decVal = (customNum / customDenom).toFixed(3);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            ✨
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>PHÂN SỐ THẬP PHÂN & LƯỚI Ô VUÔNG (TOÁN LỚP 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                Mẫu 10, 100, 1000 & Phần Trăm
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Tương tác lưới 10 ô (phần mười) và lưới 100 ô (phần trăm), chuyển đổi phân số thường thành phân số thập phân.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setGridSize(10);
              setActiveBoxes((prev) => Math.min(10, Math.round(prev / 10)));
            }}
            className={`px-3 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
              gridSize === 10
                ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Lưới 10 ô (Phần mười)
          </button>
          <button
            onClick={() => {
              setGridSize(100);
              setActiveBoxes((prev) => Math.min(100, prev * 10));
            }}
            className={`px-3 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
              gridSize === 100
                ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Lưới 100 ô (Phần trăm)
          </button>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-cyan-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-cyan-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ PHÂN SỐ THẬP PHÂN</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-cyan-900 block">① Khái niệm:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Các phân số có mẫu số là <strong>10; 100; 1000; ...</strong> được gọi là các <strong>phân số thập phân</strong>.
            </p>
            <div className="font-mono text-cyan-800 bg-cyan-50 p-1.5 rounded font-bold text-center flex items-center justify-center gap-3">
              <MathFraction num="1" den="10" />
              <span>;</span>
              <MathFraction num="3" den="100" />
              <span>;</span>
              <MathFraction num="25" den="1000" />
            </div>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-blue-900 block">② Cách chuyển đổi:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Muốn chuyển một phân số thành phân số thập phân, ta nhân hoặc chia cả tử và mẫu với một số thích hợp để được mẫu số là 10, 100, 1000...
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-indigo-900 block">③ Sang số thập phân & phần trăm:</span>
            <div className="text-slate-700 leading-relaxed text-xs space-y-1">
              <div className="flex items-center gap-1 flex-wrap">
                <MathFraction num="a" den="10" />
                <span>= 0,a ;</span>
                <MathFraction num="a" den="100" />
                <span>= 0,0a ;</span>
                <MathFraction num="ab" den="100" />
                <span>= 0,ab = ab%</span>
              </div>
              <p>Mẫu có bao nhiêu chữ số 0 thì phần thập phân có bấy nhiêu chữ số.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-cyan-600" /> NHẬP / GÕ TRỰC TIẾP THÔNG SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Nhập trực tiếp số ô tô màu hoặc nhập phân số để đổi
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Box count input */}
          <div className="bg-white p-3.5 rounded-xl border border-cyan-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-cyan-900">
                Số ô đã tô màu trên lưới {gridSize} ô:
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max={gridSize}
                  value={activeBoxes}
                  onChange={(e) => setActiveBoxes(Math.min(gridSize, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-center font-mono font-black text-base text-cyan-800 bg-cyan-50 border border-cyan-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
                />
                <span className="text-xs text-slate-500 font-bold">/ {gridSize}</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max={gridSize}
              value={activeBoxes}
              onChange={(e) => setActiveBoxes(Number(e.target.value))}
              className="w-full h-2 bg-cyan-100 rounded-lg cursor-pointer accent-cyan-600"
            />
          </div>

          {/* Custom fraction converter input */}
          <div className="bg-white p-3.5 rounded-xl border border-blue-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-blue-900">
                Gõ phân số bất kỳ để chuyển thành phân số thập phân:
              </label>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={customNum}
                  onChange={(e) => setCustomNum(Math.max(1, Number(e.target.value) || 1))}
                  className="w-14 px-2 py-1 text-center font-mono font-black text-sm text-blue-800 bg-blue-50 border border-blue-300 rounded-lg"
                  title="Tử số"
                />
                <div className="w-10 h-0.5 bg-slate-400 my-1 rounded-full" />
                <input
                  type="number"
                  min="2"
                  max="100"
                  value={customDenom}
                  onChange={(e) => setCustomDenom(Math.max(2, Number(e.target.value) || 2))}
                  className="w-14 px-2 py-1 text-center font-mono font-black text-sm text-blue-800 bg-blue-50 border border-blue-300 rounded-lg"
                  title="Mẫu số"
                />
              </div>

              {multiplier > 0 ? (
                <div className="text-xs text-emerald-700 font-bold flex items-center gap-1.5 flex-wrap">
                  <span>➔</span>
                  <MathFraction num={decFracNum} den={targetPower} />
                  <span>= {decVal}</span>
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic">
                  (Mẫu {customDenom} đổi sang {decVal})
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN LƯỚI Ô VUÔNG */}
      <div className="bg-cyan-950 text-white rounded-2xl p-5 space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <span className="text-cyan-300 font-bold">
            Số ô đã tô: <strong className="text-xl text-yellow-300">{activeBoxes}</strong> / {gridSize} ô
          </span>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <span>Phân số thập phân:</span>
              <strong className="text-cyan-200 inline-flex items-center">
                <MathFraction num={activeBoxes} den={gridSize} />
              </strong>
            </div>
            <span>Số thập phân: <strong className="text-emerald-300">{(activeBoxes / gridSize).toFixed(gridSize === 10 ? 1 : 2)}</strong></span>
            <span>Tỉ số %: <strong className="text-yellow-300">{((activeBoxes / gridSize) * 100).toFixed(0)}%</strong></span>
          </div>
        </div>

        {/* The interactive grid */}
        <div className="bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-4 flex justify-center">
          {gridSize === 10 ? (
            <div className="flex w-full max-w-lg h-14 rounded-xl overflow-hidden border-2 border-cyan-400 shadow-md">
              {Array.from({ length: 10 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveBoxes(i + 1)}
                  className={`flex-1 border-r border-cyan-300 last:border-r-0 flex items-center justify-center font-mono font-bold text-xs transition cursor-pointer ${
                    i < activeBoxes ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-cyan-900/50'
                  }`}
                  title={`Ô số ${i + 1} = 1/10 = 0.1`}
                >
                  0.1
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-10 gap-1 w-full max-w-sm aspect-square p-2 bg-slate-950 rounded-xl border border-cyan-500/40">
              {Array.from({ length: 100 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveBoxes(i + 1)}
                  className={`rounded-sm transition cursor-pointer ${
                    i < activeBoxes
                      ? 'bg-cyan-400 hover:bg-cyan-300 shadow-xs'
                      : 'bg-slate-800/80 hover:bg-slate-700'
                  }`}
                  title={`Ô số ${i + 1} = 1/100 = 0.01`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-cyan-50/70 via-white to-blue-50/70 rounded-2xl p-5 border-2 border-cyan-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-100">
          <div className="flex items-center gap-2 text-cyan-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-800">
            Toán lớp 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-cyan-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-cyan-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <div className="space-y-1">
            <p>
              "Một hình vuông lớn được chia thành <strong>{gridSize} ô vuông bằng nhau</strong>. Người ta đã tô màu vào <strong>{activeBoxes} ô</strong>.
            </p>
            <p>a) Viết phân số thập phân, số thập phân và tỉ số phần trăm chỉ phần đã tô màu.</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>b) Chuyển đổi phân số</span>
              <MathFraction num={customNum} den={customDenom} />
              <span>thành phân số thập phân và viết dưới dạng số thập phân."</span>
            </div>
          </div>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-cyan-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {/* Part A */}
          <div className="space-y-2">
            <p className="font-bold text-slate-900">• Phần a) Biểu diễn phần ô vuông đã tô màu ({activeBoxes} ô trên tổng số {gridSize} ô):</p>
            <div className="ml-4 space-y-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>- <strong>Phân số thập phân</strong> là:</span>
                <span className="font-mono font-bold text-cyan-800 text-sm inline-flex items-center">
                  <MathFraction num={activeBoxes} den={gridSize} />
                </span>
                <span>(đơn vị).</span>
              </div>
              <p>
                - <strong>Số thập phân</strong>: Vì mẫu số là {gridSize} (có {gridSize === 10 ? '1' : '2'} chữ số 0) nên phần thập phân có {gridSize === 10 ? '1' : '2'} chữ số: <span className="font-mono font-bold text-blue-800 text-sm">{(activeBoxes / gridSize).toFixed(gridSize === 10 ? 1 : 2)}</span>.
              </p>
              <p>
                - <strong>Tỉ số phần trăm</strong>: <span className="font-mono font-bold text-emerald-800 text-sm">{((activeBoxes / gridSize) * 100).toFixed(0)}%</span>.
              </p>
            </div>
          </div>

          {/* Part B */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
              <span>• Phần b) Chuyển phân số</span>
              <MathFraction num={customNum} den={customDenom} />
              <span>thành phân số thập phân:</span>
            </div>
            {multiplier > 0 ? (
              <div className="ml-4 space-y-2">
                <p className="text-slate-700">
                  Ta nhận thấy: {targetPower} chia hết cho {customDenom} ({targetPower} : {customDenom} = {multiplier}).<br />
                  Do đó, nhân cả tử số và mẫu số của phân số với <strong>{multiplier}</strong>:
                </p>
                <div className="font-mono font-bold text-cyan-900 text-sm ml-4 p-3 bg-cyan-50/80 rounded-xl border border-cyan-200 flex items-center gap-2 flex-wrap">
                  <MathFraction num={customNum} den={customDenom} />
                  <span>=</span>
                  <MathFraction num={`${customNum} × ${multiplier}`} den={`${customDenom} × ${multiplier}`} />
                  <span>=</span>
                  <strong className="text-cyan-950 text-base">
                    <MathFraction num={decFracNum} den={targetPower} />
                  </strong>
                </div>
                <p className="text-slate-700">
                  Viết dưới dạng số thập phân:
                </p>
                <div className="font-mono font-bold text-blue-900 text-sm ml-4 flex items-center gap-2">
                  <MathFraction num={decFracNum} den={targetPower} />
                  <span>=</span>
                  <strong className="text-base text-blue-950">{decVal}</strong>
                </div>
              </div>
            ) : (
              <div className="ml-4 space-y-1">
                <p className="text-slate-700">
                  Thực hiện phép chia tử số cho mẫu số: {customNum} : {customDenom} = <strong>{decVal}</strong>
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <div className="flex items-center gap-2 flex-wrap">
              <span>Đáp số: a)</span>
              <MathFraction num={activeBoxes} den={gridSize} />
              <span>= {(activeBoxes / gridSize).toFixed(gridSize === 10 ? 1 : 2)} = {((activeBoxes / gridSize) * 100).toFixed(0)}%;</span>
              <span>b) <strong>{decVal}</strong></span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Viết phân số thập phân ${activeBoxes}/${gridSize} thành số thập phân và chuyển phân số ${customNum}/${customDenom} thành phân số thập phân.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
