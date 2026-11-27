import React, { useState } from 'react';
import { Shapes, BookOpen, CheckCircle2, Brain, Compass, Sliders, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import { GradeLevel } from '../../types';

interface GeometryVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type ShapeType = 'rect' | 'square' | 'triangle' | 'trapezoid' | 'rhombus' | 'circle';

interface ShapeMeta {
  name: string;
  grade: string;
  perimeterFormula: string;
  areaFormula: string;
  poem?: string;
}

const SHAPES_META: Record<ShapeType, ShapeMeta> = {
  rect: {
    name: 'Hình chữ nhật',
    grade: 'Lớp 3, 4',
    perimeterFormula: 'P = (a + b) × 2 (Cùng đơn vị đo)',
    areaFormula: 'S = a × b (Cùng đơn vị đo)',
  },
  square: {
    name: 'Hình vuông',
    grade: 'Lớp 3',
    perimeterFormula: 'P = a × 4',
    areaFormula: 'S = a × a',
  },
  triangle: {
    name: 'Hình tam giác',
    grade: 'Lớp 5',
    perimeterFormula: 'P = a + b + c',
    areaFormula: 'S = (a × h) : 2 (Đáy nhân chiều cao chia 2)',
    poem: 'Muốn tính diện tích tam giác ta làm: Lấy đáy nhân với chiều cao, cùng một đơn vị đo rồi chia cho 2.',
  },
  trapezoid: {
    name: 'Hình thang',
    grade: 'Lớp 5',
    perimeterFormula: 'P = a + b + c + d',
    areaFormula: 'S = (a + b) × h : 2',
    poem: 'Muốn tính diện tích hình thang: Đáy lớn đáy nhỏ ta mang cộng vào. Thế rồi nhân với chiều cao. Chia đôi lấy nửa thế nào cũng ra!',
  },
  rhombus: {
    name: 'Hình thoi',
    grade: 'Lớp 4',
    perimeterFormula: 'P = a × 4',
    areaFormula: 'S = (m × n) : 2 (Tích hai đường chéo chia 2)',
  },
  circle: {
    name: 'Hình tròn',
    grade: 'Lớp 5',
    perimeterFormula: 'C = d × 3,14 = r × 2 × 3,14',
    areaFormula: 'S = r × r × 3,14',
  },
};

export const GeometryVisualizer: React.FC<GeometryVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [shape, setShape] = useState<ShapeType>('rect');

  // Input states (kích thước tính theo cm)
  const [dimA, setDimA] = useState<number>(12); // Length, base, diagonal 1
  const [dimB, setDimB] = useState<number>(7);  // Width, base 2, diagonal 2, side b
  const [dimC, setDimC] = useState<number>(8);  // Side c (triangle)
  const [dimH, setDimH] = useState<number>(6);  // Height (triangle, trapezoid)
  const [dimR, setDimR] = useState<number>(5);  // Radius (circle)

  const meta = SHAPES_META[shape];

  // Computations
  let perimeter = 0;
  let area = 0;
  let calculationSteps: { label: string; formula: string; result: string }[] = [];

  if (shape === 'rect') {
    perimeter = (dimA + dimB) * 2;
    area = dimA * dimB;
    calculationSteps = [
      {
        label: 'Chu vi hình chữ nhật là:',
        formula: `(${dimA} + ${dimB}) × 2 = ${dimA + dimB} × 2`,
        result: `${perimeter} cm`,
      },
      {
        label: 'Diện tích hình chữ nhật là:',
        formula: `${dimA} × ${dimB}`,
        result: `${area} cm²`,
      },
    ];
  } else if (shape === 'square') {
    perimeter = dimA * 4;
    area = dimA * dimA;
    calculationSteps = [
      {
        label: 'Chu vi hình vuông là:',
        formula: `${dimA} × 4`,
        result: `${perimeter} cm`,
      },
      {
        label: 'Diện tích hình vuông là:',
        formula: `${dimA} × ${dimA}`,
        result: `${area} cm²`,
      },
    ];
  } else if (shape === 'triangle') {
    perimeter = dimA + dimB + dimC;
    area = (dimA * dimH) / 2;
    calculationSteps = [
      {
        label: 'Chu vi hình tam giác là (P = a + b + c):',
        formula: `${dimA} + ${dimB} + ${dimC}`,
        result: `${perimeter} cm`,
      },
      {
        label: 'Diện tích hình tam giác là (S = (a × h) : 2):',
        formula: `(${dimA} × ${dimH}) : 2 = ${dimA * dimH} : 2`,
        result: `${area} cm²`,
      },
    ];
  } else if (shape === 'trapezoid') {
    area = ((dimA + dimB) * dimH) / 2;
    calculationSteps = [
      {
        label: 'Diện tích hình thang là:',
        formula: `(${dimA} + ${dimB}) × ${dimH} : 2 = ${(dimA + dimB) * dimH} : 2`,
        result: `${area} cm²`,
      },
    ];
  } else if (shape === 'rhombus') {
    area = (dimA * dimB) / 2;
    calculationSteps = [
      {
        label: 'Diện tích hình thoi là:',
        formula: `(${dimA} × ${dimB}) : 2 = ${dimA * dimB} : 2`,
        result: `${area} cm²`,
      },
    ];
  } else if (shape === 'circle') {
    perimeter = dimR * 2 * 3.14;
    area = dimR * dimR * 3.14;
    calculationSteps = [
      {
        label: 'Chu vi hình tròn là:',
        formula: `${dimR} × 2 × 3,14`,
        result: `${perimeter.toFixed(2)} cm`,
      },
      {
        label: 'Diện tích hình tròn là:',
        formula: `${dimR} × ${dimR} × 3,14`,
        result: `${area.toFixed(2)} cm²`,
      },
    ];
  }

  // Quick preset handlers
  const handlePreset = (preset: 'small' | 'medium' | 'large' | 'tall' | 'wide') => {
    if (shape === 'rect') {
      if (preset === 'small') { setDimA(6); setDimB(4); }
      else if (preset === 'medium') { setDimA(12); setDimB(7); }
      else if (preset === 'large') { setDimA(24); setDimB(15); }
      else if (preset === 'tall') { setDimA(6); setDimB(18); }
      else if (preset === 'wide') { setDimA(20); setDimB(5); }
    } else if (shape === 'square') {
      if (preset === 'small') setDimA(4);
      else if (preset === 'medium') setDimA(8);
      else if (preset === 'large') setDimA(16);
      else if (preset === 'tall' || preset === 'wide') setDimA(12);
    } else if (shape === 'triangle') {
      if (preset === 'small') { setDimA(6); setDimB(5); setDimC(5); setDimH(4); }
      else if (preset === 'medium') { setDimA(12); setDimB(10); setDimC(10); setDimH(8); }
      else if (preset === 'large') { setDimA(20); setDimB(16); setDimC(16); setDimH(14); }
      else if (preset === 'tall') { setDimA(8); setDimB(15); setDimC(15); setDimH(14); }
      else if (preset === 'wide') { setDimA(22); setDimB(13); setDimC(13); setDimH(6); }
    } else if (shape === 'trapezoid') {
      if (preset === 'small') { setDimA(8); setDimB(4); setDimH(4); }
      else if (preset === 'medium') { setDimA(14); setDimB(8); setDimH(6); }
      else if (preset === 'large') { setDimA(24); setDimB(14); setDimH(10); }
      else if (preset === 'tall') { setDimA(10); setDimB(6); setDimH(12); }
      else if (preset === 'wide') { setDimA(26); setDimB(10); setDimH(5); }
    } else if (shape === 'rhombus') {
      if (preset === 'small') { setDimA(6); setDimB(4); }
      else if (preset === 'medium') { setDimA(12); setDimB(8); }
      else if (preset === 'large') { setDimA(20); setDimB(14); }
      else if (preset === 'tall') { setDimA(8); setDimB(18); }
      else if (preset === 'wide') { setDimA(22); setDimB(6); }
    } else if (shape === 'circle') {
      if (preset === 'small') setDimR(3);
      else if (preset === 'medium') setDimR(6);
      else if (preset === 'large') setDimR(12);
      else if (preset === 'tall' || preset === 'wide') setDimR(8);
    }
  };

  // Canvas Center
  const canvasW = 460;
  const canvasH = 260;
  const cx = canvasW / 2;
  const cy = canvasH / 2;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🟩
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>HÌNH HỌC TRỰC QUAN: BIẾN ĐỔI KÍCH THƯỚC HÌNH HỌC ĐỘNG</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {meta.name} ({meta.grade})
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Kéo thanh trượt hoặc gõ kích thước cạnh, đáy, chiều cao: hình vẽ SVG tự động co giãn, biến đổi tương ứng theo tỉ lệ thực tế.
            </p>
          </div>
        </div>

        {/* Shape selector buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['rect', 'square', 'triangle', 'trapezoid', 'rhombus', 'circle'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setShape(s)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                shape === s
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-2 ring-emerald-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {SHAPES_META[s].name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-emerald-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-emerald-700" />
          <span>CÔNG THỨC TÍNH CHU VI VÀ DIỆN TÍCH - {meta.name.toUpperCase()}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-1">
            <span className="font-bold text-emerald-900 block">① Công thức tính Chu vi (P hoặc C):</span>
            <p className="font-mono text-emerald-800 bg-emerald-50 p-1.5 rounded font-bold text-center">
              {meta.perimeterFormula}
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-teal-900 block">② Công thức tính Diện tích (S):</span>
            <p className="font-mono text-teal-800 bg-teal-50 p-1.5 rounded font-bold text-center">
              {meta.areaFormula}
            </p>
          </div>
        </div>

        {meta.poem && (
          <div className="bg-emerald-100/60 p-2.5 rounded-xl border border-emerald-300 text-xs text-emerald-950 font-sans font-medium text-center">
            "{meta.poem}"
          </div>
        )}
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN & KÉO THANH TRƯỢT THAY ĐỔI KÍCH THƯỚC */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-emerald-600" /> ĐIỀU CHỈNH KÍCH THƯỚC CẠNH ĐỂ HÌNH BIẾN ĐỔI:
          </span>
          {/* Quick preset buttons */}
          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-500 font-medium mr-1">Mẫu kích thước:</span>
            <button
              onClick={() => handlePreset('small')}
              className="px-2 py-0.5 text-xs font-bold rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
            >
              Nhỏ
            </button>
            <button
              onClick={() => handlePreset('medium')}
              className="px-2 py-0.5 text-xs font-bold rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
            >
              Vừa
            </button>
            <button
              onClick={() => handlePreset('large')}
              className="px-2 py-0.5 text-xs font-bold rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
            >
              Lớn
            </button>
            {shape !== 'square' && shape !== 'circle' && (
              <>
                <button
                  onClick={() => handlePreset('wide')}
                  className="px-2 py-0.5 text-xs font-bold rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                >
                  Bè ngang
                </button>
                <button
                  onClick={() => handlePreset('tall')}
                  className="px-2 py-0.5 text-xs font-bold rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                >
                  Kéo cao
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {shape === 'rect' && (
            <>
              {/* Dim A (Chiều dài) */}
              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-emerald-900">Chiều dài (a):</label>
                  <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {dimA} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="35"
                  step="1"
                  value={dimA}
                  onChange={(e) => setDimA(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDimA(Math.max(2, dimA - 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={dimA}
                    onChange={(e) => setDimA(Math.max(1, Number(e.target.value) || 1))}
                    className="flex-1 px-2 py-1 text-center font-mono font-bold text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
                  />
                  <button
                    onClick={() => setDimA(Math.min(60, dimA + 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Dim B (Chiều rộng) */}
              <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-teal-900">Chiều rộng (b):</label>
                  <span className="font-mono font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {dimB} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="35"
                  step="1"
                  value={dimB}
                  onChange={(e) => setDimB(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDimB(Math.max(2, dimB - 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-teal-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={dimB}
                    onChange={(e) => setDimB(Math.max(1, Number(e.target.value) || 1))}
                    className="flex-1 px-2 py-1 text-center font-mono font-bold text-sm text-teal-800 bg-teal-50 border border-teal-200 rounded"
                  />
                  <button
                    onClick={() => setDimB(Math.min(60, dimB + 1))}
                    className="w-7 h-7 rounded bg-slate-100 hover:bg-teal-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          )}

          {shape === 'square' && (
            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2 sm:col-span-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-emerald-900">Độ dài cạnh (a):</label>
                <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {dimA} cm
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                step="1"
                value={dimA}
                onChange={(e) => setDimA(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex items-center gap-1.5 max-w-xs">
                <button
                  onClick={() => setDimA(Math.max(2, dimA - 1))}
                  className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={dimA}
                  onChange={(e) => setDimA(Math.max(1, Number(e.target.value) || 1))}
                  className="flex-1 px-2 py-1 text-center font-mono font-bold text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
                />
                <button
                  onClick={() => setDimA(Math.min(50, dimA + 1))}
                  className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {shape === 'triangle' && (
            <>
              {/* Cạnh đáy a */}
              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-emerald-900">Cạnh đáy (a):</label>
                  <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {dimA} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="35"
                  step="1"
                  value={dimA}
                  onChange={(e) => setDimA(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={dimA}
                  onChange={(e) => setDimA(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
                />
              </div>

              {/* Chiều cao h */}
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-amber-900">Chiều cao tương ứng (h):</label>
                  <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    {dimH} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="1"
                  value={dimH}
                  onChange={(e) => setDimH(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={dimH}
                  onChange={(e) => setDimH(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded"
                />
              </div>

              {/* Hai cạnh còn lại (b và c để tính chu vi) */}
              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-indigo-900">Cạnh b & c (Chu vi):</label>
                  <span className="font-mono font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    b={dimB}, c={dimC} cm
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-xs text-slate-500 block">Cạnh b:</span>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={dimB}
                      onChange={(e) => setDimB(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-1.5 py-1 text-center font-mono font-bold text-xs text-indigo-800 bg-indigo-50 border border-indigo-200 rounded"
                    />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Cạnh c:</span>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={dimC}
                      onChange={(e) => setDimC(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-1.5 py-1 text-center font-mono font-bold text-xs text-indigo-800 bg-indigo-50 border border-indigo-200 rounded"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {shape === 'trapezoid' && (
            <>
              {/* Đáy lớn a */}
              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-emerald-900">Đáy lớn (a):</label>
                  <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {dimA} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="35"
                  step="1"
                  value={dimA}
                  onChange={(e) => setDimA(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="2"
                  max="60"
                  value={dimA}
                  onChange={(e) => setDimA(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
                />
              </div>

              {/* Đáy bé b */}
              <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-teal-900">Đáy bé (b):</label>
                  <span className="font-mono font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    {dimB} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="1"
                  value={dimB}
                  onChange={(e) => setDimB(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={dimB}
                  onChange={(e) => setDimB(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-teal-800 bg-teal-50 border border-teal-200 rounded"
                />
              </div>

              {/* Chiều cao h */}
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-amber-900">Chiều cao (h):</label>
                  <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    {dimH} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="25"
                  step="1"
                  value={dimH}
                  onChange={(e) => setDimH(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={dimH}
                  onChange={(e) => setDimH(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded"
                />
              </div>
            </>
          )}

          {shape === 'rhombus' && (
            <>
              {/* Đường chéo 1 (m) */}
              <div className="bg-white p-3 rounded-xl border border-sky-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-sky-900">Đường chéo thứ nhất (m):</label>
                  <span className="font-mono font-black text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                    {dimA} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="35"
                  step="1"
                  value={dimA}
                  onChange={(e) => setDimA(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={dimA}
                  onChange={(e) => setDimA(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-sky-800 bg-sky-50 border border-sky-200 rounded"
                />
              </div>

              {/* Đường chéo 2 (n) */}
              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-bold text-amber-900">Đường chéo thứ hai (n):</label>
                  <span className="font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    {dimB} cm
                  </span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="30"
                  step="1"
                  value={dimB}
                  onChange={(e) => setDimB(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={dimB}
                  onChange={(e) => setDimB(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-2 py-1 text-center font-mono font-bold text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded"
                />
              </div>
            </>
          )}

          {shape === 'circle' && (
            <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2 sm:col-span-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-emerald-900">Bán kính hình tròn (r):</label>
                <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  r = {dimR} cm (Đường kính d = {dimR * 2} cm)
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="25"
                step="1"
                value={dimR}
                onChange={(e) => setDimR(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex items-center gap-1.5 max-w-xs">
                <button
                  onClick={() => setDimR(Math.max(1, dimR - 1))}
                  className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={dimR}
                  onChange={(e) => setDimR(Math.max(1, Number(e.target.value) || 1))}
                  className="flex-1 px-2 py-1 text-center font-mono font-bold text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
                />
                <button
                  onClick={() => setDimR(Math.min(40, dimR + 1))}
                  className="w-7 h-7 rounded bg-slate-100 hover:bg-emerald-100 font-bold text-slate-700 text-sm flex items-center justify-center cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. MÔ HÌNH HÌNH HỌC TRỰC QUAN SVG ĐỘNG (TỰ ĐỘNG BIẾN ĐỔI THEO KÍCH THƯỚC) */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-inner flex flex-col items-center">
        <div className="w-full flex flex-wrap justify-between items-center gap-2 text-xs font-mono font-bold pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-black">{meta.name}</span>
            <span className="text-xs text-slate-400 font-sans font-normal">(Tỉ lệ hình vẽ tự động co giãn theo số đo)</span>
          </div>
          <div className="flex items-center gap-4 text-emerald-300">
            {perimeter > 0 && <span>Chu vi P = <strong className="text-amber-300">{perimeter.toFixed(2).replace(/\.00$/, '')}</strong> cm</span>}
            <span>Diện tích S = <strong className="text-amber-300">{area.toFixed(2).replace(/\.00$/, '')}</strong> cm²</span>
          </div>
        </div>

        {/* SVG Drawing Canvas với nền kẻ lưới toạ độ millimeter */}
        <div className="w-full p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center min-h-[260px] overflow-hidden">
          <svg
            viewBox={`0 0 ${canvasW} ${canvasH}`}
            className="w-full max-w-[520px] h-auto select-none transition-all duration-300 ease-out"
          >
            <defs>
              {/* Subtle math grid pattern */}
              <pattern id="geometryGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.4" />
              </pattern>
              {/* Arrow marker */}
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#facc15" />
              </marker>
              <marker id="arrowCyan" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Grid Background */}
            <rect width={canvasW} height={canvasH} fill="url(#geometryGrid)" rx="12" />

            {/* ================= 1. HÌNH CHỮ NHẬT ================= */}
            {shape === 'rect' && (() => {
              // Dynamic scale & coordinates
              const maxDim = Math.max(dimA, dimB, 1);
              const scale = Math.min(320 / Math.max(dimA, 1), 160 / Math.max(dimB, 1), 22);
              const w = Math.max(45, Math.min(330, dimA * scale));
              const h = Math.max(30, Math.min(170, dimB * scale));
              const x0 = cx - w / 2;
              const y0 = cy - h / 2;

              return (
                <g className="transition-all duration-300">
                  {/* Shape Fill & Outline */}
                  <rect
                    x={x0}
                    y={y0}
                    width={w}
                    height={h}
                    fill="#10b981"
                    fillOpacity="0.25"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    rx="4"
                  />

                  {/* Corner right angle markers (4 góc vuông) */}
                  <path d={`M ${x0 + 10} ${y0} L ${x0 + 10} ${y0 + 10} L ${x0} ${y0 + 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + w - 10} ${y0} L ${x0 + w - 10} ${y0 + 10} L ${x0 + w} ${y0 + 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + 10} ${y0 + h} L ${x0 + 10} ${y0 + h - 10} L ${x0} ${y0 + h - 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + w - 10} ${y0 + h} L ${x0 + w - 10} ${y0 + h - 10} L ${x0 + w} ${y0 + h - 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />

                  {/* Top Dimension: Chiều dài a */}
                  <line x1={x0} y1={y0 - 12} x2={x0 + w} y2={y0 - 12} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1={x0} y1={y0 - 18} x2={x0} y2={y0 - 6} stroke="#38bdf8" strokeWidth="1" />
                  <line x1={x0 + w} y1={y0 - 18} x2={x0 + w} y2={y0 - 6} stroke="#38bdf8" strokeWidth="1" />
                  <text x={cx} y={y0 - 18} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                    chiều dài a = {dimA} cm
                  </text>

                  {/* Right Dimension: Chiều rộng b */}
                  <line x1={x0 + w + 12} y1={y0} x2={x0 + w + 12} y2={y0 + h} stroke="#fcd34d" strokeWidth="1.5" />
                  <line x1={x0 + w + 6} y1={y0} x2={x0 + w + 18} y2={y0} stroke="#fcd34d" strokeWidth="1" />
                  <line x1={x0 + w + 6} y1={y0 + h} x2={x0 + w + 18} y2={y0 + h} stroke="#fcd34d" strokeWidth="1" />
                  <text x={x0 + w + 24} y={cy + 4} fill="#fde047" fontSize="13" fontWeight="bold" textAnchor="start">
                    chiều rộng b = {dimB} cm
                  </text>

                  {/* Center Area label */}
                  {w > 90 && h > 45 && (
                    <text x={cx} y={cy + 4} fill="#a7f3d0" fontSize="12" fontWeight="bold" opacity="0.85" textAnchor="middle">
                      S = {area} cm²
                    </text>
                  )}
                </g>
              );
            })()}

            {/* ================= 2. HÌNH VUÔNG ================= */}
            {shape === 'square' && (() => {
              const scale = Math.min(180 / Math.max(dimA, 1), 18);
              const side = Math.max(50, Math.min(190, dimA * scale));
              const x0 = cx - side / 2;
              const y0 = cy - side / 2;

              return (
                <g className="transition-all duration-300">
                  <rect
                    x={x0}
                    y={y0}
                    width={side}
                    height={side}
                    fill="#10b981"
                    fillOpacity="0.25"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    rx="4"
                  />

                  {/* 4 góc vuông */}
                  <path d={`M ${x0 + 10} ${y0} L ${x0 + 10} ${y0 + 10} L ${x0} ${y0 + 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + side - 10} ${y0} L ${x0 + side - 10} ${y0 + 10} L ${x0 + side} ${y0 + 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + 10} ${y0 + side} L ${x0 + 10} ${y0 + side - 10} L ${x0} ${y0 + side - 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
                  <path d={`M ${x0 + side - 10} ${y0 + side} L ${x0 + side - 10} ${y0 + side - 10} L ${x0 + side} ${y0 + side - 10}`} fill="none" stroke="#6ee7b7" strokeWidth="1.2" />

                  {/* 4 vạch bằng nhau trên 4 cạnh */}
                  <line x1={cx - 3} y1={y0 - 2} x2={cx - 3} y2={y0 + 2} stroke="#34d399" strokeWidth="2" />
                  <line x1={cx + 3} y1={y0 - 2} x2={cx + 3} y2={y0 + 2} stroke="#34d399" strokeWidth="2" />
                  <line x1={cx - 3} y1={y0 + side - 2} x2={cx - 3} y2={y0 + side + 2} stroke="#34d399" strokeWidth="2" />
                  <line x1={cx + 3} y1={y0 + side - 2} x2={cx + 3} y2={y0 + side + 2} stroke="#34d399" strokeWidth="2" />

                  {/* Dimension Top */}
                  <line x1={x0} y1={y0 - 12} x2={x0 + side} y2={y0 - 12} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1={x0} y1={y0 - 18} x2={x0} y2={y0 - 6} stroke="#38bdf8" strokeWidth="1" />
                  <line x1={x0 + side} y1={y0 - 18} x2={x0 + side} y2={y0 - 6} stroke="#38bdf8" strokeWidth="1" />
                  <text x={cx} y={y0 - 18} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                    cạnh a = {dimA} cm
                  </text>

                  {/* Side label */}
                  <text x={x0 + side + 16} y={cy + 4} fill="#fde047" fontSize="13" fontWeight="bold" textAnchor="start">
                    a = {dimA} cm
                  </text>

                  {/* Center Area label */}
                  {side > 60 && (
                    <text x={cx} y={cy + 4} fill="#a7f3d0" fontSize="12" fontWeight="bold" opacity="0.85" textAnchor="middle">
                      S = {area} cm²
                    </text>
                  )}
                </g>
              );
            })()}

            {/* ================= 3. HÌNH TAM GIÁC ================= */}
            {shape === 'triangle' && (() => {
              const maxDim = Math.max(dimA, dimH, 1);
              const scale = Math.min(300 / Math.max(dimA, 1), 150 / Math.max(dimH, 1), 22);
              const basePx = Math.max(50, Math.min(330, dimA * scale));
              const heightPx = Math.max(35, Math.min(160, dimH * scale));

              const xLeft = cx - basePx / 2;
              const xRight = cx + basePx / 2;
              const yBase = cy + heightPx / 2;
              const yTop = cy - heightPx / 2;
              const xTop = xLeft + basePx * 0.45; // Apex position

              return (
                <g className="transition-all duration-300">
                  {/* Triangle Polygon */}
                  <polygon
                    points={`${xLeft},${yBase} ${xRight},${yBase} ${xTop},${yTop}`}
                    fill="#14b8a6"
                    fillOpacity="0.25"
                    stroke="#2dd4bf"
                    strokeWidth="2.5"
                  />

                  {/* Height line (Chiều cao h) */}
                  <line
                    x1={xTop}
                    y1={yTop}
                    x2={xTop}
                    y2={yBase}
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  {/* Height right-angle mark */}
                  <path
                    d={`M ${xTop + 8} ${yBase} L ${xTop + 8} ${yBase - 8} L ${xTop} ${yBase - 8}`}
                    fill="none"
                    stroke="#fcd34d"
                    strokeWidth="1.2"
                  />

                  {/* Height Label */}
                  <text x={xTop + 12} y={(yTop + yBase) / 2} fill="#fcd34d" fontSize="12" fontWeight="bold">
                    h = {dimH} cm
                  </text>

                  {/* Base Dimension (Đáy a) */}
                  <line x1={xLeft} y1={yBase + 12} x2={xRight} y2={yBase + 12} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1={xLeft} y1={yBase + 6} x2={xLeft} y2={yBase + 18} stroke="#38bdf8" strokeWidth="1" />
                  <line x1={xRight} y1={yBase + 6} x2={xRight} y2={yBase + 18} stroke="#38bdf8" strokeWidth="1" />
                  <text x={cx} y={yBase + 28} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                    cạnh đáy a = {dimA} cm
                  </text>

                  {/* Side b & Side c Labels */}
                  <text x={(xLeft + xTop) / 2 - 12} y={(yBase + yTop) / 2} fill="#a7f3d0" fontSize="12" fontWeight="bold" textAnchor="end">
                    b = {dimB} cm
                  </text>
                  <text x={(xRight + xTop) / 2 + 12} y={(yBase + yTop) / 2} fill="#a7f3d0" fontSize="12" fontWeight="bold" textAnchor="start">
                    c = {dimC} cm
                  </text>
                </g>
              );
            })()}

            {/* ================= 4. HÌNH THANG ================= */}
            {shape === 'trapezoid' && (() => {
              const maxDim = Math.max(dimA, dimB, dimH, 1);
              const scale = Math.min(300 / Math.max(dimA, dimB, 1), 150 / Math.max(dimH, 1), 20);
              const wA = Math.max(50, Math.min(330, dimA * scale)); // Bottom base (đáy lớn)
              const wB = Math.max(25, Math.min(300, dimB * scale)); // Top base (đáy bé)
              const heightPx = Math.max(35, Math.min(155, dimH * scale));

              const yBottom = cy + heightPx / 2;
              const yTop = cy - heightPx / 2;
              const xA1 = cx - wA / 2;
              const xA2 = cx + wA / 2;
              const xB1 = cx - wB / 2;
              const xB2 = cx + wB / 2;

              return (
                <g className="transition-all duration-300">
                  {/* Trapezoid Polygon */}
                  <polygon
                    points={`${xA1},${yBottom} ${xA2},${yBottom} ${xB2},${yTop} ${xB1},${yTop}`}
                    fill="#059669"
                    fillOpacity="0.25"
                    stroke="#34d399"
                    strokeWidth="2.5"
                  />

                  {/* Height line */}
                  <line
                    x1={xB1}
                    y1={yTop}
                    x2={xB1}
                    y2={yBottom}
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  {/* Right angle mark for height */}
                  <path
                    d={`M ${xB1 + 8} ${yBottom} L ${xB1 + 8} ${yBottom - 8} L ${xB1} ${yBottom - 8}`}
                    fill="none"
                    stroke="#fcd34d"
                    strokeWidth="1.2"
                  />

                  {/* Height label */}
                  <text x={xB1 + 10} y={(yTop + yBottom) / 2} fill="#fcd34d" fontSize="12" fontWeight="bold">
                    h = {dimH} cm
                  </text>

                  {/* Top Base Label (Đáy bé b) */}
                  <line x1={xB1} y1={yTop - 10} x2={xB2} y2={yTop - 10} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1={xB1} y1={yTop - 16} x2={xB1} y2={yTop - 4} stroke="#38bdf8" strokeWidth="1" />
                  <line x1={xB2} y1={yTop - 16} x2={xB2} y2={yTop - 4} stroke="#38bdf8" strokeWidth="1" />
                  <text x={cx} y={yTop - 16} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                    đáy bé b = {dimB} cm
                  </text>

                  {/* Bottom Base Label (Đáy lớn a) */}
                  <line x1={xA1} y1={yBottom + 10} x2={xA2} y2={yBottom + 10} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1={xA1} y1={yBottom + 4} x2={xA1} y2={yBottom + 16} stroke="#38bdf8" strokeWidth="1" />
                  <line x1={xA2} y1={yBottom + 4} x2={xA2} y2={yBottom + 16} stroke="#38bdf8" strokeWidth="1" />
                  <text x={cx} y={yBottom + 26} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                    đáy lớn a = {dimA} cm
                  </text>
                </g>
              );
            })()}

            {/* ================= 5. HÌNH THOI ================= */}
            {shape === 'rhombus' && (() => {
              const scale = Math.min(300 / Math.max(dimA, 1), 170 / Math.max(dimB, 1), 22);
              const wM = Math.max(45, Math.min(320, dimA * scale)); // Diagonal m
              const hN = Math.max(40, Math.min(180, dimB * scale)); // Diagonal n

              const pLeft = `${cx - wM / 2},${cy}`;
              const pRight = `${cx + wM / 2},${cy}`;
              const pTop = `${cx},${cy - hN / 2}`;
              const pBottom = `${cx},${cy + hN / 2}`;

              return (
                <g className="transition-all duration-300">
                  {/* Rhombus Polygon */}
                  <polygon
                    points={`${pTop} ${pRight} ${pBottom} ${pLeft}`}
                    fill="#10b981"
                    fillOpacity="0.25"
                    stroke="#34d399"
                    strokeWidth="2.5"
                  />

                  {/* Horizontal Diagonal (m) */}
                  <line
                    x1={cx - wM / 2}
                    y1={cy}
                    x2={cx + wM / 2}
                    y2={cy}
                    stroke="#38bdf8"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Vertical Diagonal (n) */}
                  <line
                    x1={cx}
                    y1={cy - hN / 2}
                    x2={cx}
                    y2={cy + hN / 2}
                    stroke="#f59e0b"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Perpendicular angle marker at center */}
                  <path
                    d={`M ${cx + 8} ${cy} L ${cx + 8} ${cy - 8} L ${cx} ${cy - 8}`}
                    fill="none"
                    stroke="#67e8f9"
                    strokeWidth="1.2"
                  />

                  {/* Label for m (horizontal) */}
                  <text x={cx - wM / 4} y={cy - 6} fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                    m = {dimA} cm
                  </text>

                  {/* Label for n (vertical) */}
                  <text x={cx + 10} y={cy + hN / 4} fill="#fde047" fontSize="12" fontWeight="bold">
                    n = {dimB} cm
                  </text>
                </g>
              );
            })()}

            {/* ================= 6. HÌNH TRÒN ================= */}
            {shape === 'circle' && (() => {
              const scale = Math.min(95 / Math.max(dimR, 1), 9);
              const rPx = Math.max(28, Math.min(100, dimR * scale));

              return (
                <g className="transition-all duration-300">
                  {/* Outer circle */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={rPx}
                    fill="#10b981"
                    fillOpacity="0.25"
                    stroke="#34d399"
                    strokeWidth="2.5"
                  />

                  {/* Diameter full line (dashed) */}
                  <line
                    x1={cx - rPx}
                    y1={cy}
                    x2={cx + rPx}
                    y2={cy}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Center Dot O */}
                  <circle cx={cx} cy={cy} r="4" fill="#ffffff" />
                  <text x={cx - 10} y={cy + 14} fill="#e2e8f0" fontSize="11" fontWeight="bold">
                    O
                  </text>

                  {/* Radius vector (Bán kính r) */}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx + rPx}
                    y2={cy}
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                  />
                  <circle cx={cx + rPx} cy={cy} r="3" fill="#f59e0b" />

                  {/* Radius label */}
                  <text x={cx + rPx / 2} y={cy - 8} fill="#fde047" fontSize="13" fontWeight="bold" textAnchor="middle">
                    r = {dimR} cm
                  </text>

                  {/* Diameter note */}
                  <text x={cx} y={cy + rPx + 20} fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                    Đường kính d = 2 × r = {dimR * 2} cm
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 rounded-2xl p-5 border-2 border-emerald-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
          <div className="flex items-center gap-2 text-emerald-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            {meta.grade}
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-emerald-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-emerald-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {shape === 'rect' && (
            <p>
              "Một hình chữ nhật có chiều dài <strong>{dimA} cm</strong> và chiều rộng <strong>{dimB} cm</strong>. Tính chu vi và diện tích của hình chữ nhật đó."
            </p>
          )}
          {shape === 'square' && (
            <p>
              "Một hình vuông có cạnh dài <strong>{dimA} cm</strong>. Tính chu vi và diện tích của hình vuông đó."
            </p>
          )}
          {shape === 'triangle' && (
            <p>
              "Một hình tam giác có độ dài 3 cạnh lần lượt là <strong>a = {dimA} cm</strong>, <strong>b = {dimB} cm</strong>, <strong>c = {dimC} cm</strong> và chiều cao tương ứng với cạnh đáy a là <strong>h = {dimH} cm</strong>. Tính chu vi và diện tích của hình tam giác đó."
            </p>
          )}
          {shape === 'trapezoid' && (
            <p>
              "Một hình thang có đáy lớn <strong>{dimA} cm</strong>, đáy bé <strong>{dimB} cm</strong> và chiều cao <strong>{dimH} cm</strong>. Tính diện tích hình thang đó."
            </p>
          )}
          {shape === 'rhombus' && (
            <p>
              "Một hình thoi có độ dài hai đường chéo lần lượt là <strong>{dimA} cm</strong> và <strong>{dimB} cm</strong>. Tính diện tích hình thoi đó."
            </p>
          )}
          {shape === 'circle' && (
            <p>
              "Một hình tròn có bán kính <strong>{dimR} cm</strong>. Tính chu vi và diện tích của hình tròn đó."
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-emerald-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-3">
            {calculationSteps.map((step, idx) => (
              <div key={idx} className="space-y-1">
                <p className="font-bold text-slate-900">• {step.label}</p>
                <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                  {step.formula} = {step.result}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>
              Đáp số: <strong>{calculationSteps.map((s) => s.result).join('; ')}</strong>
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Tính diện tích và chu vi của ${meta.name} có các kích thước đã cho.`,
                meta.grade.includes('5') ? 'Lớp 5' : meta.grade.includes('4') ? 'Lớp 4' : 'Lớp 3'
              )
            }
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
