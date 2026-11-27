import React, { useState } from 'react';
import {
  RotateCcw,
  Sparkles,
  Layers,
  PieChart,
  Compass,
  ArrowRightLeft,
  Car,
  Trees,
  Scale,
  Percent,
  Clock,
  Briefcase,
  Grid3X3,
  Play,
  Pause,
} from 'lucide-react';
import { LatexRenderer } from './LatexRenderer';
import { getExactFraction, formatExactQuotientString } from '../utils/exactMath';

interface InteractiveMathManipulativeProps {
  lessonTitle: string;
  gradeLevel: string;
  interactiveType?:
    | 'placeValue'
    | 'fraction'
    | 'angle'
    | 'unitLadder'
    | 'motion'
    | 'treePlanting'
    | 'sumDiff'
    | 'ratio'
    | 'average'
    | 'age'
    | 'work'
    | 'geometryGrid';
}

export const InteractiveMathManipulative: React.FC<InteractiveMathManipulativeProps> = ({
  lessonTitle,
  gradeLevel,
  interactiveType,
}) => {
  // Infer tool from title or prop
  const inferDefaultTool = (): string => {
    if (interactiveType) return interactiveType;
    const lower = lessonTitle.toLowerCase();
    if (lower.includes('chuyển động') || lower.includes('vận tốc') || lower.includes('ngược chiều') || lower.includes('cùng chiều') || lower.includes('dòng nước')) return 'motion';
    if (lower.includes('trồng cây')) return 'treePlanting';
    if (lower.includes('phân số') || lower.includes('hỗn số')) return 'fraction';
    if (lower.includes('góc') || lower.includes('độ')) return 'angle';
    if (lower.includes('tổng và hiệu') || lower.includes('tổng - hiệu') || lower.includes('nhiều hơn ít hơn')) return 'sumDiff';
    if (lower.includes('tổng và tỉ') || lower.includes('tổng - tỉ') || lower.includes('hiệu và tỉ') || lower.includes('hiệu - tỉ') || lower.includes('tỉ số')) return 'ratio';
    if (lower.includes('trung bình cộng')) return 'average';
    if (lower.includes('tuổi')) return 'age';
    if (lower.includes('công việc') || lower.includes('năng suất')) return 'work';
    if (lower.includes('diện tích') || lower.includes('chu vi') || lower.includes('hình bình hành') || lower.includes('hình thoi') || lower.includes('tam giác') || lower.includes('hình thang') || lower.includes('hình tròn')) return 'geometryGrid';
    if (lower.includes('đơn vị') || lower.includes('đổi') || lower.includes('mét') || lower.includes('gam') || lower.includes('thể tích')) return 'unitLadder';
    return 'placeValue';
  };

  const [activeTool, setActiveTool] = useState<string>(inferDefaultTool());

  // 1. PLACE VALUE STATE
  const [digits, setDigits] = useState<{
    tramNghin: number;
    chucNghin: number;
    nghin: number;
    tram: number;
    chuc: number;
    donVi: number;
  }>({
    tramNghin: 2,
    chucNghin: 4,
    nghin: 5,
    tram: 7,
    chuc: 3,
    donVi: 8,
  });

  const updateDigit = (
    key: 'tramNghin' | 'chucNghin' | 'nghin' | 'tram' | 'chuc' | 'donVi',
    delta: number
  ) => {
    setDigits((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(9, prev[key] + delta)),
    }));
  };

  const numberValue =
    digits.tramNghin * 100000 +
    digits.chucNghin * 10000 +
    digits.nghin * 1000 +
    digits.tram * 100 +
    digits.chuc * 10 +
    digits.donVi;

  const formattedNumber = new Intl.NumberFormat('vi-VN').format(numberValue);

  // 2. FRACTION STATE
  const [numerator, setNumerator] = useState<number>(3);
  const [denominator, setDenominator] = useState<number>(4);

  // 3. ANGLE STATE
  const [angleDegrees, setAngleDegrees] = useState<number>(60);

  // 4. UNIT LADDER STATE
  const [unitType, setUnitType] = useState<'length' | 'mass' | 'area' | 'volume'>('length');
  const [unitVal, setUnitVal] = useState<number>(5);
  const [fromUnitIdx, setFromUnitIdx] = useState<number>(1); // m
  const [toUnitIdx, setToUnitIdx] = useState<number>(3); // cm

  const unitTables = {
    length: { units: ['km', 'm', 'dm', 'cm', 'mm'], baseFactors: [1000, 1, 0.1, 0.01, 0.001], step: 10 },
    mass: { units: ['tấn', 'tạ', 'yến', 'kg', 'g'], baseFactors: [1000, 100, 10, 1, 0.001], step: 10 },
    area: { units: ['km²', 'ha', 'm²', 'dm²', 'cm²'], baseFactors: [1000000, 10000, 1, 0.01, 0.0001], step: 100 },
    volume: { units: ['m³', 'dm³ (lít)', 'cm³ (ml)'], baseFactors: [1000, 1, 0.001], step: 1000 },
  };

  // 5. MOTION SIMULATOR STATE
  const [motionType, setMotionType] = useState<'opposite' | 'same'>('opposite');
  const [v1, setV1] = useState<number>(40); // km/h
  const [v2, setV2] = useState<number>(20); // km/h
  const [distanceS, setDistanceS] = useState<number>(120); // km
  const [motionTime, setMotionTime] = useState<number>(0); // hours
  const [isSimPlaying, setIsSimPlaying] = useState<boolean>(false);

  const meetingTime =
    motionType === 'opposite'
      ? distanceS / (v1 + v2)
      : v1 > v2
      ? distanceS / (v1 - v2)
      : 0;

  // 6. TREE PLANTING STATE
  const [roadLength, setRoadLength] = useState<number>(100);
  const [treeInterval, setTreeInterval] = useState<number>(20);
  const [plantingCase, setPlantingCase] = useState<'both' | 'one' | 'none' | 'circle'>('both');

  const numIntervals = Math.floor(roadLength / treeInterval);
  const numTrees =
    plantingCase === 'both'
      ? numIntervals + 1
      : plantingCase === 'one'
      ? numIntervals
      : plantingCase === 'none'
      ? Math.max(0, numIntervals - 1)
      : numIntervals;

  // 7. SUM-DIFF STATE
  const [sumSD, setSumSD] = useState<number>(100);
  const [diffSD, setDiffSD] = useState<number>(20);
  const bigNumSD = (sumSD + diffSD) / 2;
  const smallNumSD = (sumSD - diffSD) / 2;

  // 8. RATIO STATE
  const [ratioMode, setRatioMode] = useState<'sum' | 'diff'>('sum');
  const [partA, setPartA] = useState<number>(2);
  const [partB, setPartB] = useState<number>(3);
  const [totalVal, setTotalVal] = useState<number>(100);

  const onePartVal =
    ratioMode === 'sum'
      ? totalVal / (partA + partB)
      : partA !== partB
      ? totalVal / Math.abs(partA - partB)
      : 0;
  const numA = partA * onePartVal;
  const numB = partB * onePartVal;

  // 9. AVERAGE EQUALIZER
  const [barVals, setBarVals] = useState<number[]>([15, 25, 35, 45]);
  const avgVal = barVals.reduce((a, b) => a + b, 0) / barVals.length;

  // 10. GEOMETRY GRID STATE
  const [geoShape, setGeoShape] = useState<'rect' | 'triangle' | 'trapezoid' | 'circle'>('rect');
  const [geoW, setGeoW] = useState<number>(6);
  const [geoH, setGeoH] = useState<number>(7); // Chiều rộng b = 7
  const [geoTopW, setGeoTopW] = useState<number>(3);
  const [geoRadius, setGeoRadius] = useState<number>(4);

  return (
    <div id="interactive-math-manipulative-root" className="bg-white border-2 border-indigo-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shadow-2xs">
            🧮
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 flex items-center gap-2">
              <span>HỌC CỤ TƯƠNG TÁC TRỰC QUAN</span>
              <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                12 Bộ công cụ thí nghiệm
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Chạm, trượt và kéo thả để trực quan hóa bản chất của dạng toán đang học.
            </p>
          </div>
        </div>

        {/* Tool selector pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl max-w-full overflow-x-auto">
          <button
            id="tool-motion-btn"
            onClick={() => setActiveTool('motion')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'motion' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Car className="w-3.5 h-3.5" /> Xe chạy
          </button>
          <button
            id="tool-sumdiff-btn"
            onClick={() => setActiveTool('sumDiff')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'sumDiff' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" /> Tổng-Hiệu
          </button>
          <button
            id="tool-ratio-btn"
            onClick={() => setActiveTool('ratio')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'ratio' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Percent className="w-3.5 h-3.5" /> Tổng/Hiệu-Tỉ
          </button>
          <button
            id="tool-fraction-btn"
            onClick={() => setActiveTool('fraction')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'fraction' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" /> Phân số
          </button>
          <button
            id="tool-tree-btn"
            onClick={() => setActiveTool('treePlanting')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'treePlanting' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Trees className="w-3.5 h-3.5" /> Trồng cây
          </button>
          <button
            id="tool-placevalue-btn"
            onClick={() => setActiveTool('placeValue')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'placeValue' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Hàng & Lớp
          </button>
          <button
            id="tool-ladder-btn"
            onClick={() => setActiveTool('unitLadder')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'unitLadder' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" /> Đổi đơn vị
          </button>
          <button
            id="tool-angle-btn"
            onClick={() => setActiveTool('angle')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'angle' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> Thước đo góc
          </button>
          <button
            id="tool-geo-btn"
            onClick={() => setActiveTool('geometryGrid')}
            className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
              activeTool === 'geometryGrid' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" /> Hình học S & P
          </button>
        </div>
      </div>

      {/* 1. MOTION SIMULATOR (Toán Chuyển Động Đều) */}
      {activeTool === 'motion' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-sm">Loại chuyển động:</span>
              <button
                onClick={() => { setMotionType('opposite'); setMotionTime(0); }}
                className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                  motionType === 'opposite' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700'
                }`}
              >
                Ngược chiều gặp nhau
              </button>
              <button
                onClick={() => { setMotionType('same'); setMotionTime(0); }}
                className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                  motionType === 'same' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700'
                }`}
              >
                Cùng chiều đuổi kịp
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setMotionTime(0)}
                className="px-2.5 py-1 text-xs font-bold bg-white text-slate-700 border rounded-lg hover:bg-slate-100 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Đặt lại
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-semibold text-blue-700 block">Vận tốc Xe 1 (v₁): {v1} km/h</label>
              <input
                type="range"
                min="10"
                max="80"
                value={v1}
                onChange={(e) => setV1(Number(e.target.value))}
                className="w-full h-1.5 bg-blue-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-rose-700 block">Vận tốc Xe 2 (v₂): {v2} km/h</label>
              <input
                type="range"
                min="5"
                max="70"
                value={v2}
                onChange={(e) => setV2(Number(e.target.value))}
                className="w-full h-1.5 bg-rose-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block">Quãng đường ban đầu (s): {distanceS} km</label>
              <input
                type="range"
                min="30"
                max="240"
                step="10"
                value={distanceS}
                onChange={(e) => setDistanceS(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Time scrubber */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center gap-3">
            <span className="text-xs font-bold text-indigo-900 whitespace-nowrap">
              ⏱ Thời gian trôi qua (t): {motionTime.toFixed(1)} giờ
            </span>
            <input
              type="range"
              min="0"
              max={Math.max(1, meetingTime * 1.3).toFixed(1)}
              step="0.1"
              value={motionTime}
              onChange={(e) => setMotionTime(Number(e.target.value))}
              className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
            />
            <button
              onClick={() => setMotionTime(meetingTime)}
              className="px-2.5 py-1 text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg whitespace-nowrap hover:bg-indigo-100"
            >
              Đến lúc gặp
            </button>
          </div>

          {/* Live SVG Road & Cars Animation */}
          <div className="relative bg-slate-900 rounded-2xl p-4 overflow-hidden shadow-inner min-h-[140px] flex flex-col justify-between">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Điểm A (0 km)</span>
              <span className="text-emerald-400 font-bold">
                {(() => {
                  const activeSpeed = motionType === 'opposite' ? v1 + v2 : Math.max(1, v1 - v2);
                  const mFrac = getExactFraction(distanceS, activeSpeed);
                  const tMin = (distanceS * 60) / activeSpeed;
                  const isMinInt = Math.abs(tMin - Math.round(tMin)) < 0.001;
                  const roundMin = Math.round(tMin);
                  const h = Math.floor(roundMin / 60);
                  const m = roundMin % 60;
                  const fracStr = mFrac.isInteger ? `${mFrac.num} giờ` : `${mFrac.num}/${mFrac.den} giờ`;
                  const timeDetail = isMinInt ? ` (${h > 0 ? `${h} giờ ` : ''}${m} phút)` : '';

                  if (motionType === 'opposite') {
                    return `Thời gian gặp nhau: t = ${distanceS} : (${v1} + ${v2}) = ${fracStr}${timeDetail}`;
                  }
                  if (v1 > v2) {
                    return `Thời gian đuổi kịp: t = ${distanceS} : (${v1} - ${v2}) = ${fracStr}${timeDetail}`;
                  }
                  return 'Xe 1 chạy chậm hơn nên không đuổi kịp!';
                })()}
              </span>
              <span>Điểm B ({distanceS} km)</span>
            </div>

            {/* Road */}
            <div className="relative w-full h-12 bg-slate-800 rounded-xl border-y-2 border-dashed border-yellow-500/40 my-2 flex items-center">
              {/* Car 1 */}
              {(() => {
                const pos1 = Math.min(100, Math.max(0, ((v1 * motionTime) / distanceS) * 100));
                return (
                  <div
                    className="absolute transition-all duration-75 flex flex-col items-center"
                    style={{ left: `${pos1}%`, transform: 'translateX(-50%)' }}
                  >
                    <span className="text-[10px] font-bold text-blue-300 whitespace-nowrap bg-blue-900/80 px-1 rounded">
                      Xe 1: {(v1 * motionTime).toFixed(1)}km
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
                      🚗
                    </div>
                  </div>
                );
              })()}

              {/* Car 2 */}
              {(() => {
                const pos2 =
                  motionType === 'opposite'
                    ? Math.max(0, 100 - ((v2 * motionTime) / distanceS) * 100)
                    : Math.min(100, ((v2 * motionTime) / distanceS) * 100);
                return (
                  <div
                    className="absolute transition-all duration-75 flex flex-col items-center"
                    style={{ left: `${pos2}%`, transform: 'translateX(-50%)' }}
                  >
                    <span className="text-[10px] font-bold text-rose-300 whitespace-nowrap bg-rose-900/80 px-1 rounded">
                      Xe 2: {(v2 * motionTime).toFixed(1)}km
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
                      🏍️
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Math Formula Card */}
            <div className="bg-slate-800/80 rounded-xl p-2.5 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-2 font-mono">
              <span>
                {motionType === 'opposite' ? 'Vận tốc tổng: ' : 'Vận tốc hiệu: '}
                <strong className="text-yellow-400">
                  {motionType === 'opposite' ? `${v1} + ${v2} = ${v1 + v2} km/h` : `${v1} - ${v2} = ${v1 - v2} km/h`}
                </strong>
              </span>
              <span>
                Khoảng cách còn lại: <strong className="text-cyan-400">
                  {motionType === 'opposite'
                    ? Math.max(0, distanceS - (v1 + v2) * motionTime).toFixed(1)
                    : Math.max(0, distanceS - (v1 - v2) * motionTime).toFixed(1)}{' '}
                  km
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. SUM - DIFF BAR MODEL (Toán Tổng - Hiệu) */}
      {activeTool === 'sumDiff' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold text-indigo-900 block">Tổng hai số (S): {sumSD}</label>
              <input
                type="range"
                min="20"
                max="200"
                step="2"
                value={sumSD}
                onChange={(e) => setSumSD(Number(e.target.value))}
                className="w-full h-1.5 bg-indigo-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-rose-800 block">Hiệu hai số (H): {diffSD}</label>
              <input
                type="range"
                min="0"
                max={Math.min(80, sumSD)}
                step="2"
                value={diffSD}
                onChange={(e) => setDiffSD(Number(e.target.value))}
                className="w-full h-1.5 bg-rose-100 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Interactive Bar Model */}
          <div className="bg-white p-5 rounded-2xl border border-indigo-100 space-y-4">
            <h4 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">
              SƠ ĐỒ ĐOẠN THẲNG TRỰC QUAN
            </h4>

            {/* Big Number Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-blue-900">
                <span>Số lớn: <strong className="text-blue-700 text-sm">{bigNumSD}</strong></span>
                <span className="text-slate-400">(Gồm số bé + {diffSD})</span>
              </div>
              <div className="flex h-9 rounded-xl overflow-hidden border-2 border-blue-400 bg-blue-50 font-bold text-xs items-center shadow-xs">
                <div
                  className="bg-blue-500 text-white h-full flex items-center justify-center transition-all"
                  style={{ width: `${(smallNumSD / sumSD) * 100}%` }}
                >
                  Phần = Số bé ({smallNumSD})
                </div>
                <div
                  className="bg-amber-400 text-slate-900 h-full flex items-center justify-center transition-all"
                  style={{ width: `${(diffSD / sumSD) * 100}%` }}
                >
                  Hiệu (+{diffSD})
                </div>
              </div>
            </div>

            {/* Small Number Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-emerald-900">
                <span>Số bé: <strong className="text-emerald-700 text-sm">{smallNumSD}</strong></span>
              </div>
              <div
                className="h-9 rounded-xl overflow-hidden border-2 border-emerald-400 bg-emerald-500 text-white font-bold text-xs flex items-center justify-center transition-all shadow-xs"
                style={{ width: `${(smallNumSD / sumSD) * 100}%` }}
              >
                Số bé ({smallNumSD})
              </div>
            </div>

            {/* Calculation Formulas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="bg-blue-50 p-3 rounded-xl border border-blue-200">
                <strong className="text-blue-900 block font-bold">Cách 1: Tìm Số lớn trước</strong>
                <code className="text-blue-800 block mt-1">
                  Số lớn = (Tổng + Hiệu) : 2 = ({sumSD} + {diffSD}) : 2 = <strong>{bigNumSD}</strong>
                </code>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                <strong className="text-emerald-900 block font-bold">Cách 2: Tìm Số bé trước</strong>
                <code className="text-emerald-800 block mt-1">
                  Số bé = (Tổng - Hiệu) : 2 = ({sumSD} - {diffSD}) : 2 = <strong>{smallNumSD}</strong>
                </code>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. RATIO BAR MODEL (Toán Tổng - Tỉ & Hiệu - Tỉ) */}
      {activeTool === 'ratio' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRatioMode('sum')}
                className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                  ratioMode === 'sum' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700'
                }`}
              >
                Toán Tổng - Tỉ
              </button>
              <button
                onClick={() => setRatioMode('diff')}
                className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                  ratioMode === 'diff' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700'
                }`}
              >
                Toán Hiệu - Tỉ
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold text-blue-900 block">Số phần số bé: {partA} phần</label>
              <input
                type="range"
                min="1"
                max="6"
                value={partA}
                onChange={(e) => setPartA(Number(e.target.value))}
                className="w-full h-1.5 bg-blue-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-purple-900 block">Số phần số lớn: {partB} phần</label>
              <input
                type="range"
                min="2"
                max="8"
                value={partB}
                onChange={(e) => setPartB(Number(e.target.value))}
                className="w-full h-1.5 bg-purple-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-900 block">
                {ratioMode === 'sum' ? `Tổng = ${totalVal}` : `Hiệu = ${totalVal}`}
              </label>
              <input
                type="range"
                min="10"
                max="180"
                step="5"
                value={totalVal}
                onChange={(e) => setTotalVal(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-indigo-100 space-y-3">
            {(() => {
              const activeDiv = ratioMode === 'sum' ? partA + partB : Math.max(1, Math.abs(partB - partA));
              const onePartFrac = getExactFraction(totalVal, activeDiv);
              const onePartText = formatExactQuotientString(onePartFrac.num, onePartFrac.den);
              const numAFrac = getExactFraction(totalVal * partA, activeDiv);
              const numAText = formatExactQuotientString(numAFrac.num, numAFrac.den);
              const numBFrac = getExactFraction(totalVal * partB, activeDiv);
              const numBText = formatExactQuotientString(numBFrac.num, numBFrac.den);

              return (
                <>
                  <div className="text-xs font-semibold text-slate-600">
                    Giá trị 1 phần ={' '}
                    <strong className="text-indigo-700 text-sm">
                      {totalVal} : {ratioMode === 'sum' ? `${partA} + ${partB} = ${partA + partB}` : `${partB} - ${partA} = ${partB - partA}`} = {onePartText}
                    </strong>
                  </div>

                  {/* Visual Segments */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-xs font-bold text-blue-800">Số bé ({partA}p):</span>
                      <div className="flex gap-1 flex-wrap">
                        {Array.from({ length: partA }).map((_, i) => (
                          <div
                            key={i}
                            className="px-2 h-7 rounded-lg bg-blue-500 text-white font-bold text-[11px] flex items-center justify-center shadow-xs"
                          >
                            {onePartText}
                          </div>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-blue-700 whitespace-nowrap">= {numAText}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-16 text-xs font-bold text-purple-800">Số lớn ({partB}p):</span>
                      <div className="flex gap-1 flex-wrap">
                        {Array.from({ length: partB }).map((_, i) => (
                          <div
                            key={i}
                            className="px-2 h-7 rounded-lg bg-purple-500 text-white font-bold text-[11px] flex items-center justify-center shadow-xs"
                          >
                            {onePartText}
                          </div>
                        ))}
                      </div>
                      <span className="text-xs font-bold text-purple-700 whitespace-nowrap">= {numBText}</span>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* 4. FRACTION MODEL */}
      {activeTool === 'fraction' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold text-indigo-900 block">Tử số: {numerator}</label>
              <input
                type="range"
                min="0"
                max={denominator}
                value={numerator}
                onChange={(e) => setNumerator(Number(e.target.value))}
                className="w-full h-1.5 bg-indigo-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-purple-900 block">Mẫu số: {denominator}</label>
              <input
                type="range"
                min="1"
                max="12"
                value={denominator}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setDenominator(d);
                  if (numerator > d) setNumerator(d);
                }}
                className="w-full h-1.5 bg-purple-100 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fraction Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-700 block">Mô hình thanh chữ nhật:</span>
              <div className="flex h-10 border-2 border-indigo-500 rounded-xl overflow-hidden bg-slate-100">
                {Array.from({ length: denominator }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 border-r border-indigo-300 last:border-r-0 flex items-center justify-center font-bold text-xs transition-colors ${
                      i < numerator ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    1/{denominator}
                  </div>
                ))}
              </div>
              <div className="text-center font-bold text-indigo-700 text-sm">
                Phân số: {numerator}/{denominator}
                {getExactFraction(numerator, denominator).isTerminating ? (
                  <span> = {getExactFraction(numerator, denominator).decimalValue}</span>
                ) : (
                  <span> (giữ nguyên phân số tối giản: {formatExactQuotientString(numerator, denominator)})</span>
                )}
                {getExactFraction(numerator * 100, denominator).isTerminating ? (
                  <span> = {getExactFraction(numerator * 100, denominator).decimalValue}%</span>
                ) : null}
              </div>
            </div>

            {/* Fraction Pie */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
              <span className="text-xs font-bold text-slate-700 block mb-2">Biểu đồ hình tròn:</span>
              <svg width="120" height="120" viewBox="0 0 100 100" className="transform -rotate-90">
                <circle cx="50" cy="50" r="40" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
                <circle
                  cx="50"
                  cy="50"
                  r="20"
                  fill="transparent"
                  stroke="#4f46e5"
                  strokeWidth="40"
                  strokeDasharray={`${(numerator / denominator) * (2 * Math.PI * 20)} ${
                    2 * Math.PI * 20
                  }`}
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* 5. TREE PLANTING (Toán Trồng Cây) */}
      {activeTool === 'treePlanting' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPlantingCase('both')}
              className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                plantingCase === 'both' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700'
              }`}
            >
              Trồng cả 2 đầu (+1 cây)
            </button>
            <button
              onClick={() => setPlantingCase('one')}
              className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                plantingCase === 'one' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700'
              }`}
            >
              Trồng 1 đầu (= số khoảng)
            </button>
            <button
              onClick={() => setPlantingCase('none')}
              className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                plantingCase === 'none' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700'
              }`}
            >
              Không trồng 2 đầu (-1 cây)
            </button>
            <button
              onClick={() => setPlantingCase('circle')}
              className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                plantingCase === 'circle' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700'
              }`}
            >
              Khép kín vòng tròn
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold text-slate-900 block">Chiều dài đoạn đường: {roadLength} m</label>
              <input
                type="range"
                min="40"
                max="200"
                step="20"
                value={roadLength}
                onChange={(e) => setRoadLength(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-900 block">Khoảng cách giữa 2 cây: {treeInterval} m</label>
              <input
                type="range"
                min="10"
                max="40"
                step="5"
                value={treeInterval}
                onChange={(e) => setTreeInterval(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-100 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-emerald-900 text-emerald-100 p-4 rounded-xl space-y-3 font-mono">
            <div className="flex justify-between text-xs font-bold border-b border-emerald-800 pb-2">
              <span>Số khoảng cách = {roadLength} : {treeInterval} = <strong>{numIntervals} khoảng</strong></span>
              <span className="text-yellow-300">Tổng số cây = <strong>{numTrees} cây</strong></span>
            </div>

            {/* Tree visualizer */}
            <div className="flex items-center justify-between gap-1 pt-2 overflow-x-auto">
              {Array.from({ length: numIntervals + 1 }).map((_, i) => {
                const isPlanted =
                  plantingCase === 'both'
                    ? true
                    : plantingCase === 'one'
                    ? i < numIntervals
                    : plantingCase === 'none'
                    ? i > 0 && i < numIntervals
                    : true;
                return (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-2xl">{isPlanted ? '🌳' : '⭕'}</span>
                    <span className="text-[10px] text-emerald-300">{i * treeInterval}m</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. PLACE VALUE (Hàng & Lớp) */}
      {activeTool === 'placeValue' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="grid grid-cols-6 gap-2 text-center">
            {[
              { label: 'Trăm nghìn', key: 'tramNghin' as const },
              { label: 'Chục nghìn', key: 'chucNghin' as const },
              { label: 'Nghìn', key: 'nghin' as const },
              { label: 'Trăm', key: 'tram' as const },
              { label: 'Chục', key: 'chuc' as const },
              { label: 'Đơn vị', key: 'donVi' as const },
            ].map((col) => (
              <div key={col.key} className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-500 block truncate">{col.label}</span>
                <div className="text-xl font-extrabold text-indigo-700 my-1">{digits[col.key]}</div>
                <div className="flex justify-center gap-1">
                  <button
                    onClick={() => updateDigit(col.key, 1)}
                    className="w-6 h-6 rounded bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100"
                  >
                    +
                  </button>
                  <button
                    onClick={() => updateDigit(col.key, -1)}
                    className="w-6 h-6 rounded bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
                  >
                    -
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-indigo-900 text-white p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-indigo-300 block">Số được tạo thành:</span>
              <span className="text-2xl font-black text-yellow-300 font-mono">{formattedNumber}</span>
            </div>
            <div className="text-xs text-indigo-200">
              = {digits.tramNghin * 100000} + {digits.chucNghin * 10000} + {digits.nghin * 1000} + {digits.tram * 100} + {digits.chuc * 10} + {digits.donVi}
            </div>
          </div>
        </div>
      )}

      {/* 7. UNIT LADDER (Đổi đơn vị) */}
      {activeTool === 'unitLadder' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="flex gap-2">
            {(['length', 'mass', 'area', 'volume'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setUnitType(t); setFromUnitIdx(0); setToUnitIdx(1); }}
                className={`px-3 py-1 text-xs font-bold rounded-lg border capitalize ${
                  unitType === t ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700'
                }`}
              >
                {t === 'length' ? 'Độ dài' : t === 'mass' ? 'Khối lượng' : t === 'area' ? 'Diện tích' : 'Thể tích'}
              </button>
            ))}
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center gap-3">
            <input
              type="number"
              value={unitVal}
              onChange={(e) => setUnitVal(Number(e.target.value))}
              className="w-24 px-3 py-1.5 border rounded-lg text-sm font-bold"
            />
            <select
              value={fromUnitIdx}
              onChange={(e) => setFromUnitIdx(Number(e.target.value))}
              className="px-3 py-1.5 border rounded-lg text-sm font-bold bg-slate-50"
            >
              {unitTables[unitType].units.map((u, i) => (
                <option key={u} value={i}>
                  {u}
                </option>
              ))}
            </select>
            <span className="font-bold text-slate-400">=</span>
            <span className="text-lg font-black text-indigo-700 font-mono">
              {(
                (unitVal * unitTables[unitType].baseFactors[fromUnitIdx]) /
                unitTables[unitType].baseFactors[toUnitIdx]
              ).toLocaleString('vi-VN')}
            </span>
            <select
              value={toUnitIdx}
              onChange={(e) => setToUnitIdx(Number(e.target.value))}
              className="px-3 py-1.5 border rounded-lg text-sm font-bold bg-slate-50"
            >
              {unitTables[unitType].units.map((u, i) => (
                <option key={u} value={i}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 8. ANGLE (Thước đo độ & Góc) */}
      {activeTool === 'angle' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700">Góc: {angleDegrees}°</span>
            <input
              type="range"
              min="0"
              max="180"
              value={angleDegrees}
              onChange={(e) => setAngleDegrees(Number(e.target.value))}
              className="w-full h-1.5 bg-indigo-100 rounded-lg cursor-pointer"
            />
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 whitespace-nowrap">
              {angleDegrees < 90
                ? 'Góc Nhọn'
                : angleDegrees === 90
                ? 'Góc Vuông'
                : angleDegrees < 180
                ? 'Góc Tù'
                : 'Góc Bẹt'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 flex justify-center items-center">
            <svg width="220" height="120" viewBox="0 0 220 120">
              {/* Protractor Arc */}
              <path d="M 20 100 A 90 90 0 0 1 200 100 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
              {/* Base line */}
              <line x1="110" y1="100" x2="200" y2="100" stroke="#1e293b" strokeWidth="3" />
              {/* Rotating Ray */}
              <line
                x1="110"
                y1="100"
                x2={110 + 90 * Math.cos((-angleDegrees * Math.PI) / 180)}
                y2={100 + 90 * Math.sin((-angleDegrees * Math.PI) / 180)}
                stroke="#4f46e5"
                strokeWidth="3.5"
              />
              <circle cx="110" cy="100" r="4" fill="#4f46e5" />
            </svg>
          </div>
        </div>
      )}

      {/* 9. GEOMETRY GRID (Diện tích & Chu vi) */}
      {activeTool === 'geometryGrid' && (
        <div className="space-y-4 bg-slate-50 border border-indigo-100 p-4 sm:p-5 rounded-2xl">
          <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <label className="text-xs font-bold text-slate-700 block">Đáy / Chiều dài (a): {geoW} cm</label>
              <input
                type="range"
                min="2"
                max="12"
                value={geoW}
                onChange={(e) => setGeoW(Number(e.target.value))}
                className="w-full h-1.5 bg-indigo-100 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block">Chiều rộng (b) / Chiều cao (h): b = {geoH} cm</label>
              <input
                type="range"
                min="2"
                max="8"
                value={geoH}
                onChange={(e) => setGeoH(Number(e.target.value))}
                className="w-full h-1.5 bg-indigo-100 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-indigo-950 text-white p-4 rounded-xl flex flex-wrap justify-between items-center gap-3">
            <div>
              <span className="text-xs text-indigo-300 block">Hình chữ nhật (dài a = {geoW} cm, rộng b = {geoH} cm):</span>
              <span className="text-sm font-bold text-yellow-300">
                P = (a + b) × 2 = ({geoW} + {geoH}) × 2 = {(geoW + geoH) * 2} cm | S = a × b = {geoW} × {geoH} = {geoW * geoH} cm²
              </span>
            </div>
            <div>
              <span className="text-xs text-indigo-300 block">Hình tam giác:</span>
              <span className="text-sm font-bold text-cyan-300">
                S = ({geoW} × {geoH}) : 2 = {((geoW * geoH) / 2).toFixed(1)} cm²
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
