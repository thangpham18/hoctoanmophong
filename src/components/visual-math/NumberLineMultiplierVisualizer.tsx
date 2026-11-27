import React, { useState } from 'react';
import {
  GitCommit,
  BookOpen,
  Brain,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Scale,
  Sparkles,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface NumberLineMultiplierVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type ConceptMode = 'multiply' | 'divide' | 'compareTimes' | 'unitFraction';

export const NumberLineMultiplierVisualizer: React.FC<NumberLineMultiplierVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [mode, setMode] = useState<ConceptMode>('multiply');

  // Input numbers
  const [numA, setNumA] = useState<number>(6);
  const [factorK, setFactorK] = useState<number>(4);
  const [numBig, setNumBig] = useState<number>(30);
  const [numSmall, setNumSmall] = useState<number>(5);

  // Calculations
  const multResult = numA * factorK;
  const divResult = factorK > 0 ? numA / factorK : 0;
  const compareResult = numSmall > 0 ? numBig / numSmall : 0;
  const unitFractionResult = factorK > 0 ? numA / factorK : 0;

  // Max scale for Number Line SVG
  const maxLineVal = Math.max(
    20,
    mode === 'multiply' ? multResult : mode === 'compareTimes' ? numBig : numA
  ) * 1.2;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn dạng */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-amber-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-wider">
              Lớp 3 & Lớp 4 - Tia số & Phép gấp / giảm
            </span>
            <span className="text-xs text-slate-500 font-medium">Bản chất tia số & phép nhân chia</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <GitCommit className="w-6 h-6 text-amber-600" />
            Mô Hình Tia Số: Gấp, Giảm & So Sánh Số Lần
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setMode('multiply')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              mode === 'multiply'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Gấp lên nhiều lần
          </button>
          <button
            onClick={() => setMode('divide')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              mode === 'divide'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" /> Giảm đi nhiều lần
          </button>
          <button
            onClick={() => setMode('compareTimes')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              mode === 'compareTimes'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> Số lớn gấp mấy lần số bé
          </button>
          <button
            onClick={() => setMode('unitFraction')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              mode === 'unitFraction'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Tìm 1 trong các phần bằng nhau
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-amber-50/80 via-white to-yellow-50/80 rounded-2xl p-4.5 border-2 border-amber-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-amber-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-amber-600" />
          <span>KIẾN THỨC & QUY TẮC CẦN NHỚ (SGK TOÁN LỚP 3 - 4)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
            <span className="font-bold text-amber-900 block">① Gấp lên nhiều lần / Giảm đi nhiều lần:</span>
            <p className="text-slate-700">
              - Muốn <strong>gấp một số lên nhiều lần</strong>, ta lấy số đó <strong>nhân với số lần</strong>.<br />
              - Muốn <strong>giảm một số đi nhiều lần</strong>, ta lấy số đó <strong>chia cho số lần</strong>.
            </p>
          </div>

          <div className="bg-white p-3 rounded-xl border border-yellow-200 space-y-1">
            <span className="font-bold text-yellow-900 block">② So sánh số lần / Tìm 1 trong các phần bằng nhau:</span>
            <p className="text-slate-700">
              - Muốn biết <strong>số lớn gấp mấy lần số bé</strong>, ta lấy <strong>số lớn chia cho số bé</strong>.<br />
              - Muốn <strong>tìm 1/k của một số</strong>, ta lấy số đó <strong>chia cho k</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CÁC SỐ LIỆU */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-amber-600" /> NHẬP / GÕ TRỰC TIẾP CÁC SỐ LIỆU:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Thay đổi số để xem bước nhảy trên tia số thay đổi lập tức
          </span>
        </div>

        {mode === 'compareTimes' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-950 flex justify-between">
                <span>Số lớn:</span>
                <span className="font-mono font-bold text-amber-600">{numBig}</span>
              </label>
              <input
                type="number"
                min="1"
                max="200"
                value={numBig}
                onChange={(e) => setNumBig(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-950 flex justify-between">
                <span>Số bé:</span>
                <span className="font-mono font-bold text-amber-600">{numSmall}</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={numSmall}
                onChange={(e) => setNumSmall(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-950 flex justify-between">
                <span>Số ban đầu (A):</span>
                <span className="font-mono font-bold text-amber-600">{numA}</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={numA}
                onChange={(e) => setNumA(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-950 flex justify-between">
                <span>Số lần {mode === 'multiply' ? 'gấp lên' : 'giảm đi'} (k):</span>
                <span className="font-mono font-bold text-amber-600">{factorK} lần</span>
              </label>
              <input
                type="number"
                min="1"
                max="12"
                value={factorK}
                onChange={(e) => setFactorK(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-amber-900 bg-amber-50/50 border border-amber-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: TIA SỐ & CÁC BƯỚC NHẢY CUNG TRÒN */}
      <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <GitCommit className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-black uppercase tracking-wider text-amber-200">
              TRỰC QUAN HÓA TRÊN TIA SỐ (CÁC BƯỚC NHẢY CUNG TRÒN)
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/30">
            {mode === 'multiply' && `${numA} × ${factorK} = ${multResult}`}
            {mode === 'divide' && `${numA} : ${factorK} = ${divResult.toFixed(2).replace(/\.00$/, '')}`}
            {mode === 'compareTimes' && `${numBig} : ${numSmall} = ${compareResult.toFixed(2).replace(/\.00$/, '')} lần`}
            {mode === 'unitFraction' && `1/${factorK} của ${numA} = ${unitFractionResult.toFixed(2).replace(/\.00$/, '')}`}
          </div>
        </div>

        {/* Number Line SVG */}
        <div className="py-4 flex justify-center">
          <svg viewBox="0 0 540 180" className="w-full max-w-2xl h-44">
            {/* Main Axis line */}
            <line x1="30" y1="130" x2="510" y2="130" stroke="#94a3b8" strokeWidth="2.5" />
            {/* Arrow Head */}
            <polygon points="510,126 522,130 510,134" fill="#94a3b8" />

            {/* Jump Arcs and Marks */}
            {(() => {
              const startX = 50;
              const usableWidth = 440;
              const scale = usableWidth / maxLineVal;

              if (mode === 'multiply') {
                return (
                  <g>
                    {/* Origin 0 */}
                    <line x1={startX} y1="124" x2={startX} y2="136" stroke="#ffffff" strokeWidth="2" />
                    <text x={startX} y="152" fill="#94a3b8" fontSize="11" textAnchor="middle">0</text>

                    {Array.from({ length: factorK }).map((_, i) => {
                      const x1 = startX + i * numA * scale;
                      const x2 = startX + (i + 1) * numA * scale;
                      const midX = (x1 + x2) / 2;
                      const arcHeight = 45;

                      return (
                        <g key={i}>
                          {/* Arc path */}
                          <path
                            d={`M ${x1} 130 Q ${midX} ${130 - arcHeight} ${x2} 130`}
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="2.5"
                          />
                          {/* Arc label */}
                          <text x={midX} y={130 - arcHeight - 4} fill="#fde047" fontSize="10" fontWeight="bold" textAnchor="middle">
                            +{numA}
                          </text>
                          {/* Tick mark */}
                          <line x1={x2} y1="124" x2={x2} y2="136" stroke="#ffffff" strokeWidth="2" />
                          <text x={x2} y="152" fill={i === factorK - 1 ? '#38bdf8' : '#e2e8f0'} fontSize="11" fontWeight={i === factorK - 1 ? 'bold' : 'normal'} textAnchor="middle">
                            {(i + 1) * numA}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              }

              if (mode === 'compareTimes') {
                const step = numSmall;
                const count = Math.min(10, Math.floor(numBig / numSmall));
                return (
                  <g>
                    <line x1={startX} y1="124" x2={startX} y2="136" stroke="#ffffff" strokeWidth="2" />
                    <text x={startX} y="152" fill="#94a3b8" fontSize="11" textAnchor="middle">0</text>

                    {Array.from({ length: count }).map((_, i) => {
                      const x1 = startX + i * step * scale;
                      const x2 = startX + (i + 1) * step * scale;
                      const midX = (x1 + x2) / 2;

                      return (
                        <g key={i}>
                          <path
                            d={`M ${x1} 130 Q ${midX} 85 ${x2} 130`}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2.5"
                          />
                          <text x={midX} y="80" fill="#7dd3fc" fontSize="10" fontWeight="bold" textAnchor="middle">
                            {step}
                          </text>
                          <line x1={x2} y1="124" x2={x2} y2="136" stroke="#ffffff" strokeWidth="2" />
                          <text x={x2} y="152" fill="#e2e8f0" fontSize="11" textAnchor="middle">
                            {(i + 1) * step}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              }

              // divide & unitFraction
              const stepVal = numA / factorK;
              return (
                <g>
                  <line x1={startX} y1="124" x2={startX} y2="136" stroke="#ffffff" strokeWidth="2" />
                  <text x={startX} y="152" fill="#94a3b8" fontSize="11" textAnchor="middle">0</text>

                  {Array.from({ length: factorK }).map((_, i) => {
                    const x1 = startX + i * stepVal * scale;
                    const x2 = startX + (i + 1) * stepVal * scale;
                    const midX = (x1 + x2) / 2;

                    return (
                      <g key={i}>
                        <rect
                          x={x1}
                          y="105"
                          width={x2 - x1}
                          height="25"
                          fill={i === 0 ? '#f59e0b' : '#334155'}
                          opacity={i === 0 ? 0.9 : 0.4}
                          stroke="#94a3b8"
                          strokeWidth="1"
                        />
                        <text x={midX} y="122" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
                          {stepVal.toFixed(1).replace(/\.0$/, '')}
                        </text>
                        <line x1={x2} y1="124" x2={x2} y2="136" stroke="#ffffff" strokeWidth="2" />
                        <text x={x2} y="152" fill="#e2e8f0" fontSize="11" textAnchor="middle">
                          {((i + 1) * stepVal).toFixed(1).replace(/\.0$/, '')}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </svg>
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
            Dạng chuẩn SGK Lớp 3 - 4
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-amber-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-amber-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {mode === 'multiply' && (
            <p>
              "Một đoạn dây dài <strong>{numA} m</strong>. Một đoạn dây khác dài <strong>gấp {factorK} lần</strong> đoạn dây đó. Hỏi đoạn dây thứ hai dài bao nhiêu mét?"
            </p>
          )}
          {mode === 'divide' && (
            <p>
              "Một sợi dây dài <strong>{numA} cm</strong>, người ta cắt bớt đi để đoạn dây mới ngắn hơn và bằng đoạn dây cũ <strong>giảm đi {factorK} lần</strong>. Hỏi độ dài đoạn dây mới là bao nhiêu xăng-ti-mét?"
            </p>
          )}
          {mode === 'compareTimes' && (
            <p>
              "Mẹ có <strong>{numBig} quả cam</strong>, con có <strong>{numSmall} quả cam</strong>. Hỏi số quả cam của mẹ <strong>gấp mấy lần</strong> số quả cam của con?"
            </p>
          )}
          {mode === 'unitFraction' && (
            <p>
              "Một lớp học có <strong>{numA} học sinh</strong>, trong đó có <strong>1/{factorK}</strong> số học sinh là học sinh xuất sắc. Hỏi lớp đó có bao nhiêu học sinh xuất sắc?"
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-amber-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {mode === 'multiply' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Đoạn dây thứ hai dài là:</p>
                <p className="ml-4 text-slate-700">Muốn gấp {numA} lên {factorK} lần, ta lấy {numA} nhân với {factorK}:</p>
                <p className="ml-4 font-mono font-bold text-amber-800 text-sm">
                  {numA} × {factorK} = <strong>{multResult}</strong> (m)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{multResult} m</strong>
                </span>
              </div>
            </div>
          )}

          {mode === 'divide' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Độ dài đoạn dây mới là:</p>
                <p className="ml-4 text-slate-700">Muốn giảm {numA} đi {factorK} lần, ta lấy {numA} chia cho {factorK}:</p>
                <p className="ml-4 font-mono font-bold text-amber-800 text-sm">
                  {numA} : {factorK} = <strong>{divResult.toFixed(2).replace(/\.00$/, '')}</strong> (cm)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{divResult.toFixed(2).replace(/\.00$/, '')} cm</strong>
                </span>
              </div>
            </div>
          )}

          {mode === 'compareTimes' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Số quả cam của mẹ gấp số quả cam của con số lần là:</p>
                <p className="ml-4 text-slate-700">Muốn tìm số lớn gấp mấy lần số bé, ta lấy số lớn chia cho số bé:</p>
                <p className="ml-4 font-mono font-bold text-amber-800 text-sm">
                  {numBig} : {numSmall} = <strong>{compareResult.toFixed(2).replace(/\.00$/, '')}</strong> (lần)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{compareResult.toFixed(2).replace(/\.00$/, '')} lần</strong>
                </span>
              </div>
            </div>
          )}

          {mode === 'unitFraction' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Số học sinh xuất sắc của lớp học đó là:</p>
                <p className="ml-4 text-slate-700">Muốn tìm 1/{factorK} của {numA}, ta lấy {numA} chia cho {factorK}:</p>
                <p className="ml-4 font-mono font-bold text-amber-800 text-sm">
                  {numA} : {factorK} = <strong>{unitFractionResult.toFixed(2).replace(/\.00$/, '')}</strong> (học sinh)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{unitFractionResult.toFixed(2).replace(/\.00$/, '')} học sinh</strong>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                mode === 'multiply'
                  ? `Một sợi dây dài ${numA}m, sợi thứ hai dài gấp ${factorK} lần. Tính độ dài sợi thứ hai.`
                  : mode === 'divide'
                  ? `Giảm ${numA} đi ${factorK} lần được bao nhiêu?`
                  : mode === 'compareTimes'
                  ? `Mẹ có ${numBig} quả cam, con có ${numSmall} quả cam. Hỏi số cam của mẹ gấp mấy lần số cam của con?`
                  : `Lớp có ${numA} học sinh, có 1/${factorK} là học sinh xuất sắc. Tính số học sinh xuất sắc.`,
                'Lớp 3'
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
