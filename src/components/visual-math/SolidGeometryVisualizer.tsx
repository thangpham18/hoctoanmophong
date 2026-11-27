import React, { useState } from 'react';
import {
  Box,
  BookOpen,
  Brain,
  CheckCircle2,
  Maximize2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface SolidGeometryVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type SolidType = 'box' | 'cube';
type ViewMode = '3d' | 'net';

export const SolidGeometryVisualizer: React.FC<SolidGeometryVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [solidType, setSolidType] = useState<SolidType>('box');
  const [viewMode, setViewMode] = useState<ViewMode>('3d');

  // Dimensions
  const [lengthA, setLengthA] = useState<number>(8); // Chiều dài (a = 8)
  const [widthB, setWidthB] = useState<number>(7);  // Chiều rộng (b = 7)
  const [heightC, setHeightC] = useState<number>(4); // Chiều cao (c = 4)
  const [cubeSide, setCubeSide] = useState<number>(6); // Cạnh hình lập phương

  // Active measurements
  const a = solidType === 'box' ? lengthA : cubeSide;
  const b = solidType === 'box' ? widthB : cubeSide;
  const c = solidType === 'box' ? heightC : cubeSide;

  // Formulas
  // Chu vi đáy
  const pBottom = solidType === 'box' ? (a + b) * 2 : a * 4;
  // Diện tích 1 đáy
  const sBottom = a * b;
  // Diện tích xung quanh (Sxq)
  const sxq = solidType === 'box' ? pBottom * c : a * a * 4;
  // Diện tích toàn phần (Stp)
  const stp = solidType === 'box' ? sxq + sBottom * 2 : a * a * 6;
  // Thể tích (V)
  const vol = a * b * c;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn hình */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black uppercase tracking-wider">
              Hình học không gian Lớp 5
            </span>
            <span className="text-xs text-slate-500 font-medium">Diện tích xung quanh, Toàn phần & Thể tích</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Box className="w-6 h-6 text-indigo-600" />
            Mô Hình Hình Hộp Chữ Nhật & Hình Lập Phương 3D
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setSolidType('box')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                solidType === 'box'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Hình Hộp Chữ Nhật
            </button>
            <button
              onClick={() => setSolidType('cube')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                solidType === 'cube'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Hình Lập Phương
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Khối 3D
            </button>
            <button
              onClick={() => setViewMode('net')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'net'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Khai Triển Mở Phẳng
            </button>
          </div>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-indigo-50/80 via-white to-sky-50/80 rounded-2xl p-4.5 border-2 border-indigo-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-indigo-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>
            KIẾN THỨC & CÔNG THỨC CẦN NHỚ ({solidType === 'box' ? 'HÌNH HỘP CHỮ NHẬT' : 'HÌNH LẬP PHƯƠNG'})
          </span>
        </div>

        {solidType === 'box' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <span className="font-bold text-indigo-900 block">① Diện tích xung quanh (Sxq):</span>
              <p className="text-slate-700">Bằng chu vi mặt đáy nhân với chiều cao (cùng đơn vị đo).</p>
              <p className="font-mono text-indigo-700 bg-indigo-50 p-1.5 rounded font-bold text-center">
                Sxq = (a + b) × 2 × c
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-sky-200 space-y-1">
              <span className="font-bold text-sky-900 block">② Diện tích toàn phần (Stp):</span>
              <p className="text-slate-700">Bằng diện tích xung quanh cộng với diện tích hai mặt đáy.</p>
              <p className="font-mono text-sky-700 bg-sky-50 p-1.5 rounded font-bold text-center">
                Stp = Sxq + 2 × (a × b)
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <span className="font-bold text-teal-900 block">③ Thể tích (V):</span>
              <p className="text-slate-700">Bằng chiều dài nhân với chiều rộng rồi nhân với chiều cao.</p>
              <p className="font-mono text-teal-700 bg-teal-50 p-1.5 rounded font-bold text-center">
                V = a × b × c
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <span className="font-bold text-indigo-900 block">① Diện tích xung quanh (Sxq):</span>
              <p className="text-slate-700">Bằng diện tích một mặt nhân với 4 (gồm 4 mặt bên bằng nhau).</p>
              <p className="font-mono text-indigo-700 bg-indigo-50 p-1.5 rounded font-bold text-center">
                Sxq = (a × a) × 4
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-sky-200 space-y-1">
              <span className="font-bold text-sky-900 block">② Diện tích toàn phần (Stp):</span>
              <p className="text-slate-700">Bằng diện tích một mặt nhân với 6 (gồm 6 mặt bằng nhau).</p>
              <p className="font-mono text-sky-700 bg-sky-50 p-1.5 rounded font-bold text-center">
                Stp = (a × a) × 6
              </p>
            </div>

            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <span className="font-bold text-teal-900 block">③ Thể tích (V):</span>
              <p className="text-slate-700">Bằng cạnh nhân với cạnh rồi nhân với cạnh.</p>
              <p className="font-mono text-teal-700 bg-teal-50 p-1.5 rounded font-bold text-center">
                V = a × a × a
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP KÍCH THƯỚC */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-indigo-600" /> NHẬP / GÕ TRỰC TIẾP CÁC KÍCH THƯỚC:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Đơn vị đo tính theo centimet (cm)
          </span>
        </div>

        {solidType === 'box' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Chiều dài (a):</span>
                <span className="font-mono font-bold text-indigo-600">{lengthA} cm</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={lengthA}
                onChange={(e) => setLengthA(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
              />
              <input
                type="range"
                min="2"
                max="20"
                value={lengthA}
                onChange={(e) => setLengthA(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-sky-200 space-y-1">
              <label className="text-xs font-bold text-sky-950 flex justify-between">
                <span>Chiều rộng (b):</span>
                <span className="font-mono font-bold text-sky-600">{widthB} cm</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={widthB}
                onChange={(e) => setWidthB(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-sky-900 bg-sky-50/50 border border-sky-300 rounded-lg"
              />
              <input
                type="range"
                min="2"
                max="20"
                value={widthB}
                onChange={(e) => setWidthB(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-950 flex justify-between">
                <span>Chiều cao (c):</span>
                <span className="font-mono font-bold text-teal-600">{heightC} cm</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={heightC}
                onChange={(e) => setHeightC(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-teal-900 bg-teal-50/50 border border-teal-300 rounded-lg"
              />
              <input
                type="range"
                min="2"
                max="20"
                value={heightC}
                onChange={(e) => setHeightC(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>
          </div>
        ) : (
          <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1 max-w-sm">
            <label className="text-xs font-bold text-indigo-950 flex justify-between">
              <span>Độ dài một cạnh (a):</span>
              <span className="font-mono font-bold text-indigo-600">{cubeSide} cm</span>
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={cubeSide}
              onChange={(e) => setCubeSide(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
            />
            <input
              type="range"
              min="2"
              max="20"
              value={cubeSide}
              onChange={(e) => setCubeSide(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: KHỐI 3D & KHAI TRIỂN HÌNH */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-black uppercase tracking-wider text-indigo-200">
              {viewMode === '3d' ? 'MÔ PHỎNG KHỐI HÌNH HỌC 3D (ISOMETRIC)' : 'BẢN VẼ KHAI TRIỂN TRẢI PHẲNG (NET)'}
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
            V = {vol} cm³ | Sxq = {sxq} cm² | Stp = {stp} cm²
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 py-2">
          {/* SVG Canvas for 3D or Net */}
          <div className="w-full max-w-md flex justify-center">
            {viewMode === '3d' ? (
              <svg viewBox="0 0 380 260" className="w-full h-64">
                {/* 3D Box / Cube projection */}
                {/* Coordinates setup */}
                {(() => {
                  const scale = Math.min(12, 160 / Math.max(a, b, c));
                  const w = a * scale;
                  const d = b * scale * 0.6; // depth
                  const h = c * scale;

                  const ox = 190 - w / 2 - d / 2;
                  const oy = 210;

                  // Front face: (ox, oy), (ox + w, oy), (ox + w, oy - h), (ox, oy - h)
                  // Back shift: dx = d, dy = -d * 0.5
                  const dx = d;
                  const dy = -d * 0.5;

                  return (
                    <g>
                      {/* Hidden back edges */}
                      <line x1={ox} y1={oy} x2={ox + dx} y2={oy + dy} stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
                      <line x1={ox + dx} y1={oy + dy} x2={ox + w + dx} y2={oy + dy} stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
                      <line x1={ox + dx} y1={oy + dy} x2={ox + dx} y2={oy - h + dy} stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />

                      {/* Top Face */}
                      <polygon
                        points={`
                          ${ox},${oy - h}
                          ${ox + w},${oy - h}
                          ${ox + w + dx},${oy - h + dy}
                          ${ox + dx},${oy - h + dy}
                        `}
                        fill="#60a5fa"
                        opacity="0.8"
                        stroke="#93c5fd"
                        strokeWidth="2"
                      />

                      {/* Right Face */}
                      <polygon
                        points={`
                          ${ox + w},${oy}
                          ${ox + w + dx},${oy + dy}
                          ${ox + w + dx},${oy - h + dy}
                          ${ox + w},${oy - h}
                        `}
                        fill="#3b82f6"
                        opacity="0.7"
                        stroke="#60a5fa"
                        strokeWidth="2"
                      />

                      {/* Front Face */}
                      <polygon
                        points={`
                          ${ox},${oy}
                          ${ox + w},${oy}
                          ${ox + w},${oy - h}
                          ${ox},${oy - h}
                        `}
                        fill="#1d4ed8"
                        opacity="0.85"
                        stroke="#3b82f6"
                        strokeWidth="2"
                      />

                      {/* Dimension Labels */}
                      {/* a: bottom width */}
                      <text x={ox + w / 2} y={oy + 18} fill="#fde047" fontSize="11" fontWeight="bold" textAnchor="middle">
                        a = {a} cm
                      </text>
                      {/* b: depth */}
                      <text x={ox + w + dx / 2 + 10} y={oy + dy / 2 + 10} fill="#fde047" fontSize="11" fontWeight="bold">
                        b = {b} cm
                      </text>
                      {/* c: height */}
                      <text x={ox - 16} y={oy - h / 2} fill="#fde047" fontSize="11" fontWeight="bold" textAnchor="middle">
                        c = {c} cm
                      </text>
                    </g>
                  );
                })()}
              </svg>
            ) : (
              /* Flat Net view (Khai triển 6 mặt) */
              <svg viewBox="0 0 380 260" className="w-full h-64">
                {(() => {
                  const totalW = 2 * (a + b);
                  const totalH = 2 * b + c;
                  const scale = Math.min(300 / Math.max(totalW, 1), 170 / Math.max(totalH, 1), 14);

                  const wA = Math.max(20, a * scale);
                  const wB = Math.max(20, b * scale);
                  const hC = Math.max(25, c * scale);
                  const hB = Math.max(20, b * scale);

                  const netW = 2 * wA + 2 * wB;
                  const startX = 190 - netW / 2;
                  const startY = 130 - (hC + 2 * hB) / 2 + hB;

                  const xFace1 = startX;
                  const xFace2 = xFace1 + wA;
                  const xFace3 = xFace2 + wB;
                  const xFace4 = xFace3 + wA;

                  return (
                    <g>
                      {/* Face Top Base (Đáy trên: a x b) */}
                      <rect x={xFace1} y={startY - hB} width={wA} height={hB} fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
                      <text x={xFace1 + wA / 2} y={startY - hB / 2 + 4} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Đáy trên ({a}×{b})
                      </text>

                      {/* 4 Lateral Faces (4 mặt bên = Sxq) */}
                      {/* Mặt bên 1 (a x c) */}
                      <rect x={xFace1} y={startY} width={wA} height={hC} fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
                      <text x={xFace1 + wA / 2} y={startY + hC / 2 + 3} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Bên 1 ({a}×{c})
                      </text>

                      {/* Mặt bên 2 (b x c) */}
                      <rect x={xFace2} y={startY} width={wB} height={hC} fill="#818cf8" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
                      <text x={xFace2 + wB / 2} y={startY + hC / 2 + 3} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Bên 2 ({b}×{c})
                      </text>

                      {/* Mặt bên 3 (a x c) */}
                      <rect x={xFace3} y={startY} width={wA} height={hC} fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
                      <text x={xFace3 + wA / 2} y={startY + hC / 2 + 3} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Bên 3 ({a}×{c})
                      </text>

                      {/* Mặt bên 4 (b x c) */}
                      <rect x={xFace4} y={startY} width={wB} height={hC} fill="#818cf8" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
                      <text x={xFace4 + wB / 2} y={startY + hC / 2 + 3} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Bên 4 ({b}×{c})
                      </text>

                      {/* Face Bottom Base (Đáy dưới: a x b) */}
                      <rect x={xFace1} y={startY + hC} width={wA} height={hB} fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
                      <text x={xFace1 + wA / 2} y={startY + hC + hB / 2 + 4} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Đáy dưới ({a}×{b})
                      </text>

                      <text x="190" y="245" fill="#facc15" fontSize="10" fontWeight="bold" textAnchor="middle">
                        Sxq = 4 mặt bên màu tím | Stp = 4 mặt bên + 2 mặt đáy màu xanh
                      </text>
                    </g>
                  );
                })()}
              </svg>
            )}
          </div>

          {/* Real-time calculated dashboard */}
          <div className="w-full lg:w-80 space-y-3">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-2">
              <span className="text-xs font-black uppercase text-indigo-300 tracking-wider block">
                BẢNG THÔNG SỐ TÍNH TOÁN NHANH:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                  <span className="text-slate-400 block text-xs">Chu vi đáy:</span>
                  <strong className="text-amber-300 font-mono text-sm">{pBottom} cm</strong>
                </div>
                <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                  <span className="text-slate-400 block text-xs">Diện tích 1 đáy:</span>
                  <strong className="text-amber-300 font-mono text-sm">{sBottom} cm²</strong>
                </div>
                <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                  <span className="text-slate-400 block text-xs">Diện tích xung quanh:</span>
                  <strong className="text-emerald-300 font-mono text-sm">{sxq} cm²</strong>
                </div>
                <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                  <span className="text-slate-400 block text-xs">Diện tích toàn phần:</span>
                  <strong className="text-sky-300 font-mono text-sm">{stp} cm²</strong>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-center text-sm font-bold">
                <span className="text-yellow-300">Thể tích khối hình (V):</span>
                <span className="text-amber-300 font-mono text-base">{vol} cm³</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 rounded-2xl p-5 border-2 border-indigo-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
            Hình học lớp 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-indigo-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-indigo-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {solidType === 'box' ? (
            <p>
              "Một hình hộp chữ nhật có chiều dài <strong>{lengthA} cm</strong>, chiều rộng <strong>{widthB} cm</strong> và chiều cao <strong>{heightC} cm</strong>.
              Hãy tính:
              a) Diện tích xung quanh của hình hộp chữ nhật đó.
              b) Diện tích toàn phần của hình hộp chữ nhật đó.
              c) Thể tích của hình hộp chữ nhật đó."
            </p>
          ) : (
            <p>
              "Một hình lập phương có cạnh dài <strong>{cubeSide} cm</strong>.
              Hãy tính:
              a) Diện tích xung quanh của hình lập phương đó.
              b) Diện tích toàn phần của hình lập phương đó.
              c) Thể tích của hình lập phương đó."
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-indigo-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {solidType === 'box' ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Chu vi mặt đáy của hình hộp chữ nhật là:</p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  ({lengthA} + {widthB}) × 2 = <strong>{pBottom}</strong> (cm)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• a) Diện tích xung quanh của hình hộp chữ nhật là:</p>
                <p className="ml-4 text-slate-700">Lấy chu vi đáy nhân với chiều cao:</p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  {pBottom} × {heightC} = <strong>{sxq}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• Diện tích hai mặt đáy của hình hộp chữ nhật là:</p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  {lengthA} × {widthB} × 2 = <strong>{sBottom * 2}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• b) Diện tích toàn phần của hình hộp chữ nhật là:</p>
                <p className="ml-4 text-slate-700">Lấy diện tích xung quanh cộng với diện tích hai mặt đáy:</p>
                <p className="ml-4 font-mono font-bold text-sky-800 text-sm">
                  {sxq} + {sBottom * 2} = <strong>{stp}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• c) Thể tích của hình hộp chữ nhật là:</p>
                <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                  {lengthA} × {widthB} × {heightC} = <strong>{vol}</strong> (cm³)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: a) <strong>{sxq} cm²</strong>; b) <strong>{stp} cm²</strong>; c) <strong>{vol} cm³</strong>
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Diện tích một mặt của hình lập phương là:</p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  {cubeSide} × {cubeSide} = <strong>{cubeSide * cubeSide}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• a) Diện tích xung quanh của hình lập phương là:</p>
                <p className="ml-4 text-slate-700">Lấy diện tích một mặt nhân với 4:</p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  {cubeSide * cubeSide} × 4 = <strong>{sxq}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• b) Diện tích toàn phần của hình lập phương là:</p>
                <p className="ml-4 text-slate-700">Lấy diện tích một mặt nhân với 6:</p>
                <p className="ml-4 font-mono font-bold text-sky-800 text-sm">
                  {cubeSide * cubeSide} × 6 = <strong>{stp}</strong> (cm²)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• c) Thể tích của hình lập phương là:</p>
                <p className="ml-4 text-slate-700">Lấy cạnh nhân cạnh rồi nhân cạnh:</p>
                <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                  {cubeSide} × {cubeSide} × {cubeSide} = <strong>{vol}</strong> (cm³)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: a) <strong>{sxq} cm²</strong>; b) <strong>{stp} cm²</strong>; c) <strong>{vol} cm³</strong>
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
                solidType === 'box'
                  ? `Một hình hộp chữ nhật có chiều dài ${lengthA}cm, chiều rộng ${widthB}cm, chiều cao ${heightC}cm. Tính diện tích xung quanh, toàn phần và thể tích.`
                  : `Một hình lập phương có cạnh ${cubeSide}cm. Tính diện tích xung quanh, toàn phần và thể tích.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
