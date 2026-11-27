import React, { useState, useRef, useCallback } from 'react';
import {
  Compass,
  BookOpen,
  CheckCircle2,
  Brain,
  ArrowLeftRight,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface AngleVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export type BaseRaySide = 'right' | 'left';
export type AngleMarkStyle = 'arc-arrow' | 'arc-double' | 'sector-filled' | 'both-angles';

export const AngleVisualizer: React.FC<AngleVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [angleDeg, setAngleDeg] = useState<number>(101);
  const [baseRaySide, setBaseRaySide] = useState<BaseRaySide>('left');
  const [markStyle, setMarkStyle] = useState<AngleMarkStyle>('arc-arrow');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Supplementary angle
  const suppAngleDeg = 180 - angleDeg;

  // Determine angle type
  let angleType = 'Góc nhọn';
  let angleDesc = 'Bé hơn góc vuông (0° < góc < 90°)';
  let angleColor = 'text-blue-600 bg-blue-50 border-blue-200';

  if (angleDeg === 0) {
    angleType = 'Góc không';
    angleDesc = 'Bằng 0° (hai cạnh Ox và Oy trùng nhau)';
    angleColor = 'text-slate-600 bg-slate-100 border-slate-300';
  } else if (angleDeg === 90) {
    angleType = 'Góc vuông';
    angleDesc = 'Bằng đúng 90° (hai cạnh vuông góc với nhau)';
    angleColor = 'text-emerald-700 bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500';
  } else if (angleDeg === 180) {
    angleType = 'Góc bẹt';
    angleDesc = 'Bằng 180° (bằng 2 góc vuông, hai cạnh là hai tia đối nhau)';
    angleColor = 'text-rose-700 bg-rose-50 border-rose-300 ring-2 ring-rose-500';
  } else if (angleDeg > 90) {
    angleType = 'Góc tù';
    angleDesc = 'Lớn hơn góc vuông và bé hơn góc bẹt (90° < góc < 180°)';
    angleColor = 'text-amber-700 bg-amber-50 border-amber-200';
  }

  // Supplementary angle type
  let suppType = 'Góc nhọn';
  if (suppAngleDeg === 90) suppType = 'Góc vuông';
  else if (suppAngleDeg === 180) suppType = 'Góc bẹt';
  else if (suppAngleDeg > 90) suppType = 'Góc tù';

  // Protractor SVG geometric dimensions
  const radius = 140;
  const centerX = 200;
  const centerY = 175;

  // Math angle from horizontal right
  const actualThetaDeg = baseRaySide === 'right' ? angleDeg : 180 - angleDeg;
  const rad = (actualThetaDeg * Math.PI) / 180;
  const rayY_X = centerX + radius * Math.cos(-rad);
  const rayY_Y = centerY + radius * Math.sin(-rad);

  // Base ray Ox endpoint
  const rayX_X = baseRaySide === 'right' ? centerX + radius : centerX - radius;
  const rayX_Y = centerY;

  // Opposite ray Ox' endpoint (for supplementary angle)
  const rayOpp_X = baseRaySide === 'right' ? centerX - radius : centerX + radius;
  const rayOpp_Y = centerY;

  // Function to handle interactive dragging / clicking on SVG protractor
  const handlePointerUpdate = useCallback(
    (clientX: number, clientY: number) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      // Map SVG viewBox (400x220)
      const scaleX = 400 / rect.width;
      const scaleY = 220 / rect.height;
      const svgX = x * scaleX;
      const svgY = y * scaleY;

      const dx = svgX - centerX;
      const dy = centerY - svgY;

      if (dy < -10) return;

      const angleRad = Math.atan2(Math.max(0, dy), dx);
      let calculatedDeg = Math.round((angleRad * 180) / Math.PI);
      calculatedDeg = Math.max(0, Math.min(180, calculatedDeg));

      if (baseRaySide === 'right') {
        setAngleDeg(calculatedDeg);
      } else {
        setAngleDeg(180 - calculatedDeg);
      }
    },
    [baseRaySide, centerX, centerY]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    handlePointerUpdate(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    handlePointerUpdate(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
  };

  // Helper to create arc path
  const createArcPath = (r: number, startDeg: number, endDeg: number) => {
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;

    const x1 = centerX + r * Math.cos(-startRad);
    const y1 = centerY + r * Math.sin(-startRad);
    const x2 = centerX + r * Math.cos(-endRad);
    const y2 = centerY + r * Math.sin(-endRad);

    const diff = Math.abs(endDeg - startDeg);
    const largeArcFlag = diff > 180 ? 1 : 0;
    const sweepFlag = endDeg > startDeg ? 0 : 1;

    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;
  };

  const arcR1 = 46;
  const arcR2 = 54;
  const sectorR = 50;

  const mainStartDeg = baseRaySide === 'right' ? 0 : 180;
  const mainEndDeg = actualThetaDeg;

  const suppStartDeg = actualThetaDeg;
  const suppEndDeg = baseRaySide === 'right' ? 180 : 0;

  // Label position on angle bisector
  const midAngleDeg =
    baseRaySide === 'right' ? angleDeg / 2 : 180 - angleDeg / 2;
  const labelRad = (midAngleDeg * Math.PI) / 180;
  const labelR = 66;
  const labelX = centerX + labelR * Math.cos(-labelRad);
  const labelY = centerY + labelR * Math.sin(-labelRad);

  const suppMidAngleDeg =
    baseRaySide === 'right'
      ? 180 - suppAngleDeg / 2
      : suppAngleDeg / 2;
  const suppLabelRad = (suppMidAngleDeg * Math.PI) / 180;
  const suppLabelR = 66;
  const suppLabelX = centerX + suppLabelR * Math.cos(-suppLabelRad);
  const suppLabelY = centerY + suppLabelR * Math.sin(-suppLabelRad);

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-rose-200">
            📐
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>THƯỚC ĐO ĐỘ & CÁC LOẠI GÓC</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                Toán 4 & 5 - Đo góc 2 chiều
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Đo góc theo cả 2 hướng quay (từ phải sang trái hoặc từ trái sang phải), hiển thị ký hiệu góc sắc nét và so sánh góc kề bù.
            </p>
          </div>
        </div>

        {/* Quick angle presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { deg: 30, label: '30° (Nhọn)' },
            { deg: 45, label: '45° (Nhọn)' },
            { deg: 60, label: '60° (Nhọn)' },
            { deg: 90, label: '90° (Vuông)' },
            { deg: 120, label: '120° (Tù)' },
            { deg: 146, label: '146° (Tù)' },
            { deg: 180, label: '180° (Bẹt)' },
          ].map((item) => (
            <button
              key={item.deg}
              onClick={() => setAngleDeg(item.deg)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition cursor-pointer ${
                angleDeg === item.deg
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. CỐT LÕI KIẾN THỨC & QUY TẮC ĐỌC 2 THANG ĐO */}
      <div className="bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-200/90 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-950 font-extrabold text-sm uppercase tracking-wide">
            <BookOpen className="w-4 h-4 text-rose-700" />
            <span>QUY TẮC ĐỌC 2 HÀNG SỐ TRÊN THƯỚC ĐO ĐỘ BÁN NGUYỆT</span>
          </div>
          <span className="text-xs font-bold text-rose-700 bg-white/90 px-2.5 py-0.5 rounded-full border border-rose-200">
            Tránh đọc nhầm góc bù!
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-sky-200 space-y-1">
            <span className="font-bold text-sky-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center text-xs font-black">1</span>
              Thang đo bên phải (Vòng ngoài - 0° bên phải):
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Nếu tia gốc <strong>Ox nằm bên phải</strong>, ta đọc theo thang đo bắt đầu từ <strong>0° bên phải</strong> quay ngược chiều kim đồng hồ đến tia Oy.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-black">2</span>
              Thang đo bên trái (Vòng trong - 0° bên trái):
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Nếu tia gốc <strong>Ox nằm bên trái</strong>, ta đọc theo thang đo bắt đầu từ <strong>0° bên trái</strong> quay theo chiều kim đồng hồ đến tia Oy.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-purple-200 space-y-1">
            <span className="font-bold text-purple-900 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs font-black">3</span>
              Mối quan hệ 2 góc kề bù (180°):
            </span>
            <p className="text-slate-700 text-xs leading-relaxed">
              Cùng 1 vị trí tia Oy, nếu đọc từ phải là góc tù <strong>{angleDeg}°</strong> thì đọc từ trái sẽ là góc nhọn <strong>{suppAngleDeg}°</strong> vì tổng luôn bằng <strong>180°</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 3. BẢNG ĐIỀU KHIỂN & CHUYỂN HƯỚNG GÓC QUAY */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-rose-600" /> BỘ ĐIỀU KHIỂN HƯỚNG QUAY & SỐ ĐO GÓC:
          </span>

          {/* Quick toggle direction */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBaseRaySide((prev) => (prev === 'right' ? 'left' : 'right'))}
              className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Đổi hướng tia gốc Ox ({baseRaySide === 'right' ? 'Tia Ox bên phải' : 'Tia Ox bên trái'})
            </button>

            <button
              onClick={() => setAngleDeg(suppAngleDeg)}
              className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Đảo sang góc bù ({suppAngleDeg}°)
            </button>
          </div>
        </div>

        {/* Input sliders and controls */}
        <div className="bg-white p-4 rounded-xl border border-rose-200 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Direct Number Input */}
            <div className="md:col-span-4 flex items-center gap-2">
              <label className="text-xs font-bold text-rose-900 whitespace-nowrap">
                Góc đỉnh O (∠xOy):
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="180"
                  value={angleDeg}
                  onChange={(e) =>
                    setAngleDeg(Math.min(180, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="w-20 px-2 py-1 text-center font-mono font-black text-lg text-rose-700 bg-rose-50 border-2 border-rose-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
                <span className="text-sm font-black text-rose-800">°</span>
              </div>

              {/* Step buttons */}
              <div className="flex gap-1">
                <button
                  onClick={() => setAngleDeg((p) => Math.max(0, p - 5))}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-bold"
                >
                  -5°
                </button>
                <button
                  onClick={() => setAngleDeg((p) => Math.min(180, p + 5))}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-bold"
                >
                  +5°
                </button>
              </div>
            </div>

            {/* Slider */}
            <div className="md:col-span-5 flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400">0°</span>
              <input
                type="range"
                min="0"
                max="180"
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full h-3 bg-rose-100 rounded-lg cursor-pointer accent-rose-600"
              />
              <span className="text-xs font-mono font-bold text-slate-400">180°</span>
            </div>

            {/* Classification badge */}
            <div className="md:col-span-3 flex justify-end">
              <div className={`px-3 py-1.5 rounded-xl border font-bold text-xs text-center w-full ${angleColor}`}>
                {angleType}: {angleDeg}°
              </div>
            </div>
          </div>

          {/* Additional Customization Options: Direction & Angle Mark Style */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
            {/* Direction Selector Radio */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Hướng tia gốc Ox:</span>
              <button
                onClick={() => setBaseRaySide('left')}
                className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                  baseRaySide === 'left'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                Tia Ox bên trái (Từ trái sang phải: 0° ➔ {angleDeg}°)
              </button>
              <button
                onClick={() => setBaseRaySide('right')}
                className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition ${
                  baseRaySide === 'right'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                Tia Ox bên phải (Từ phải sang trái: 0° ➔ {angleDeg}°)
              </button>
            </div>

            {/* Angle Mark Style Selector */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">Ký hiệu góc:</span>
              <select
                value={markStyle}
                onChange={(e) => setMarkStyle(e.target.value as AngleMarkStyle)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-300 font-medium text-xs text-slate-800 focus:ring-2 focus:ring-rose-400 focus:outline-hidden cursor-pointer"
              >
                <option value="arc-arrow">Cung tròn có mũi tên chỉ hướng</option>
                <option value="arc-double">Cung tròn đôi (2 nét)</option>
                <option value="sector-filled">Tô màu diện tích khẩu độ góc</option>
                <option value="both-angles">Đánh dấu cả 2 góc (Góc chính & Góc bù)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN THƯỚC ĐO ĐỘ BÁN NGUYỆT 2 CHIỀU & KÝ HIỆU GÓC */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 border-2 border-rose-400/40 shadow-xl space-y-4 flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-rose-400 font-black">
              Góc đang đo: <strong className="text-white">xOy = {angleDeg}°</strong> ({angleType})
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-amber-300">
              Góc kề bù: <strong>yOx&apos; = {suppAngleDeg}°</strong> ({suppType})
            </span>
          </div>
          <span className="text-emerald-300 font-bold bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
            {angleDesc}
          </span>
        </div>

        {/* Instructions banner */}
        <div className="w-full text-center text-xs text-rose-200/90 bg-rose-950/40 py-1.5 px-3 rounded-xl border border-rose-800/40 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>
            💡 <strong>Mẹo tương tác:</strong> Chạm hoặc kéo rê chuột trực tiếp trên thước đo độ để xoay tia Oy tới góc bất kỳ!
          </span>
        </div>

        {/* SVG Dual-Scale Protractor & Interactive Angle Mark */}
        <div className="relative p-3 bg-slate-950/90 rounded-2xl border-2 border-rose-500/30 shadow-2xl overflow-hidden select-none">
          <svg
            ref={svgRef}
            width="400"
            height="220"
            viewBox="0 0 400 220"
            className="cursor-crosshair touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <defs>
              {/* Radial gradient for angle sector */}
              <radialGradient id="sectorGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#fb7185" stopOpacity="0.1" />
              </radialGradient>
              <radialGradient id="suppSectorGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.08" />
              </radialGradient>

              {/* Arrow markers for angle arc */}
              <marker
                id="arrowRight"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
              </marker>
              <marker
                id="arrowLeft"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 10 1 L 0 5 L 10 9 z" fill="#fb7185" />
              </marker>
              <marker
                id="arrowSupp"
                viewBox="0 0 10 10"
                refX="5"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
              </marker>
            </defs>

            {/* Protractor outer semicircle background */}
            <path
              d={`M ${centerX - 160} ${centerY} A 160 160 0 0 1 ${centerX + 160} ${centerY} Z`}
              fill="rgba(30, 41, 59, 0.6)"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            {/* Protractor scale arc */}
            <path
              d={`M ${centerX - 145} ${centerY} A 145 145 0 0 1 ${centerX + 145} ${centerY} Z`}
              fill="rgba(244, 63, 94, 0.05)"
              stroke="#f43f5e"
              strokeWidth="2"
            />

            {/* Inner scale boundary arc */}
            <path
              d={`M ${centerX - 110} ${centerY} A 110 110 0 0 1 ${centerX + 110} ${centerY} Z`}
              fill="none"
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Degree ticks and Dual Scale Numbers (Outer & Inner) */}
            {Array.from({ length: 37 }).map((_, i) => {
              const degFromRight = i * 5;
              const isMajor = degFromRight % 30 === 0;
              const isMedium = degFromRight % 10 === 0;
              const is45 = degFromRight === 45 || degFromRight === 135;

              const rOuter1 = 145;
              const rOuter2 = isMajor ? 128 : isMedium ? 134 : is45 ? 132 : 139;

              const radT = (degFromRight * Math.PI) / 180;
              const x1 = centerX + rOuter1 * Math.cos(-radT);
              const y1 = centerY + rOuter1 * Math.sin(-radT);
              const x2 = centerX + rOuter2 * Math.cos(-radT);
              const y2 = centerY + rOuter2 * Math.sin(-radT);

              const outerVal = degFromRight;
              const innerVal = 180 - degFromRight;

              return (
                <g key={degFromRight}>
                  {/* Tick line */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      isMajor
                        ? '#fda4af'
                        : isMedium
                        ? '#f43f5e'
                        : is45
                        ? '#f59e0b'
                        : '#64748b'
                    }
                    strokeWidth={isMajor ? 2 : isMedium ? 1.5 : 1}
                  />

                  {/* Outer scale text (0° right to 180° left) */}
                  {(isMedium || is45) && (
                    <text
                      x={centerX + 118 * Math.cos(-radT)}
                      y={centerY + 118 * Math.sin(-radT)}
                      fill={baseRaySide === 'right' ? '#fecdd3' : '#64748b'}
                      fontSize={isMajor ? (baseRaySide === 'right' ? '10.5' : '9') : '8'}
                      fontWeight={baseRaySide === 'right' || isMajor ? 'bold' : 'normal'}
                      fontFamily="monospace"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {outerVal}°
                    </text>
                  )}

                  {/* Inner scale text (0° left to 180° right) */}
                  {(isMedium || is45) && degFromRight >= 0 && degFromRight <= 180 && (
                    <text
                      x={centerX + 94 * Math.cos(-radT)}
                      y={centerY + 94 * Math.sin(-radT)}
                      fill={baseRaySide === 'left' ? '#fde047' : '#64748b'}
                      fontSize={isMajor ? (baseRaySide === 'left' ? '10.5' : '9') : '8'}
                      fontWeight={baseRaySide === 'left' || isMajor ? 'bold' : 'normal'}
                      fontFamily="monospace"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {innerVal}°
                    </text>
                  )}
                </g>
              );
            })}

            {/* SECTOR FILL IF REQUESTED */}
            {(markStyle === 'sector-filled' || markStyle === 'both-angles') && angleDeg > 0 && angleDeg < 180 && (
              <path
                d={
                  baseRaySide === 'right'
                    ? `M ${centerX} ${centerY} L ${centerX + sectorR} ${centerY} A ${sectorR} ${sectorR} 0 ${
                        angleDeg > 180 ? 1 : 0
                      } 0 ${centerX + sectorR * Math.cos(-rad)} ${
                        centerY + sectorR * Math.sin(-rad)
                      } Z`
                    : `M ${centerX} ${centerY} L ${centerX - sectorR} ${centerY} A ${sectorR} ${sectorR} 0 ${
                        angleDeg > 180 ? 1 : 0
                      } 1 ${centerX + sectorR * Math.cos(-rad)} ${
                        centerY + sectorR * Math.sin(-rad)
                      } Z`
                }
                fill="url(#sectorGrad)"
                stroke="#fb7185"
                strokeWidth="1"
              />
            )}

            {/* SUPPLEMENTARY SECTOR FILL IF both-angles */}
            {markStyle === 'both-angles' && suppAngleDeg > 0 && suppAngleDeg < 180 && (
              <path
                d={
                  baseRaySide === 'right'
                    ? `M ${centerX} ${centerY} L ${centerX + sectorR * Math.cos(-rad)} ${
                        centerY + sectorR * Math.sin(-rad)
                      } A ${sectorR} ${sectorR} 0 0 0 ${centerX - sectorR} ${centerY} Z`
                    : `M ${centerX} ${centerY} L ${centerX + sectorR * Math.cos(-rad)} ${
                        centerY + sectorR * Math.sin(-rad)
                      } A ${sectorR} ${sectorR} 0 0 1 ${centerX + sectorR} ${centerY} Z`
                }
                fill="url(#suppSectorGrad)"
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            )}

            {/* ANGLE ARC / MARKINGS */}
            {angleDeg === 90 ? (
              // Right Angle Square symbol
              <g>
                <path
                  d={
                    baseRaySide === 'right'
                      ? `M ${centerX + 20} ${centerY} L ${centerX + 20} ${centerY - 20} L ${centerX} ${centerY - 20}`
                      : `M ${centerX - 20} ${centerY} L ${centerX - 20} ${centerY - 20} L ${centerX} ${centerY - 20}`
                  }
                  fill="rgba(16, 185, 129, 0.25)"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />
                <circle
                  cx={baseRaySide === 'right' ? centerX + 10 : centerX - 10}
                  cy={centerY - 10}
                  r="2"
                  fill="#10b981"
                />
              </g>
            ) : (
              // General Angle Arc
              angleDeg > 0 &&
              angleDeg < 180 && (
                <g>
                  {/* Single Arc or Arrow Arc */}
                  <path
                    d={createArcPath(arcR1, mainStartDeg, mainEndDeg)}
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="2.5"
                    markerEnd={markStyle === 'arc-arrow' ? 'url(#arrowRight)' : undefined}
                  />

                  {/* Double Arc if requested */}
                  {markStyle === 'arc-double' && (
                    <path
                      d={createArcPath(arcR2, mainStartDeg, mainEndDeg)}
                      fill="none"
                      stroke="#fb7185"
                      strokeWidth="2"
                    />
                  )}

                  {/* Supplementary Arc if both-angles */}
                  {markStyle === 'both-angles' && (
                    <path
                      d={createArcPath(arcR1 - 8, suppStartDeg, suppEndDeg)}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                      markerEnd="url(#arrowSupp)"
                    />
                  )}
                </g>
              )
            )}

            {/* Baseline Full Line (Ox and Ox') */}
            <line
              x1={centerX - radius - 15}
              y1={centerY}
              x2={centerX + radius + 15}
              y2={centerY}
              stroke="#334155"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Active Base Ray Ox */}
            <line
              x1={centerX}
              y1={centerY}
              x2={rayX_X}
              y2={rayX_Y}
              stroke="#38bdf8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Ox Ray Label */}
            <circle cx={rayX_X} cy={rayX_Y} r="4" fill="#38bdf8" />
            <text
              x={baseRaySide === 'right' ? rayX_X + 14 : rayX_X - 18}
              y={rayX_Y + 5}
              fill="#38bdf8"
              fontSize="14"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              Ox
            </text>

            {/* Opposite Ray Ox' (if supplementary shown) */}
            <line
              x1={centerX}
              y1={centerY}
              x2={rayOpp_X}
              y2={rayOpp_Y}
              stroke="#64748b"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <text
              x={baseRaySide === 'right' ? rayOpp_X - 16 : rayOpp_X + 14}
              y={rayOpp_Y + 5}
              fill="#94a3b8"
              fontSize="12"
              fontWeight="bold"
              fontFamily="sans-serif"
            >
              Ox&apos;
            </text>

            {/* Rotating Ray Oy */}
            <line
              x1={centerX}
              y1={centerY}
              x2={rayY_X}
              y2={rayY_Y}
              stroke="#fb7185"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx={rayY_X} cy={rayY_Y} r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
            {/* Oy Ray Label */}
            <text
              x={rayY_X + (actualThetaDeg > 90 ? -16 : 14)}
              y={rayY_Y + (actualThetaDeg > 150 || actualThetaDeg < 30 ? -8 : -10)}
              fill="#fb7185"
              fontSize="14"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              Oy
            </text>

            {/* Center Origin O */}
            <circle cx={centerX} cy={centerY} r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
            <text
              x={centerX - 5}
              y={centerY + 20}
              fill="#ffffff"
              fontSize="14"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              O
            </text>

            {/* Angle Value Label placed on angle bisector */}
            {angleDeg > 15 && angleDeg < 175 && (
              <g transform={`translate(${labelX}, ${labelY})`}>
                <rect
                  x="-22"
                  y="-11"
                  width="44"
                  height="22"
                  rx="6"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke="#fb7185"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="4"
                  fill="#ffffff"
                  fontSize="11"
                  fontWeight="900"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {angleDeg}°
                </text>
              </g>
            )}

            {/* Supplementary Angle Value Label if both-angles mode */}
            {markStyle === 'both-angles' && suppAngleDeg > 20 && suppAngleDeg < 170 && (
              <g transform={`translate(${suppLabelX}, ${suppLabelY})`}>
                <rect
                  x="-20"
                  y="-10"
                  width="40"
                  height="20"
                  rx="5"
                  fill="rgba(15, 23, 42, 0.85)"
                  stroke="#f59e0b"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="3.5"
                  fill="#fde68a"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {suppAngleDeg}°
                </text>
              </g>
            )}

            {/* Scale indicator badges inside SVG */}
            <g transform="translate(15, 18)">
              <rect
                x="0"
                y="0"
                width="142"
                height="22"
                rx="5"
                fill={baseRaySide === 'right' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(30, 41, 59, 0.7)'}
                stroke={baseRaySide === 'right' ? '#fb7185' : '#475569'}
                strokeWidth={baseRaySide === 'right' ? '1.5' : '1'}
              />
              <text
                x="7"
                y="15"
                fill={baseRaySide === 'right' ? '#fecdd3' : '#94a3b8'}
                fontSize="9"
                fontWeight={baseRaySide === 'right' ? 'bold' : 'normal'}
                fontFamily="sans-serif"
              >
                {baseRaySide === 'right' ? '● Vòng ngoài: 0° phải ➔ 180°' : 'Vòng ngoài: 0° phải ➔ 180°'}
              </text>
            </g>

            <g transform="translate(243, 18)">
              <rect
                x="0"
                y="0"
                width="142"
                height="22"
                rx="5"
                fill={baseRaySide === 'left' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(30, 41, 59, 0.7)'}
                stroke={baseRaySide === 'left' ? '#fde047' : '#475569'}
                strokeWidth={baseRaySide === 'left' ? '1.5' : '1'}
              />
              <text
                x="7"
                y="15"
                fill={baseRaySide === 'left' ? '#fde047' : '#94a3b8'}
                fontSize="9"
                fontWeight={baseRaySide === 'left' ? 'bold' : 'normal'}
                fontFamily="sans-serif"
              >
                {baseRaySide === 'left' ? '● Vòng trong: 0° trái ➔ 180°' : 'Vòng trong: 0° trái ➔ 180°'}
              </text>
            </g>
          </svg>
        </div>

        {/* Dynamic comparison cards between Angle and Supplementary Angle */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {/* Main Angle */}
          <div className="p-3.5 bg-slate-900/90 rounded-2xl border-2 border-rose-500/60 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-rose-300 flex items-center gap-1">
                <span>🎯</span> Góc chính ∠xOy ({baseRaySide === 'right' ? 'Đo từ tia Ox bên phải' : 'Đo từ tia Ox bên trái'})
              </span>
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 font-mono font-bold text-xs border border-rose-400/30">
                {angleDeg}°
              </span>
            </div>
            <p className="text-xs text-slate-200">
              Phân loại: <strong className="text-rose-400">{angleType}</strong> ({angleDesc}).
            </p>
          </div>

          {/* Supplementary Angle */}
          <div className="p-3.5 bg-slate-900/90 rounded-2xl border-2 border-amber-500/60 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-300 flex items-center gap-1">
                <span>🔄</span> Góc kề bù ∠yOx&apos; (Đo từ tia đối Ox&apos;)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-400/30">
                {suppAngleDeg}°
              </span>
            </div>
            <p className="text-xs text-slate-200">
              Phân loại: <strong className="text-amber-400">{suppType}</strong> (vì {angleDeg}° + {suppAngleDeg}° = 180°).
            </p>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-rose-50/70 via-white to-orange-50/70 rounded-2xl p-5 border-2 border-rose-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-rose-100">
          <div className="flex items-center gap-2 text-rose-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
            Hình học Lớp 4 & 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-rose-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-rose-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <p>
            Cho góc đỉnh O có cạnh Ox và Oy với số đo góc <strong>xOy = {angleDeg}°</strong>.<br />
            a) Hãy cho biết góc xOy là góc gì (góc nhọn, góc vuông, góc tù hay góc bẹt)? Giải thích vì sao.<br />
            b) So sánh góc xOy với một góc vuông (90°).<br />
            c) Tính số đo góc kề bù yOx&apos; với góc xOy và cho biết góc yOx&apos; là loại góc gì.
          </p>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-rose-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-1.5">
            <p className="font-bold text-slate-900">• Phần a) Phân loại góc xOy:</p>
            <p className="ml-4 text-slate-700">
              Góc xOy có số đo bằng <strong>{angleDeg}°</strong>.
            </p>
            {angleDeg === 0 && (
              <p className="ml-4 text-slate-900 font-bold">
                Vì số đo góc bằng 0° nên hai tia Ox và Oy trùng nhau (<strong>GÓC KHÔNG</strong>).
              </p>
            )}
            {angleDeg > 0 && angleDeg < 90 && (
              <p className="ml-4 text-blue-900 font-bold">
                Vì 0° &lt; {angleDeg}° &lt; 90° nên góc xOy là <strong>GÓC NHỌN</strong> (bé hơn góc vuông).
              </p>
            )}
            {angleDeg === 90 && (
              <p className="ml-4 text-emerald-900 font-bold">
                Vì số đo góc bằng đúng 90° nên góc xOy là <strong>GÓC VUÔNG</strong>. Hai cạnh Ox và Oy vuông góc với nhau (Ox ⊥ Oy).
              </p>
            )}
            {angleDeg > 90 && angleDeg < 180 && (
              <p className="ml-4 text-amber-900 font-bold">
                Vì 90° &lt; {angleDeg}° &lt; 180° nên góc xOy là <strong>GÓC TÙ</strong> (lớn hơn góc vuông và bé hơn góc bẹt).
              </p>
            )}
            {angleDeg === 180 && (
              <p className="ml-4 text-rose-900 font-bold">
                Vì số đo góc bằng 180° nên góc xOy là <strong>GÓC BẸT</strong> (hai cạnh Ox và Oy là hai tia đối nhau và tạo thành một đường thẳng).
              </p>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200">
            <p className="font-bold text-slate-900">• Phần b) So sánh với góc vuông (90°):</p>
            {angleDeg < 90 && (
              <p className="ml-4 text-slate-700">
                Góc xOy bé hơn góc vuông là: 90° - {angleDeg}° = <strong>{90 - angleDeg}°</strong>.
              </p>
            )}
            {angleDeg === 90 && (
              <p className="ml-4 text-slate-700">
                Góc xOy bằng đúng <strong>1 góc vuông</strong> (90°).
              </p>
            )}
            {angleDeg > 90 && (
              <p className="ml-4 text-slate-700">
                Góc xOy lớn hơn góc vuông là: {angleDeg}° - 90° = <strong>{angleDeg - 90}°</strong>.
              </p>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200">
            <p className="font-bold text-slate-900">• Phần c) Tính số đo góc kề bù yOx&apos;:</p>
            <p className="ml-4 text-slate-700">
              Vì góc xOy và góc yOx&apos; là hai góc kề bù nên tổng số đo của chúng bằng 180°:
            </p>
            <p className="ml-4 font-mono font-bold text-purple-950 bg-purple-50 p-2 rounded-xl border border-purple-200 text-center">
              Góc yOx&apos; = 180° - Góc xOy = 180° - {angleDeg}° = {suppAngleDeg}°
            </p>
            <p className="ml-4 text-slate-700">
              ➔ Góc kề bù yOx&apos; có số đo bằng <strong>{suppAngleDeg}°</strong> là <strong>{suppType.toUpperCase()}</strong>.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-wrap justify-between items-center font-bold text-slate-900 text-sm gap-2">
            <span>
              Đáp số: a) <strong>{angleType}</strong>; b) {angleDeg === 90 ? 'Bằng 1 góc vuông' : angleDeg < 90 ? `Bé hơn góc vuông ${90 - angleDeg}°` : `Lớn hơn góc vuông ${angleDeg - 90}°`}; c) Góc yOx&apos; = {suppAngleDeg}° ({suppType})
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Cho góc xOy có số đo bằng ${angleDeg} độ (hướng tia Ox bên ${baseRaySide === 'right' ? 'phải' : 'trái'}). Hãy xác định loại góc, so sánh với góc vuông và tính số đo góc kề bù yOx'.`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
