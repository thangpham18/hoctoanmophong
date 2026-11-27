import React, { useState, useEffect, useRef } from 'react';
import {
  Droplets,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Waves,
  Hammer,
  Play,
  Pause,
  RotateCcw,
  Power,
  Sparkles,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';

interface WorkPipesVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type ScenarioType = 'pipes' | 'work';
type PipeMode = 'both' | 'pipe1' | 'pipe2';

export const WorkPipesVisualizer: React.FC<WorkPipesVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [scenario, setScenario] = useState<ScenarioType>('pipes');

  // Parameters: Time needed for each alone (in hours or days)
  const [time1, setTime1] = useState<number>(3); // Vòi 1 hoặc Người 1 cần 3 giờ
  const [time2, setTime2] = useState<number>(6); // Vòi 2 hoặc Người 2 cần 6 giờ

  // Interactive Pipe Mode: 'both' (cả 2 vòi), 'pipe1' (chỉ vòi 1), 'pipe2' (chỉ vòi 2)
  const [pipeMode, setPipeMode] = useState<PipeMode>('both');

  // Simulation play state & elapsed hours
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [elapsedHours, setElapsedHours] = useState<number>(1);
  const timerRef = useRef<number | null>(null);

  // Rates in 1 hour
  const rate1 = time1 > 0 ? 1 / time1 : 0;
  const rate2 = time2 > 0 ? 1 / time2 : 0;
  const combinedRate = rate1 + rate2;
  const timeTogether = combinedRate > 0 ? 1 / combinedRate : 0;

  // Fraction simplification for combined rate: (time1 + time2) / (time1 * time2)
  const numRaw = time1 + time2;
  const denRaw = time1 * time2;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(numRaw, denRaw);
  const numSimp = numRaw / g;
  const denSimp = denRaw / g;

  // Active rate and target time based on selected pipe mode
  const currentRate =
    pipeMode === 'pipe1' ? rate1 : pipeMode === 'pipe2' ? rate2 : combinedRate;
  const targetFullTime =
    pipeMode === 'pipe1'
      ? time1
      : pipeMode === 'pipe2'
      ? time2
      : timeTogether;

  // Current filled ratio (0 -> 1, max 1)
  const filledRatio = Math.min(1, Math.max(0, elapsedHours * currentRate));
  const filledPercent = Math.round(filledRatio * 100);

  // Animation loop when playing
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setElapsedHours((prev) => {
          const next = prev + 0.1;
          if (next >= targetFullTime) {
            setIsPlaying(false);
            return targetFullTime;
          }
          return next;
        });
      }, 100);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, targetFullTime]);

  // When changing parameters or mode, ensure elapsed hours is within reasonable range
  const handleModeChange = (mode: PipeMode) => {
    setPipeMode(mode);
    setIsPlaying(false);
    // Default to 1 hour to easily observe 1-hour rate
    setElapsedHours(1);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setElapsedHours(0);
  };

  const handleFill1Hour = () => {
    setIsPlaying(false);
    setElapsedHours(1);
  };

  const handleFillComplete = () => {
    setIsPlaying(false);
    setElapsedHours(targetFullTime);
  };

  // Pipes active status
  const isPipe1Flowing = pipeMode === 'pipe1' || pipeMode === 'both';
  const isPipe2Flowing = pipeMode === 'pipe2' || pipeMode === 'both';

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn kịch bản */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-cyan-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-black uppercase tracking-wider">
              Toán có lời văn Lớp 5
            </span>
            <span className="text-xs text-slate-500 font-medium">Quy ước đơn vị toàn phần = 1</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Droplets className="w-6 h-6 text-cyan-600" />
            Mô Hình Vòi Nước & Công Việc Chung
          </h2>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setScenario('pipes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              scenario === 'pipes'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            Vòi Nước Chảy Vào Bể
          </button>
          <button
            onClick={() => setScenario('work')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              scenario === 'work'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            Làm Chung Một Công Việc
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-blue-50/80 rounded-2xl p-4.5 border-2 border-cyan-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-cyan-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-cyan-600" />
          <span>KIẾN THỨC & PHƯƠNG PHÁP GIẢI QUY ƯỚC TOÀN PHẦN BẰNG 1 (LỚP 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-cyan-900 block">① Quy ước công việc/bể:</span>
            <p className="text-slate-700">
              Coi toàn bộ công việc hoặc dung tích bể đầy là <strong>đơn vị 1</strong>.
            </p>
          </div>

          <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-1">
            <span className="font-bold text-blue-900 block">② Năng suất trong 1 giờ (hoặc 1 ngày):</span>
            <div className="text-slate-700 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>- Vòi 1/Người 1 làm được:</span>
                <span>1 : t₁ =</span>
                <MathFraction num="1" den="t₁" />
                <span>(bể/công việc)</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span>- Vòi 2/Người 2 làm được:</span>
                <span>1 : t₂ =</span>
                <MathFraction num="1" den="t₂" />
                <span>(bể/công việc)</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-teal-900 block">③ Thời gian cùng hoàn thành:</span>
            <div className="text-slate-700 space-y-1">
              <div className="flex items-center gap-1 flex-wrap">
                <span>Cả hai cùng làm trong 1 giờ:</span>
                <MathFraction num="1" den="t₁" />
                <span>+</span>
                <MathFraction num="1" den="t₂" />
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <span>Thời gian cùng làm xong:</span>
                <span>1 : (</span>
                <MathFraction num="1" den="t₁" />
                <span>+</span>
                <MathFraction num="1" den="t₂" />
                <span>)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CÁC THÔNG SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-cyan-600" /> NHẬP / GÕ TRỰC TIẾP THỜI GIAN LÀM MỘT MÌNH:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Nhập thời gian để tính tự động thời gian làm chung
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-xl border border-cyan-200 space-y-1">
            <label className="text-xs font-bold text-cyan-950 flex justify-between">
              <span>{scenario === 'pipes' ? 'Thời gian Vòi thứ nhất chảy một mình đầy bể:' : 'Thời gian Người thứ nhất làm một mình xong:'}</span>
              <span className="font-mono font-bold text-cyan-600">{time1} giờ</span>
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={time1}
              onChange={(e) => setTime1(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-cyan-900 bg-cyan-50/50 border border-cyan-300 rounded-lg"
            />
            <input
              type="range"
              min="1"
              max="24"
              value={Math.min(24, time1)}
              onChange={(e) => setTime1(Number(e.target.value))}
              className="w-full accent-cyan-600 cursor-pointer"
            />
          </div>

          <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-1">
            <label className="text-xs font-bold text-blue-950 flex justify-between">
              <span>{scenario === 'pipes' ? 'Thời gian Vòi thứ hai chảy một mình đầy bể:' : 'Thời gian Người thứ hai làm một mình xong:'}</span>
              <span className="font-mono font-bold text-blue-600">{time2} giờ</span>
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={time2}
              onChange={(e) => setTime2(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-blue-900 bg-blue-50/50 border border-blue-300 rounded-lg"
            />
            <input
              type="range"
              min="1"
              max="24"
              value={Math.min(24, time2)}
              onChange={(e) => setTime2(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: BỂ NƯỚC VỚI ĐIỀU KHIỂN TỪNG VÒI CHẢY */}
      <div className="bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 p-5 sm:p-6 rounded-3xl text-white shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <Waves className="w-5 h-5 text-cyan-400" />
            <span className="text-sm font-black uppercase tracking-wider text-cyan-200">
              {scenario === 'pipes' ? 'MÔ PHỎNG VÒI NƯỚC CHẢY VÀO BỂ (TƯƠNG TÁC TỪNG VÒI)' : 'MÔ PHỎNG NĂNG SUẤT LÀM VIỆC TỪNG NGƯỜI & LÀM CHUNG'}
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 flex items-center gap-1.5 flex-wrap">
            <span>Chế độ đang chọn:</span>
            <span className="text-yellow-300">
              {pipeMode === 'pipe1'
                ? `Chỉ Vòi 1 (1h = 1/${time1} bể)`
                : pipeMode === 'pipe2'
                ? `Chỉ Vòi 2 (1h = 1/${time2} bể)`
                : `Cả 2 vòi (1h = ${numSimp}/${denSimp} bể)`}
            </span>
          </div>
        </div>

        {/* CÁC NÚT CHỌN CHO TỪNG VÒI HOẶC CẢ 2 VÒI CHẢY */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <Power className="w-3.5 h-3.5 text-cyan-400" /> BẤM CHỌN VÒI NƯỚC ĐỂ MÔ PHỎNG DÒNG CHẢY:
            </span>
            <span className="text-xs text-slate-400 normal-case font-normal italic">
              * Nhấp vào nút để xem vòi 1 chảy riêng, vòi 2 chảy riêng hoặc cả 2 vòi cùng chảy
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Nút Vòi 1 */}
            <button
              onClick={() => handleModeChange('pipe1')}
              className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 text-left ${
                pipeMode === 'pipe1'
                  ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-lg shadow-cyan-950/50 ring-2 ring-cyan-400/40'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${pipeMode === 'pipe1' ? 'bg-cyan-500 text-slate-950' : 'bg-white/10 text-cyan-400'}`}>
                <Droplets className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm text-cyan-300">
                    {scenario === 'pipes' ? 'Chỉ mở Vòi 1' : 'Chỉ Người 1 làm'}
                  </span>
                  {pipeMode === 'pipe1' && (
                    <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950">
                      Đang chảy
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                  <span>1 giờ =</span>
                  <MathFraction num="1" den={time1} />
                  <span>bể (Đầy: {time1}h)</span>
                </div>
              </div>
            </button>

            {/* Nút Vòi 2 */}
            <button
              onClick={() => handleModeChange('pipe2')}
              className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 text-left ${
                pipeMode === 'pipe2'
                  ? 'bg-blue-500/25 border-blue-400 text-white shadow-lg shadow-blue-950/50 ring-2 ring-blue-400/40'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${pipeMode === 'pipe2' ? 'bg-blue-500 text-slate-950' : 'bg-white/10 text-blue-400'}`}>
                <Droplets className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm text-blue-300">
                    {scenario === 'pipes' ? 'Chỉ mở Vòi 2' : 'Chỉ Người 2 làm'}
                  </span>
                  {pipeMode === 'pipe2' && (
                    <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded bg-blue-400 text-slate-950">
                      Đang chảy
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                  <span>1 giờ =</span>
                  <MathFraction num="1" den={time2} />
                  <span>bể (Đầy: {time2}h)</span>
                </div>
              </div>
            </button>

            {/* Nút Cả 2 vòi */}
            <button
              onClick={() => handleModeChange('both')}
              className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 text-left ${
                pipeMode === 'both'
                  ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-yellow-400/80 text-white shadow-lg shadow-cyan-950/50 ring-2 ring-yellow-400/40'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${pipeMode === 'both' ? 'bg-yellow-400 text-slate-950 font-black' : 'bg-white/10 text-yellow-300'}`}>
                <Waves className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm text-yellow-300">
                    {scenario === 'pipes' ? 'Mở Cả 2 Vòi' : 'Cả 2 cùng làm'}
                  </span>
                  {pipeMode === 'both' && (
                    <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded bg-yellow-400 text-slate-950">
                      Cùng chảy
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                  <span>1 giờ =</span>
                  <MathFraction num={numSimp} den={denSimp} />
                  <span>bể (Đầy: {timeTogether.toFixed(2).replace(/\.00$/, '')}h)</span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* THANH ĐIỀU KHIỂN THỜI GIAN & CHẠY MÔ PHỎNG */}
        <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" /> Tạm dừng
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Bắt đầu cho chảy
                </>
              )}
            </button>

            <button
              onClick={handleFill1Hour}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                elapsedHours === 1 && !isPlaying
                  ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
              }`}
            >
              Chảy đúng 1 giờ
            </button>

            <button
              onClick={handleFillComplete}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                elapsedHours >= targetFullTime && !isPlaying
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
              }`}
            >
              Chảy đầy bể
            </button>

            <button
              onClick={handleReset}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
              title="Xả hết nước (Reset về 0)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Slider chỉnh thời gian chảy */}
          <div className="flex items-center gap-3 w-full md:w-72">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-400">Thời gian đã mở vòi:</span>
                <span className="text-yellow-300 font-mono">
                  {elapsedHours.toFixed(1).replace(/\.0$/, '')} / {targetFullTime.toFixed(2).replace(/\.00$/, '')} giờ
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.max(1, targetFullTime)}
                step="0.1"
                value={Math.min(targetFullTime, elapsedHours)}
                onChange={(e) => {
                  setIsPlaying(false);
                  setElapsedHours(Number(e.target.value));
                }}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* KHUNG BỂ NƯỚC & NĂNG SUẤT CHI TIẾT */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 pt-1">
          {/* Tank visualization SVG */}
          <div className="w-full max-w-md bg-slate-950/40 p-3 rounded-2xl border border-white/5 flex flex-col items-center">
            <svg viewBox="0 0 340 230" className="w-full h-56 select-none">
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="60%" stopColor="#0284c7" />
                  <stop offset="100%" stopColor="#0369a1" />
                </linearGradient>

                <linearGradient id="waterFlowGrad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.9" />
                </linearGradient>

                <linearGradient id="waterFlowGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.9" />
                </linearGradient>

                <radialGradient id="dropGrad1" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="40%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </radialGradient>

                <radialGradient id="dropGrad2" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#eff6ff" />
                  <stop offset="40%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </radialGradient>

                <pattern id="waterWavePattern" width="20" height="6" patternUnits="userSpaceOnUse">
                  <path d="M 0 3 Q 5 0 10 3 T 20 3" fill="none" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.6" />
                </pattern>

                {/* SVG Droplet Definitions with Glossy Highlight */}
                <g id="dropShape1">
                  <path d="M 0 -7 C -3.5 -3, -4.5 2, 0 6 C 4.5 2, 3.5 -3, 0 -7 Z" fill="url(#dropGrad1)" />
                  <ellipse cx="-1.2" cy="-1.5" rx="1.2" ry="2.2" fill="#ffffff" opacity="0.85" transform="rotate(-15 -1.2 -1.5)" />
                </g>
                <g id="dropShape2">
                  <path d="M 0 -7 C -3.5 -3, -4.5 2, 0 6 C 4.5 2, 3.5 -3, 0 -7 Z" fill="url(#dropGrad2)" />
                  <ellipse cx="-1.2" cy="-1.5" rx="1.2" ry="2.2" fill="#ffffff" opacity="0.85" transform="rotate(-15 -1.2 -1.5)" />
                </g>
              </defs>

              {/* Dynamic CSS Keyframes for Realistic Droplet Free-Fall and Splashes */}
              {(() => {
                const maxWaterH = 142;
                const curH = Math.max(0, Math.min(maxWaterH, filledRatio * maxWaterH));
                const waterY = 196 - curH;
                const fallDist = Math.max(12, waterY - 54);

                return (
                  <style>{`
                    @keyframes pipeDropFall1 {
                      0% { transform: translateY(0px) scale(0.6, 0.8); opacity: 0; }
                      12% { opacity: 1; transform: translateY(${fallDist * 0.1}px) scale(0.85, 1.15); }
                      80% { opacity: 1; transform: translateY(${fallDist * 0.85}px) scale(0.95, 1.3); }
                      96% { opacity: 0.9; transform: translateY(${fallDist}px) scale(1.3, 0.5); }
                      100% { opacity: 0; transform: translateY(${fallDist + 2}px) scale(1.5, 0.2); }
                    }
                    @keyframes pipeDropFall2 {
                      0% { transform: translateY(0px) scale(0.6, 0.8); opacity: 0; }
                      12% { opacity: 1; transform: translateY(${fallDist * 0.1}px) scale(0.85, 1.15); }
                      80% { opacity: 1; transform: translateY(${fallDist * 0.85}px) scale(0.95, 1.3); }
                      96% { opacity: 0.9; transform: translateY(${fallDist}px) scale(1.3, 0.5); }
                      100% { opacity: 0; transform: translateY(${fallDist + 2}px) scale(1.5, 0.2); }
                    }
                    @keyframes splashRipple {
                      0% { r: 1px; opacity: 0.9; stroke-width: 2px; }
                      60% { opacity: 0.5; stroke-width: 1.2px; }
                      100% { r: 14px; opacity: 0; stroke-width: 0.3px; }
                    }
                    @keyframes splashDropLeft {
                      0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
                      50% { transform: translate(-7px, -9px) scale(0.8); opacity: 0.7; }
                      100% { transform: translate(-12px, 3px) scale(0.3); opacity: 0; }
                    }
                    @keyframes splashDropRight {
                      0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
                      50% { transform: translate(7px, -9px) scale(0.8); opacity: 0.7; }
                      100% { transform: translate(12px, 3px) scale(0.3); opacity: 0; }
                    }
                    @keyframes streamGlow {
                      0%, 100% { opacity: 0.75; stroke-width: 3.5px; }
                      50% { opacity: 0.95; stroke-width: 4.5px; }
                    }
                    .drop-anim-0 { animation: pipeDropFall1 0.7s infinite linear; animation-delay: 0s; }
                    .drop-anim-1 { animation: pipeDropFall1 0.7s infinite linear; animation-delay: 0.175s; }
                    .drop-anim-2 { animation: pipeDropFall1 0.7s infinite linear; animation-delay: 0.35s; }
                    .drop-anim-3 { animation: pipeDropFall1 0.7s infinite linear; animation-delay: 0.525s; }

                    .drop2-anim-0 { animation: pipeDropFall2 0.7s infinite linear; animation-delay: 0.08s; }
                    .drop2-anim-1 { animation: pipeDropFall2 0.7s infinite linear; animation-delay: 0.255s; }
                    .drop2-anim-2 { animation: pipeDropFall2 0.7s infinite linear; animation-delay: 0.43s; }
                    .drop2-anim-3 { animation: pipeDropFall2 0.7s infinite linear; animation-delay: 0.605s; }

                    .ripple-anim-1 { animation: splashRipple 0.7s infinite ease-out; animation-delay: 0.35s; transform-origin: 105px ${waterY}px; }
                    .ripple-anim-2 { animation: splashRipple 0.7s infinite ease-out; animation-delay: 0.7s; transform-origin: 105px ${waterY}px; }
                    .ripple2-anim-1 { animation: splashRipple 0.7s infinite ease-out; animation-delay: 0.35s; transform-origin: 235px ${waterY}px; }
                    .ripple2-anim-2 { animation: splashRipple 0.7s infinite ease-out; animation-delay: 0.7s; transform-origin: 235px ${waterY}px; }

                    .splash-left-1 { animation: splashDropLeft 0.7s infinite ease-out; animation-delay: 0.35s; }
                    .splash-right-1 { animation: splashDropRight 0.7s infinite ease-out; animation-delay: 0.35s; }
                    .splash-left-2 { animation: splashDropLeft 0.7s infinite ease-out; animation-delay: 0.43s; }
                    .splash-right-2 { animation: splashDropRight 0.7s infinite ease-out; animation-delay: 0.43s; }
                  `}</style>
                );
              })()}

              {/* Tank Outline & Glass Reflection */}
              <rect x="70" y="50" width="200" height="150" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
              <rect x="72" y="52" width="196" height="146" rx="10" fill="#090d16" />

              {/* Water Level inside tank */}
              {(() => {
                const maxWaterH = 142;
                const curH = Math.max(0, Math.min(maxWaterH, filledRatio * maxWaterH));
                const waterY = 196 - curH;

                return (
                  curH > 0 && (
                    <g>
                      <rect
                        x="73"
                        y={waterY}
                        width="194"
                        height={curH}
                        rx={curH >= 138 ? 10 : 4}
                        fill="url(#waterGrad)"
                        opacity="0.9"
                      />
                      {/* Water Top Surface Wave line */}
                      <rect
                        x="73"
                        y={waterY}
                        width="194"
                        height="6"
                        fill="url(#waterWavePattern)"
                      />
                      <line
                        x1="74"
                        y1={waterY}
                        x2="266"
                        y2={waterY}
                        stroke="#e0f2fe"
                        strokeWidth="1.5"
                        opacity="0.8"
                      />
                    </g>
                  )
                );
              })()}

              {/* Tank Graduation marks with fractions */}
              {/* 3/4 bể */}
              <line x1="64" y1="87" x2="74" y2="87" stroke="#38bdf8" strokeWidth="2" />
              <line x1="43" y1="87" x2="55" y2="87" stroke="#7dd3fc" strokeWidth="1" />
              <text x="49" y="83" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">3</text>
              <text x="49" y="96" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">4</text>

              {/* 1/2 bể */}
              <line x1="64" y1="125" x2="74" y2="125" stroke="#38bdf8" strokeWidth="2" />
              <line x1="43" y1="125" x2="55" y2="125" stroke="#7dd3fc" strokeWidth="1" />
              <text x="49" y="121" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">1</text>
              <text x="49" y="134" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">2</text>

              {/* 1/4 bể */}
              <line x1="64" y1="162" x2="74" y2="162" stroke="#38bdf8" strokeWidth="2" />
              <line x1="43" y1="162" x2="55" y2="162" stroke="#7dd3fc" strokeWidth="1" />
              <text x="49" y="158" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">1</text>
              <text x="49" y="171" fill="#7dd3fc" fontSize="9" textAnchor="middle" fontWeight="bold">4</text>

              {/* Pipe 1 (Left Pipe) & Animated Realistic Water Stream & Droplets */}
              <g
                className="cursor-pointer"
                onClick={() => handleModeChange(pipeMode === 'pipe1' ? 'both' : 'pipe1')}
              >
                {/* Pipe structure */}
                <path
                  d="M 25 24 L 105 24 L 105 52"
                  fill="none"
                  stroke={isPipe1Flowing ? '#06b6d4' : '#475569'}
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <circle cx="105" cy="52" r="5" fill={isPipe1Flowing ? '#22d3ee' : '#64748b'} />

                {/* Animated Realistic Flowing Stream & Water Droplets */}
                {isPipe1Flowing && filledRatio < 1 && (() => {
                  const maxWaterH = 142;
                  const curH = Math.max(0, Math.min(maxWaterH, filledRatio * maxWaterH));
                  const waterY = 196 - curH;

                  return (
                    <g>
                      {/* Translucent shimmering water core stream */}
                      <line
                        x1="105"
                        y1="54"
                        x2="105"
                        y2={waterY}
                        stroke="url(#waterFlowGrad1)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        style={{ animation: 'streamGlow 1s infinite ease-in-out' }}
                      />

                      {/* 4 Cascading Realistic Falling Droplets */}
                      <g transform="translate(105, 54)">
                        <g className="drop-anim-0">
                          <use href="#dropShape1" />
                        </g>
                        <g className="drop-anim-1">
                          <use href="#dropShape1" />
                        </g>
                        <g className="drop-anim-2">
                          <use href="#dropShape1" />
                        </g>
                        <g className="drop-anim-3">
                          <use href="#dropShape1" />
                        </g>
                      </g>

                      {/* Surface Splashes & Expanding Concentric Water Ripples */}
                      <circle
                        cx="105"
                        cy={waterY}
                        r="3"
                        fill="none"
                        stroke="#a5f3fc"
                        className="ripple-anim-1"
                      />
                      <circle
                        cx="105"
                        cy={waterY}
                        r="3"
                        fill="none"
                        stroke="#67e8f9"
                        className="ripple-anim-2"
                      />

                      {/* Splash micro-droplets jumping on water impact */}
                      <g transform={`translate(105, ${waterY})`}>
                        <circle cx="0" cy="0" r="1.5" fill="#e0f2fe" className="splash-left-1" />
                        <circle cx="0" cy="0" r="1.5" fill="#bae6fd" className="splash-right-1" />
                      </g>
                    </g>
                  );
                })()}

                {/* Badge Pipe 1 */}
                <rect
                  x="25"
                  y="4"
                  width="72"
                  height="16"
                  rx="4"
                  fill={isPipe1Flowing ? '#083344' : '#1e293b'}
                  stroke={isPipe1Flowing ? '#22d3ee' : '#64748b'}
                  strokeWidth="1"
                />
                <text
                  x="61"
                  y="15"
                  fill={isPipe1Flowing ? '#67e8f9' : '#94a3b8'}
                  fontSize="8.5"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  Vòi 1 ({time1}h) {isPipe1Flowing ? '💧' : '🔒'}
                </text>
              </g>

              {/* Pipe 2 (Right Pipe) & Animated Realistic Water Stream & Droplets */}
              <g
                className="cursor-pointer"
                onClick={() => handleModeChange(pipeMode === 'pipe2' ? 'both' : 'pipe2')}
              >
                {/* Pipe structure */}
                <path
                  d="M 315 24 L 235 24 L 235 52"
                  fill="none"
                  stroke={isPipe2Flowing ? '#3b82f6' : '#475569'}
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <circle cx="235" cy="52" r="5" fill={isPipe2Flowing ? '#60a5fa' : '#64748b'} />

                {/* Animated Realistic Flowing Stream & Water Droplets */}
                {isPipe2Flowing && filledRatio < 1 && (() => {
                  const maxWaterH = 142;
                  const curH = Math.max(0, Math.min(maxWaterH, filledRatio * maxWaterH));
                  const waterY = 196 - curH;

                  return (
                    <g>
                      {/* Translucent shimmering water core stream */}
                      <line
                        x1="235"
                        y1="54"
                        x2="235"
                        y2={waterY}
                        stroke="url(#waterFlowGrad2)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        style={{ animation: 'streamGlow 1s infinite ease-in-out' }}
                      />

                      {/* 4 Cascading Realistic Falling Droplets */}
                      <g transform="translate(235, 54)">
                        <g className="drop2-anim-0">
                          <use href="#dropShape2" />
                        </g>
                        <g className="drop2-anim-1">
                          <use href="#dropShape2" />
                        </g>
                        <g className="drop2-anim-2">
                          <use href="#dropShape2" />
                        </g>
                        <g className="drop2-anim-3">
                          <use href="#dropShape2" />
                        </g>
                      </g>

                      {/* Surface Splashes & Expanding Concentric Water Ripples */}
                      <circle
                        cx="235"
                        cy={waterY}
                        r="3"
                        fill="none"
                        stroke="#bfdbfe"
                        className="ripple2-anim-1"
                      />
                      <circle
                        cx="235"
                        cy={waterY}
                        r="3"
                        fill="none"
                        stroke="#93c5fa"
                        className="ripple2-anim-2"
                      />

                      {/* Splash micro-droplets jumping on water impact */}
                      <g transform={`translate(235, ${waterY})`}>
                        <circle cx="0" cy="0" r="1.5" fill="#eff6ff" className="splash-left-2" />
                        <circle cx="0" cy="0" r="1.5" fill="#dbeafe" className="splash-right-2" />
                      </g>
                    </g>
                  );
                })()}

                {/* Badge Pipe 2 */}
                <rect
                  x="243"
                  y="4"
                  width="72"
                  height="16"
                  rx="4"
                  fill={isPipe2Flowing ? '#172554' : '#1e293b'}
                  stroke={isPipe2Flowing ? '#60a5fa' : '#64748b'}
                  strokeWidth="1"
                />
                <text
                  x="279"
                  y="15"
                  fill={isPipe2Flowing ? '#93c5fd' : '#94a3b8'}
                  fontSize="8.5"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  Vòi 2 ({time2}h) {isPipe2Flowing ? '💧' : '🔒'}
                </text>
              </g>

              {/* Central Status text in Tank */}
              <rect
                x="95"
                y="112"
                width="150"
                height="58"
                rx="8"
                fill="#030712"
                fillOpacity="0.82"
                stroke={filledRatio >= 1 ? '#4ade80' : '#38bdf8'}
                strokeWidth="1.2"
              />

              <text x="170" y="128" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
                {pipeMode === 'pipe1'
                  ? 'Chỉ mở Vòi 1 chảy'
                  : pipeMode === 'pipe2'
                  ? 'Chỉ mở Vòi 2 chảy'
                  : 'Cả 2 vòi cùng chảy'}
              </text>

              <text x="170" y="145" fill="#fde047" fontSize="10.5" fontWeight="black" textAnchor="middle" fontFamily="monospace">
                Đạt: {filledPercent}% bể ({elapsedHours.toFixed(1).replace(/\.0$/, '')}h)
              </text>

              <text x="170" y="161" fill="#7dd3fc" fontSize="9.5" fontWeight="bold" textAnchor="middle">
                {filledRatio >= 1
                  ? '🎉 BỂ ĐÃ ĐẦY NƯỚC!'
                  : `Đầy bể sau: ${targetFullTime.toFixed(2).replace(/\.00$/, '')} giờ`}
              </text>
            </svg>
          </div>

          {/* Rates breakdown cards */}
          <div className="w-full lg:w-80 space-y-3">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                  BẢNG SO SÁNH NĂNG SUẤT 1 GIỜ:
                </span>
                <span className="text-xs text-slate-400 italic">Nhấp để xem</span>
              </div>

              <div className="space-y-2 text-xs">
                {/* Dòng Vòi 1 */}
                <div
                  onClick={() => handleModeChange('pipe1')}
                  className={`flex justify-between items-center p-2.5 rounded-xl border transition cursor-pointer ${
                    pipeMode === 'pipe1'
                      ? 'bg-cyan-500/25 border-cyan-400 ring-1 ring-cyan-400 text-white shadow-xs'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${pipeMode === 'pipe1' ? 'bg-cyan-400 animate-ping' : 'bg-slate-500'}`}></span>
                    <span className="font-bold">{scenario === 'pipes' ? 'Vòi 1 chảy 1 giờ được:' : 'Người 1 làm 1 giờ được:'}</span>
                  </div>
                  <span className="text-cyan-300 font-mono text-sm font-bold inline-flex items-center gap-1">
                    <MathFraction num="1" den={time1} />
                    <span>bể</span>
                  </span>
                </div>

                {/* Dòng Vòi 2 */}
                <div
                  onClick={() => handleModeChange('pipe2')}
                  className={`flex justify-between items-center p-2.5 rounded-xl border transition cursor-pointer ${
                    pipeMode === 'pipe2'
                      ? 'bg-blue-500/25 border-blue-400 ring-1 ring-blue-400 text-white shadow-xs'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${pipeMode === 'pipe2' ? 'bg-blue-400 animate-ping' : 'bg-slate-500'}`}></span>
                    <span className="font-bold">{scenario === 'pipes' ? 'Vòi 2 chảy 1 giờ được:' : 'Người 2 làm 1 giờ được:'}</span>
                  </div>
                  <span className="text-blue-300 font-mono text-sm font-bold inline-flex items-center gap-1">
                    <MathFraction num="1" den={time2} />
                    <span>bể</span>
                  </span>
                </div>

                {/* Dòng Cả 2 vòi */}
                <div
                  onClick={() => handleModeChange('both')}
                  className={`flex justify-between items-center p-2.5 rounded-xl border transition cursor-pointer ${
                    pipeMode === 'both'
                      ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-yellow-400 ring-1 ring-yellow-400 text-white shadow-xs'
                      : 'bg-cyan-500/10 border-cyan-400/30 text-slate-300 hover:bg-cyan-500/20'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${pipeMode === 'both' ? 'bg-yellow-400 animate-ping' : 'bg-slate-500'}`}></span>
                    <span className="text-yellow-300 font-bold">Cả 2 cùng chảy 1 giờ:</span>
                  </div>
                  <span className="text-yellow-300 font-mono text-sm font-bold inline-flex items-center gap-1">
                    <MathFraction num={numSimp} den={denSimp} />
                    <span>bể</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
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
            Dạng chuẩn SGK Lớp 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-cyan-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-cyan-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {scenario === 'pipes' ? (
            <p>
              "Một bể nước nếu mở vòi thứ nhất chảy một mình thì sau <strong>{time1} giờ</strong> sẽ đầy bể.
              Nếu mở vòi thứ hai chảy một mình thì sau <strong>{time2} giờ</strong> sẽ đầy bể.
              Hỏi nếu mở cả hai vòi cùng một lúc thì sau bao lâu sẽ đầy bể nước đó?"
            </p>
          ) : (
            <p>
              "Một công việc nếu người thứ nhất làm một mình thì xong trong <strong>{time1} giờ</strong>.
              Nếu người thứ hai làm một mình thì xong trong <strong>{time2} giờ</strong>.
              Hỏi nếu cả hai người cùng làm thì sau bao lâu sẽ xong công việc đó?"
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-cyan-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-3">
            <p className="text-slate-700 italic">
              Coi cả bể nước đầy (toàn bộ công việc) là <strong>1 đơn vị</strong>.
            </p>

            <div className="space-y-1">
              <p className="font-bold text-slate-900">
                • Bước 1: Trong 1 giờ, {scenario === 'pipes' ? 'vòi thứ nhất chảy được' : 'người thứ nhất làm được'} là:
              </p>
              <div className="ml-4 font-mono font-bold text-cyan-800 text-sm flex items-center gap-2">
                <span>1 : {time1} =</span>
                <strong className="text-base inline-flex items-center"><MathFraction num="1" den={time1} /></strong>
                <span>({scenario === 'pipes' ? 'bể' : 'công việc'})</span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-200">
              <p className="font-bold text-slate-900">
                • Bước 2: Trong 1 giờ, {scenario === 'pipes' ? 'vòi thứ hai chảy được' : 'người thứ hai làm được'} là:
              </p>
              <div className="ml-4 font-mono font-bold text-blue-800 text-sm flex items-center gap-2">
                <span>1 : {time2} =</span>
                <strong className="text-base inline-flex items-center"><MathFraction num="1" den={time2} /></strong>
                <span>({scenario === 'pipes' ? 'bể' : 'công việc'})</span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-200">
              <p className="font-bold text-slate-900">
                • Bước 3: Trong 1 giờ, cả hai {scenario === 'pipes' ? 'vòi cùng chảy được' : 'người cùng làm được'} là:
              </p>
              <div className="ml-4 font-mono font-bold text-indigo-800 text-sm flex items-center gap-2">
                <MathFraction num="1" den={time1} />
                <span>+</span>
                <MathFraction num="1" den={time2} />
                <span>=</span>
                <strong className="text-base inline-flex items-center"><MathFraction num={numSimp} den={denSimp} /></strong>
                <span>({scenario === 'pipes' ? 'bể' : 'công việc'})</span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-200">
              <p className="font-bold text-slate-900">
                • Bước 4: Thời gian để cả hai {scenario === 'pipes' ? 'vòi cùng chảy đầy bể' : 'người cùng làm xong công việc'} là:
              </p>
              <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center gap-2 flex-wrap">
                <span>1 :</span>
                <MathFraction num={numSimp} den={denSimp} />
                <span>=</span>
                <MathFraction num={denSimp} den={numSimp} />
                <span>giờ =</span>
                <strong className="text-emerald-950 text-base">{timeTogether.toFixed(2).replace(/\.00$/, '')} giờ</strong>
                {timeTogether % 1 !== 0 && (
                  <span className="text-slate-600 font-sans text-xs ml-2 font-normal">
                    (tương đương {Math.floor(timeTogether)} giờ {Math.round((timeTogether % 1) * 60)} phút)
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
              <span>
                Đáp số: <strong>{timeTogether.toFixed(2).replace(/\.00$/, '')} giờ</strong> {timeTogether % 1 !== 0 ? `(${Math.floor(timeTogether)} giờ ${Math.round((timeTogether % 1) * 60)} phút)` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                scenario === 'pipes'
                  ? `Vòi 1 chảy một mình đầy bể trong ${time1} giờ, vòi 2 chảy một mình đầy bể trong ${time2} giờ. Hỏi cả 2 vòi cùng mở thì sau bao lâu đầy bể?`
                  : `Người thứ nhất làm một mình xong trong ${time1} giờ, người thứ hai trong ${time2} giờ. Cả 2 người cùng làm thì sau bao lâu xong?`,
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
