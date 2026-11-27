import React, { useState } from 'react';
import {
  Car,
  RotateCcw,
  Brain,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Compass,
  Play,
  Pause,
  Sparkles,
  Layers,
  CircleDot,
  Users,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';
import { getExactFraction, formatExactQuotientString, formatExactHoursTime } from '../../utils/exactMath';

interface MotionVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type MotionMode = 'opposite' | 'same' | 'stream' | 'circular';

export const MotionVisualizer: React.FC<MotionVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [motionMode, setMotionMode] = useState<MotionMode>('circular');

  // Straight line values
  const [v1, setV1] = useState<number>(45);
  const [v2, setV2] = useState<number>(15);
  const [distS, setDistS] = useState<number>(120);

  // Stream values
  const [vBoat, setVBoat] = useState<number>(25);
  const [vStream, setVStream] = useState<number>(5);

  // Time scrubber for straight line / stream
  const [simTime, setSimTime] = useState<number>(0);

  // ================= CIRCULAR MOTION (QUANH BỜ HỒ) STATES =================
  const [lakeLength, setLakeLength] = useState<number>(3); // Chu vi bờ hồ (km)
  const [tSameMin, setTSameMin] = useState<number>(45); // Thời gian gặp nhau khi chạy cùng chiều (phút)
  const [tOppMin, setTOppMin] = useState<number>(10); // Thời gian gặp nhau khi chạy ngược chiều (phút)
  const [actor1Name, setActor1Name] = useState<string>('Nam');
  const [actor2Name, setActor2Name] = useState<string>('Anh Nam');
  const [circularSimDir, setCircularSimDir] = useState<'same' | 'opposite'>('same'); // Hướng mô phỏng trên hồ
  const [circSimTimeMin, setCircSimTimeMin] = useState<number>(0); // Thời gian mô phỏng (phút)

  // Calculations for straight line
  const speedDenom =
    motionMode === 'opposite'
      ? v1 + v2
      : motionMode === 'same'
      ? v1 - v2
      : 1;

  const tMeeting = speedDenom > 0 ? distS / speedDenom : 0;
  const meetFrac = getExactFraction(distS, speedDenom > 0 ? speedDenom : 1);
  const totalMeetMinutes = speedDenom > 0 ? (distS * 60) / speedDenom : 0;
  const isMeetMinutesInteger = Math.abs(totalMeetMinutes - Math.round(totalMeetMinutes)) < 0.001;
  const roundedMeetMinutes = Math.round(totalMeetMinutes);
  const hoursMeeting = Math.floor(roundedMeetMinutes / 60);
  const minutesMeeting = roundedMeetMinutes % 60;

  // Exact Xe1 distance at meeting: v1 * distS / speedDenom
  const distXe1Frac = getExactFraction(v1 * distS, speedDenom > 0 ? speedDenom : 1);
  const distXe1AtMeeting = v1 * tMeeting;

  // Stream calculations
  const vXuoi = vBoat + vStream;
  const vNguoc = Math.max(0, vBoat - vStream);

  // ================= CIRCULAR MOTION CALCULATIONS =================
  // Phân số chính xác đổi phút sang giờ (ví dụ 45 phút = 3/4 giờ, 40 phút = 2/3 giờ, 10 phút = 1/6 giờ)
  const oppFrac = getExactFraction(tOppMin, 60);
  const sameFrac = getExactFraction(tSameMin, 60);

  const tSameHours = sameFrac.decimalValue;
  const tOppHours = oppFrac.decimalValue;

  // Hiệu vận tốc = lakeLength / tSameHours = lakeLength * sameFrac.den / sameFrac.num
  const vDiffFrac = getExactFraction(lakeLength * sameFrac.den, sameFrac.num);
  const vDiffCirc = vDiffFrac.decimalValue;

  // Tổng vận tốc = lakeLength / tOppHours = lakeLength * oppFrac.den / oppFrac.num
  const vSumFrac = getExactFraction(lakeLength * oppFrac.den, oppFrac.num);
  const vSumCirc = vSumFrac.decimalValue;

  // Vận tốc của người chạy chậm (Nam) = (vSum - vDiff) / 2
  const vSlowNum = vSumFrac.num * vDiffFrac.den - vDiffFrac.num * vSumFrac.den;
  const vSlowDen = 2 * vSumFrac.den * vDiffFrac.den;
  const vSlowFrac = getExactFraction(vSlowNum, vSlowDen);
  const vSlow = Math.max(0, vSlowFrac.decimalValue);

  // Vận tốc của người chạy nhanh (Anh) = vSlow + vDiff
  const vFastNum = vSlowFrac.num * vDiffFrac.den + vDiffFrac.num * vSlowFrac.den;
  const vFastDen = vSlowFrac.den * vDiffFrac.den;
  const vFastFrac = getExactFraction(vFastNum, vFastDen);
  const vFast = vFastFrac.decimalValue;

  const oppNum = oppFrac.num;
  const oppDen = oppFrac.den;
  const sameFracNum = sameFrac.num;
  const sameFracDen = sameFrac.den;

  // Mô phỏng vị trí trên đường tròn hồ nước
  // circSimTimeMin tính theo giờ
  const circSimTimeHours = circSimTimeMin / 60;
  const distFastRun = vFast * circSimTimeHours;
  const distSlowRun = vSlow * circSimTimeHours;

  // Góc quay (độ) quanh tâm hồ (xuất phát từ đỉnh góc 270 độ / top 12h)
  const angleFast = ((distFastRun % lakeLength) / lakeLength) * 360;
  const angleSlow =
    circularSimDir === 'same'
      ? ((distSlowRun % lakeLength) / lakeLength) * 360
      : 360 - (((distSlowRun % lakeLength) / lakeLength) * 360);

  // Tọa độ trên vòng tròn (bán kính R = 85, tâm cx = 130, cy = 110)
  const radLake = 80;
  const lakeCx = 140;
  const lakeCy = 110;

  // Góc chuẩn (đổi sang radian, 0 độ tại top 12h: startAngle = -90)
  const getPosOnLake = (degClockwise: number) => {
    const rad = ((degClockwise - 90) * Math.PI) / 180;
    return {
      x: lakeCx + radLake * Math.cos(rad),
      y: lakeCy + radLake * Math.sin(rad),
    };
  };

  const posFast = getPosOnLake(angleFast);
  const posSlow = getPosOnLake(angleSlow);

  return (
    <div className="space-y-6">
      {/* 1. Header & Sub-mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🚗
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>MÔ PHỎNG TOÁN CHUYỂN ĐỘNG ĐỀU (LỚP 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                {motionMode === 'circular' ? 'Toán Nâng Cao: Chuyển Động Quanh Bờ Hồ' : 'Học kỳ 2'}
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Mô phỏng trực quan các dạng toán chuyển động: Ngược chiều, Cùng chiều, Trên dòng nước và Chuyển động khép kín quanh hồ.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'circular', label: '★ 1. Quanh bờ hồ (Khép kín)' },
              { id: 'opposite', label: '2. Ngược chiều gặp nhau' },
              { id: 'same', label: '3. Cùng chiều đuổi kịp' },
              { id: 'stream', label: '4. Ca nô dòng nước' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMotionMode(m.id as MotionMode);
                setSimTime(0);
                setCircSimTimeMin(0);
              }}
              className={`px-3.5 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
                motionMode === m.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC TRỌNG TÂM */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span>
            {motionMode === 'circular'
              ? 'KIẾN THỨC CẦN NHỚ: CHUYỂN ĐỘNG KHÉP KÍN QUANH BỜ HỒ / VÒNG TRÒN'
              : 'KIẾN THỨC CẦN NHỚ & CÔNG THỨC TOÁN CHUYỂN ĐỘNG'}
          </span>
        </div>

        {motionMode === 'circular' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200 space-y-1.5 shadow-2xs">
              <span className="font-bold text-indigo-900 block text-xs">
                ① Khi chạy CÙNG CHIỀU từ 1 điểm:
              </span>
              <p className="text-slate-600 text-xs leading-relaxed">
                Để người chạy nhanh gặp lại người chạy chậm lần tiếp theo, người nhanh phải <strong>chạy hơn đúng 1 vòng hồ (Chu vi C)</strong>.
              </p>
              <div className="font-mono text-indigo-900 bg-indigo-50/80 p-1.5 rounded font-bold text-center border border-indigo-200">
                Hiệu vận tốc = Chu vi : Thời gian gặp cùng chiều
              </div>
            </div>

            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200 space-y-1.5 shadow-2xs">
              <span className="font-bold text-emerald-900 block text-xs">
                ② Khi chạy NGƯỢC CHIỀU từ 1 điểm:
              </span>
              <p className="text-slate-600 text-xs leading-relaxed">
                Khi hai người gặp nhau lần đầu tiên, <strong>tổng quãng đường 2 người đã chạy đúng bằng 1 vòng hồ (Chu vi C)</strong>.
              </p>
              <div className="font-mono text-emerald-900 bg-emerald-50/80 p-1.5 rounded font-bold text-center border border-emerald-200">
                Tổng vận tốc = Chu vi : Thời gian gặp ngược chiều
              </div>
            </div>

            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200 space-y-1.5 shadow-2xs">
              <span className="font-bold text-amber-900 block text-xs">
                ③ Quy về bài toán TỔNG - HIỆU:
              </span>
              <p className="text-slate-600 text-xs leading-relaxed">
                Sau khi có Tổng vận tốc và Hiệu vận tốc, tính vận tốc từng người:
              </p>
              <div className="font-mono text-amber-950 bg-amber-50/80 p-1 rounded text-center border border-amber-200 text-xs">
                v_chậm = (Tổng v - Hiệu v) : 2<br />
                v_nhanh = (Tổng v + Hiệu v) : 2
              </div>
            </div>
          </div>
        )}

        {motionMode === 'opposite' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-blue-800 block">① Tổng vận tốc trong 1 giờ:</span>
              <p className="font-mono text-indigo-900 bg-indigo-50/70 p-1.5 rounded font-bold text-center">
                v_tổng = v₁ + v₂
              </p>
              <p className="text-slate-600 text-xs">
                Sau mỗi giờ, hai vật đi được quãng đường bằng tổng hai vận tốc và khoảng cách thu hẹp lại một lượng bằng tổng đó.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-emerald-800 block">② Thời gian hai xe gặp nhau:</span>
              <p className="font-mono text-emerald-900 bg-emerald-50/70 p-1.5 rounded font-bold text-center">
                t_gặp = S : (v₁ + v₂)
              </p>
              <p className="text-slate-600 text-xs">
                Thời gian gặp nhau bằng khoảng cách ban đầu chia cho tổng hai vận tốc.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-rose-800 block">③ Điểm gặp cách điểm A:</span>
              <p className="font-mono text-rose-900 bg-rose-50/70 p-1.5 rounded font-bold text-center">
                S₁ = v₁ × t_gặp
              </p>
              <p className="text-slate-600 text-xs">
                Khoảng cách từ điểm xuất phát A đến chỗ gặp là quãng đường xe thứ nhất đi được.
              </p>
            </div>
          </div>
        )}

        {motionMode === 'same' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-blue-800 block">① Hiệu vận tốc (Rút ngắn mỗi giờ):</span>
              <p className="font-mono text-indigo-900 bg-indigo-50/70 p-1.5 rounded font-bold text-center">
                v_hiệu = v₁ - v₂ (với v₁ &gt; v₂)
              </p>
              <p className="text-slate-600 text-xs">
                Mỗi giờ xe đi sau đuổi kịp xe đi trước một quãng đường đúng bằng hiệu hai vận tốc.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-emerald-800 block">② Thời gian đuổi kịp nhau:</span>
              <p className="font-mono text-emerald-900 bg-emerald-50/70 p-1.5 rounded font-bold text-center">
                t_đuổi = S : (v₁ - v₂)
              </p>
              <p className="text-slate-600 text-xs">
                Thời gian đuổi kịp bằng khoảng cách ban đầu chia cho hiệu hai vận tốc.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-rose-800 block">③ Điểm gặp cách điểm khởi hành:</span>
              <p className="font-mono text-rose-900 bg-rose-50/70 p-1.5 rounded font-bold text-center">
                S_gặp = v₁ × t_đuổi
              </p>
            </div>
          </div>
        )}

        {motionMode === 'stream' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-cyan-800 block">① Vận tốc xuôi dòng:</span>
              <p className="font-mono text-cyan-900 bg-cyan-50/70 p-1.5 rounded font-bold text-center">
                v_xuôi = v_thực + v_dòng
              </p>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-indigo-800 block">② Vận tốc ngược dòng:</span>
              <p className="font-mono text-indigo-900 bg-indigo-50/70 p-1.5 rounded font-bold text-center">
                v_ngược = v_thực - v_dòng
              </p>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-amber-800 block">③ Hiệu hai vận tốc:</span>
              <p className="font-mono text-amber-900 bg-amber-50/70 p-1.5 rounded font-bold text-center">
                v_xuôi - v_ngược = 2 × v_dòng
              </p>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1">
              <span className="font-bold text-emerald-800 block">④ Vận tốc thực ca nô:</span>
              <p className="font-mono text-emerald-900 bg-emerald-50/70 p-1.5 rounded font-bold text-center">
                v_thực = (v_xuôi + v_ngược) : 2
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN & NHẬP THÔNG SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-blue-600" /> NHẬP / GÕ TRỰC TIẾP THÔNG SỐ BÀI TOÁN:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Bạn có thể gõ trực tiếp số vào ô hoặc kéo thanh trượt
          </span>
        </div>

        {/* CONTROLS CHO CHUYỂN ĐỘNG QUANH BỜ HỒ */}
        {motionMode === 'circular' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Lake Length */}
              <div className="bg-white p-3.5 rounded-xl border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-900">
                    Chiều dài 1 vòng bờ hồ (C):
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="20"
                      value={lakeLength}
                      onChange={(e) => setLakeLength(Math.max(0.1, Number(e.target.value) || 1))}
                      className="w-16 px-2 py-1 text-center font-mono font-black text-sm text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg"
                    />
                    <span className="text-xs text-slate-500 font-bold">km</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  value={lakeLength}
                  onChange={(e) => setLakeLength(Number(e.target.value))}
                  className="w-full h-2 bg-emerald-100 rounded-lg cursor-pointer accent-emerald-600"
                />
              </div>

              {/* Time Same Direction */}
              <div className="bg-white p-3.5 rounded-xl border border-indigo-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-indigo-900">
                    Chạy CÙNG CHIỀU gặp nhau sau:
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={tSameMin}
                      onChange={(e) => setTSameMin(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 px-2 py-1 text-center font-mono font-black text-sm text-indigo-800 bg-indigo-50 border border-indigo-300 rounded-lg"
                    />
                    <span className="text-xs text-slate-500 font-bold">phút</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="5"
                  max="90"
                  step="1"
                  value={tSameMin}
                  onChange={(e) => setTSameMin(Number(e.target.value))}
                  className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
                />
              </div>

              {/* Time Opposite Direction */}
              <div className="bg-white p-3.5 rounded-xl border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-900">
                    Chạy NGƯỢC CHIỀU gặp nhau sau:
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      max="60"
                      value={tOppMin}
                      onChange={(e) => setTOppMin(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 px-2 py-1 text-center font-mono font-black text-sm text-amber-800 bg-amber-50 border border-amber-300 rounded-lg"
                    />
                    <span className="text-xs text-slate-500 font-bold">phút</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="2"
                  max="40"
                  step="1"
                  value={tOppMin}
                  onChange={(e) => setTOppMin(Number(e.target.value))}
                  className="w-full h-2 bg-amber-100 rounded-lg cursor-pointer accent-amber-600"
                />
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-slate-600">Đề bài mẫu SGK:</span>
              <button
                onClick={() => {
                  setLakeLength(3);
                  setTSameMin(45);
                  setTOppMin(10);
                  setActor1Name('Nam');
                  setActor2Name('Anh Nam');
                }}
                className="px-2.5 py-1 bg-white border border-amber-300 hover:bg-amber-50 text-amber-900 font-bold text-xs rounded-lg cursor-pointer shadow-2xs"
              >
                📝 Bài toán Hồ Nghĩa Tân (Hồ 3km, cùng chiều 45p, ngược chiều 10p)
              </button>
              <button
                onClick={() => {
                  setLakeLength(2.4);
                  setTSameMin(36);
                  setTOppMin(9);
                  setActor1Name('Bình');
                  setActor2Name('An');
                }}
                className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-lg cursor-pointer shadow-2xs"
              >
                📝 Bài toán Hồ Gươm (Hồ 2.4km, cùng chiều 36p, ngược chiều 9p)
              </button>
            </div>
          </div>
        )}

        {/* CONTROLS CHO ĐƯỜNG THẲNG */}
        {motionMode !== 'circular' && motionMode !== 'stream' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-blue-800">Vận tốc Xe 1 (v₁):</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={v1}
                    onChange={(e) => setV1(Math.max(1, Number(e.target.value) || 0))}
                    className="w-16 px-2 py-1 text-right font-mono font-black text-sm text-blue-700 bg-blue-50 border border-blue-300 rounded-lg"
                  />
                  <span className="text-xs text-slate-500 font-bold">km/h</span>
                </div>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                value={v1}
                onChange={(e) => setV1(Number(e.target.value))}
                className="w-full h-2 bg-blue-100 rounded-lg cursor-pointer accent-blue-600"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-rose-800">Vận tốc Xe 2 (v₂):</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={v2}
                    onChange={(e) => setV2(Math.max(1, Number(e.target.value) || 0))}
                    className="w-16 px-2 py-1 text-right font-mono font-black text-sm text-rose-700 bg-rose-50 border border-rose-300 rounded-lg"
                  />
                  <span className="text-xs text-slate-500 font-bold">km/h</span>
                </div>
              </div>
              <input
                type="range"
                min="5"
                max="80"
                value={v2}
                onChange={(e) => setV2(Number(e.target.value))}
                className="w-full h-2 bg-rose-100 rounded-lg cursor-pointer accent-rose-600"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-900">Khoảng cách ban đầu (S):</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="10"
                    max="500"
                    value={distS}
                    onChange={(e) => setDistS(Math.max(10, Number(e.target.value) || 0))}
                    className="w-20 px-2 py-1 text-right font-mono font-black text-sm text-indigo-700 bg-indigo-50 border border-indigo-300 rounded-lg"
                  />
                  <span className="text-xs text-slate-500 font-bold">km</span>
                </div>
              </div>
              <input
                type="range"
                min="20"
                max="240"
                step="5"
                value={distS}
                onChange={(e) => setDistS(Number(e.target.value))}
                className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
        )}

        {/* CONTROLS CHO DÒNG NƯỚC */}
        {motionMode === 'stream' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-cyan-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-cyan-800">Vận tốc thực ca nô (nước lặng):</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="5"
                    max="80"
                    value={vBoat}
                    onChange={(e) => setVBoat(Math.max(1, Number(e.target.value) || 0))}
                    className="w-16 px-2 py-1 text-right font-mono font-black text-sm text-cyan-700 bg-cyan-50 border border-cyan-300 rounded-lg"
                  />
                  <span className="text-xs text-slate-500 font-bold">km/h</span>
                </div>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                value={vBoat}
                onChange={(e) => setVBoat(Number(e.target.value))}
                className="w-full h-2 bg-cyan-100 rounded-lg cursor-pointer accent-cyan-600"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-800">Vận tốc dòng nước (v_dòng):</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={vStream}
                    onChange={(e) => setVStream(Math.max(1, Number(e.target.value) || 0))}
                    className="w-16 px-2 py-1 text-right font-mono font-black text-sm text-indigo-700 bg-indigo-50 border border-indigo-300 rounded-lg"
                  />
                  <span className="text-xs text-slate-500 font-bold">km/h</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                value={vStream}
                onChange={(e) => setVStream(Number(e.target.value))}
                className="w-full h-2 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
        )}

        {/* Time scrubber cho đường thẳng */}
        {motionMode !== 'stream' && motionMode !== 'circular' && (
          <div className="bg-indigo-50/80 p-3.5 rounded-xl border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-indigo-900">⏱ THANH THỜI GIAN TRÔI QUA (t):</span>
              <span className="text-lg font-black text-indigo-700 font-mono">{simTime.toFixed(1)} giờ</span>
              <span className="text-xs text-indigo-600 font-bold">({Math.round(simTime * 60)} phút)</span>
            </div>
            <div className="flex-1 min-w-[180px] flex items-center gap-2">
              <input
                type="range"
                min="0"
                max={Math.max(1, tMeeting * 1.2).toFixed(1)}
                step="0.05"
                value={simTime}
                onChange={(e) => setSimTime(Number(e.target.value))}
                className="w-full h-2.5 bg-indigo-200 rounded-lg cursor-pointer accent-indigo-600"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSimTime(tMeeting)}
                className="px-3 py-1.5 text-xs font-black bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition cursor-pointer shadow-xs"
              >
                Nhảy tới lúc gặp / đuổi kịp
              </button>
              <button
                onClick={() => setSimTime(0)}
                className="p-1.5 text-xs bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition cursor-pointer"
                title="Đặt lại về 0"
              >
                <RotateCcw className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN TƯƠNG TÁC */}

      {/* 4A. MÔ PHỎNG CHUYỂN ĐỘNG QUANH BỜ HỒ (HỒ NƯỚC SVG TRÒN) */}
      {motionMode === 'circular' && (
        <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-amber-400 font-black">🏊‍♂️ MÔ PHỎNG CHUYỂN ĐỘNG QUANH BỜ HỒ (Chu vi = {lakeLength} km)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-lg">
                <span className="text-blue-300 font-bold">Vận tốc {actor1Name}:</span>
                <strong className="text-yellow-300">{vSlow.toFixed(1)} km/h</strong>
              </div>
              <div className="flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-lg">
                <span className="text-purple-300 font-bold">Vận tốc {actor2Name}:</span>
                <strong className="text-yellow-300">{vFast.toFixed(1)} km/h</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* SVG Track */}
            <div className="lg:col-span-6 flex justify-center py-2">
              <svg width="280" height="230" viewBox="0 0 280 230" className="select-none">
                {/* Lake water background */}
                <defs>
                  <radialGradient id="lakeWater" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0284c7" stopOpacity="0.85" />
                    <stop offset="85%" stopColor="#0369a1" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#0f766e" stopOpacity="1" />
                  </radialGradient>
                </defs>

                {/* Lake Island / Water */}
                <circle cx={lakeCx} cy={lakeCy} r={radLake - 4} fill="url(#lakeWater)" />
                <text x={lakeCx} y={lakeCy - 6} fill="#e0f2fe" fontSize="12" fontWeight="bold" textAnchor="middle">
                  HỒ NƯỚC
                </text>
                <text x={lakeCx} y={lakeCy + 12} fill="#bae6fd" fontSize="10" fontWeight="bold" textAnchor="middle">
                  Chu vi: {lakeLength} km
                </text>

                {/* Outer Running Track */}
                <circle
                  cx={lakeCx}
                  cy={lakeCy}
                  r={radLake}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="6"
                  strokeDasharray="6 4"
                />

                {/* Start Flag at Top (12 o'clock) */}
                <line x1={lakeCx} y1={lakeCy - radLake - 12} x2={lakeCx} y2={lakeCy - radLake + 2} stroke="#ffffff" strokeWidth="2" />
                <polygon
                  points={`${lakeCx},${lakeCy - radLake - 12} ${lakeCx + 14},${lakeCy - radLake - 6} ${lakeCx},${lakeCy - radLake}`}
                  fill="#ef4444"
                />
                <text x={lakeCx - 8} y={lakeCy - radLake - 8} fill="#f87171" fontSize="10" fontWeight="bold" textAnchor="end">
                  Xuất phát (0 km)
                </text>

                {/* Runner 2 (Anh / Fast - Purple) */}
                <circle cx={posFast.x} cy={posFast.y} r="8" fill="#a855f7" stroke="#ffffff" strokeWidth="2" />
                <text x={posFast.x} y={posFast.y + 3.5} fill="#ffffff" fontSize="9" fontWeight="black" textAnchor="middle">
                  A
                </text>

                {/* Runner 1 (Nam / Slow - Blue) */}
                <circle cx={posSlow.x} cy={posSlow.y} r="8" fill="#3b82f6" stroke="#ffffff" strokeWidth="2" />
                <text x={posSlow.x} y={posSlow.y + 3.5} fill="#ffffff" fontSize="9" fontWeight="black" textAnchor="middle">
                  N
                </text>
              </svg>
            </div>

            {/* Dashboard & Live Scrubber */}
            <div className="lg:col-span-6 space-y-3 text-xs">
              {/* Direction selector */}
              <div className="flex items-center gap-2 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 font-bold px-2">Hướng chạy:</span>
                <button
                  onClick={() => setCircularSimDir('same')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    circularSimDir === 'same'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Cùng chiều ({tSameMin} phút gặp)
                </button>
                <button
                  onClick={() => setCircularSimDir('opposite')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    circularSimDir === 'opposite'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Ngược chiều ({tOppMin} phút gặp)
                </button>
              </div>

              {/* Time Scrubber */}
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-300">⏱ Thời gian chạy đã trôi qua:</span>
                  <span className="font-mono font-black text-amber-300 text-sm">
                    {circSimTimeMin} phút ({(circSimTimeMin / 60).toFixed(2)} giờ)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={circularSimDir === 'same' ? tSameMin : tOppMin}
                  step="0.5"
                  value={circSimTimeMin}
                  onChange={(e) => setCircSimTimeMin(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between gap-2 pt-1">
                  <button
                    onClick={() => setCircSimTimeMin(circularSimDir === 'same' ? tSameMin : tOppMin)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer"
                  >
                    🎯 Nhảy tới lúc gặp nhau ({circularSimDir === 'same' ? `${tSameMin} phút` : `${tOppMin} phút`})
                  </button>
                  <button
                    onClick={() => setCircSimTimeMin(0)}
                    className="p-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg cursor-pointer"
                    title="Đặt lại"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Distance traveled readout */}
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="bg-blue-950/60 p-2.5 rounded-xl border border-blue-500/30">
                  <span className="text-blue-300 block text-xs font-bold">🔵 {actor1Name} (v = {vSlow.toFixed(1)} km/h):</span>
                  <div className="text-white font-black text-sm mt-0.5">
                    {distSlowRun.toFixed(2)} km
                  </div>
                  <span className="text-slate-400 text-xs">
                    ({(distSlowRun / lakeLength).toFixed(2)} vòng hồ)
                  </span>
                </div>

                <div className="bg-purple-950/60 p-2.5 rounded-xl border border-purple-500/30">
                  <span className="text-purple-300 block text-xs font-bold">🟣 {actor2Name} (v = {vFast.toFixed(1)} km/h):</span>
                  <div className="text-white font-black text-sm mt-0.5">
                    {distFastRun.toFixed(2)} km
                  </div>
                  <span className="text-slate-400 text-xs">
                    ({(distFastRun / lakeLength).toFixed(2)} vòng hồ)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4B. MÔ PHỎNG ĐƯỜNG THẲNG */}
      {motionMode !== 'circular' && motionMode !== 'stream' && (
        <div className="relative bg-slate-900 rounded-2xl p-5 overflow-hidden shadow-inner space-y-4">
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span className="font-bold text-amber-400">📍 Mốc A (0 km)</span>
            <span className="text-emerald-400 font-black">
              {motionMode === 'opposite'
                ? `Thời gian gặp nhau: t = ${distS} : (${v1} + ${v2}) = ${
                    meetFrac.isInteger
                      ? `${meetFrac.num} giờ`
                      : meetFrac.isTerminating && meetFrac.decimalValue.toString().split('.')[1]?.length <= 2
                      ? `${meetFrac.decimalValue} giờ (${meetFrac.num}/${meetFrac.den} giờ)`
                      : `${meetFrac.num}/${meetFrac.den} giờ`
                  }${isMeetMinutesInteger ? ` (${hoursMeeting > 0 ? `${hoursMeeting} giờ ` : ''}${minutesMeeting} phút)` : ''}`
                : v1 > v2
                ? `Thời gian đuổi kịp: t = ${distS} : (${v1} - ${v2}) = ${
                    meetFrac.isInteger
                      ? `${meetFrac.num} giờ`
                      : meetFrac.isTerminating && meetFrac.decimalValue.toString().split('.')[1]?.length <= 2
                      ? `${meetFrac.decimalValue} giờ (${meetFrac.num}/${meetFrac.den} giờ)`
                      : `${meetFrac.num}/${meetFrac.den} giờ`
                  }${isMeetMinutesInteger ? ` (${hoursMeeting > 0 ? `${hoursMeeting} giờ ` : ''}${minutesMeeting} phút)` : ''}`
                : 'Xe 1 chạy chậm hơn hoặc bằng Xe 2 nên sẽ không bao giờ đuổi kịp!'}
            </span>
            <span className="font-bold text-amber-400">📍 Mốc B ({distS} km)</span>
          </div>

          {/* Road */}
          <div className="relative w-full h-20 bg-slate-800 rounded-2xl border-y-2 border-dashed border-yellow-500/50 flex items-center px-6">
            {/* Car 1 */}
            {(() => {
              const pos1 = Math.min(100, Math.max(0, ((v1 * simTime) / distS) * 100));
              return (
                <div
                  className="absolute transition-all duration-75 flex flex-col items-center"
                  style={{ left: `${pos1}%`, transform: 'translateX(-50%)' }}
                >
                  <span className="text-xs font-bold text-blue-300 bg-blue-950/95 px-2 py-0.5 rounded-md mb-1 whitespace-nowrap border border-blue-500/40 shadow-sm">
                    Xe 1: {(v1 * simTime).toFixed(1)} km ({v1} km/h)
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-lg ring-2 ring-blue-400">
                    🚗
                  </div>
                </div>
              );
            })()}

            {/* Car 2 */}
            {(() => {
              const pos2 =
                motionMode === 'opposite'
                  ? Math.max(0, 100 - ((v2 * simTime) / distS) * 100)
                  : Math.min(100, ((v2 * simTime) / distS) * 100);
              return (
                <div
                  className="absolute transition-all duration-75 flex flex-col items-center"
                  style={{ left: `${pos2}%`, transform: 'translateX(-50%)' }}
                >
                  <span className="text-xs font-bold text-rose-300 bg-rose-950/95 px-2 py-0.5 rounded-md mb-1 whitespace-nowrap border border-rose-500/40 shadow-sm">
                    Xe 2: {(v2 * simTime).toFixed(1)} km ({v2} km/h)
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-xl shadow-lg ring-2 ring-rose-400">
                    🏍️
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="bg-slate-800/90 rounded-xl p-3 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-3 font-mono border border-slate-700">
            <span>
              Tổng quãng đường đã đi:{' '}
              <strong className="text-yellow-400">
                {((v1 + (motionMode === 'opposite' ? v2 : -v2)) * simTime).toFixed(1)} km
              </strong>
            </span>
            <span>
              Khoảng cách hiện tại giữa 2 xe:{' '}
              <strong className="text-cyan-400">
                {motionMode === 'opposite'
                  ? Math.max(0, distS - (v1 + v2) * simTime).toFixed(1)
                  : Math.max(0, distS - (v1 - v2) * simTime).toFixed(1)}{' '}
                km
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* 4C. MÔ PHỎNG DÒNG NƯỚC */}
      {motionMode === 'stream' && (
        <div className="bg-gradient-to-b from-cyan-900 to-blue-950 rounded-2xl p-5 text-white space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-cyan-800/60 p-4 rounded-xl border border-cyan-500/40 space-y-2">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                1. Vận tốc xuôi dòng (v_xuôi)
              </span>
              <div className="text-xl font-black text-cyan-100">
                v_xuôi = {vBoat} + {vStream} = {vXuoi} km/h
              </div>
              <p className="text-xs text-cyan-200/80">
                Dòng nước đẩy thuyền đi nhanh hơn đúng {vStream} km/h.
              </p>
            </div>

            <div className="bg-blue-800/60 p-4 rounded-xl border border-blue-500/40 space-y-2">
              <span className="text-xs font-bold text-blue-300 uppercase tracking-wider block">
                2. Vận tốc ngược dòng (v_ngược)
              </span>
              <div className="text-xl font-black text-blue-100">
                v_ngược = {vBoat} - {vStream} = {vNguoc} km/h
              </div>
              <p className="text-xs text-blue-200/80">
                Nước cản trở làm ca nô giảm đi đúng {vStream} km/h.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/70 rounded-2xl p-5 border-2 border-indigo-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            {motionMode === 'circular' ? 'Toán Chuyển Động Nâng Cao Lớp 5' : 'Chuẩn phương pháp Sư phạm'}
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-indigo-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-indigo-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {motionMode === 'circular' && (
            <p>
              "Mỗi sáng <strong>{actor1Name}</strong> cùng anh chạy bộ quanh bờ hồ. Hai anh em chạy cùng chiều với vận tốc không đổi, xuất phát cùng một lúc, từ cùng một điểm thì sau <strong>{tSameMin} phút</strong> lại gặp nhau. Tính vận tốc trung bình của {actor1Name}. Biết rằng một vòng quanh bờ hồ dài <strong>{lakeLength} km</strong>, {actor1Name} chạy chậm hơn anh và nếu chạy ngược chiều thì sau <strong>{tOppMin} phút</strong> lại gặp nhau."
            </p>
          )}
          {motionMode === 'opposite' && (
            <p>
              "Quãng đường AB dài <strong>{distS} km</strong>. Cùng một lúc, một ô tô đi từ A về B với vận tốc{' '}
              <strong>{v1} km/h</strong> và một xe máy đi từ B về A với vận tốc <strong>{v2} km/h</strong>. Hỏi sau bao lâu hai xe gặp nhau và điểm gặp nhau cách A bao nhiêu ki-lô-mét?"
            </p>
          )}
          {motionMode === 'same' && (
            <p>
              "Hai xe cùng xuất phát lúc 7 giờ. Xe máy đi từ B với vận tốc <strong>{v2} km/h</strong>. Cùng lúc đó ô tô đi từ A cách B một đoạn{' '}
              <strong>{distS} km</strong> đuổi theo xe máy với vận tốc <strong>{v1} km/h</strong>. Hỏi sau bao lâu ô tô đuổi kịp xe máy và điểm đuổi kịp cách A bao nhiêu ki-lô-mét?"
            </p>
          )}
          {motionMode === 'stream' && (
            <p>
              "Một ca nô có vận tốc thực khi nước yên lặng là <strong>{vBoat} km/h</strong>. Vận tốc dòng nước là{' '}
              <strong>{vStream} km/h</strong>. Tính vận tốc của ca nô khi xuôi dòng và khi ngược dòng."
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="space-y-3 text-sm">
          <div className="font-bold uppercase tracking-wider text-xs text-indigo-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {/* BÀI GIẢI CHO DẠNG CHẠY QUANH BỜ HỒ (KHÉP KÍN) */}
          {motionMode === 'circular' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-slate-800 shadow-2xs">
              {/* Bước 1: Đổi đơn vị thời gian */}
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 1: Đổi các đơn vị thời gian sang giờ:</p>
                <div className="ml-4 font-mono font-bold text-indigo-900 text-sm flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    {tSameMin} phút = {sameFrac.isInteger ? (
                      `${sameFrac.num} giờ`
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <MathFraction num={sameFrac.num} den={sameFrac.den} />&nbsp;giờ
                        {sameFrac.isTerminating && sameFrac.decimalValue.toString().split('.')[1]?.length <= 2 ? ` (= ${sameFrac.decimalValue} giờ)` : ''}
                      </span>
                    )}
                  </span>
                  <span>và</span>
                  <span className="inline-flex items-center gap-1.5">
                    {tOppMin} phút = {oppFrac.isInteger ? (
                      `${oppFrac.num} giờ`
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <MathFraction num={oppFrac.num} den={oppFrac.den} />&nbsp;giờ
                        {oppFrac.isTerminating && oppFrac.decimalValue.toString().split('.')[1]?.length <= 2 ? ` (= ${oppFrac.decimalValue} giờ)` : ''}
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Bước 2: Tìm Hiệu vận tốc */}
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  • Bước 2: Tìm hiệu vận tốc của hai anh em (khi chạy cùng chiều):
                </p>
                <p className="ml-4 text-slate-600 text-xs">
                  Vì hai người xuất phát cùng một lúc, từ cùng một điểm và chạy cùng chiều, nên khi gặp lại nhau thì người anh đã chạy nhiều hơn {actor1Name} đúng 1 vòng hồ ({lakeLength} km).
                </p>
                <p className="ml-4 text-slate-700">Hiệu vận tốc của hai anh em là:</p>
                <div className="ml-4 font-mono font-bold text-indigo-800 text-sm flex items-center gap-1.5 flex-wrap">
                  <span>{lakeLength} : </span>
                  {sameFrac.isInteger ? (
                    <span>{sameFrac.num}</span>
                  ) : (
                    <>
                      <MathFraction num={sameFrac.num} den={sameFrac.den} />
                      <span> = {lakeLength} × </span>
                      <MathFraction num={sameFrac.den} den={sameFrac.num} />
                      {sameFrac.den !== 1 && <span> = {lakeLength * sameFrac.den}/{sameFrac.num}</span>}
                    </>
                  )}
                  <span> = </span>
                  <strong className="text-indigo-950 text-base">{formatExactQuotientString(vDiffFrac.num, vDiffFrac.den)} (km/giờ)</strong>
                </div>
              </div>

              {/* Bước 3: Tìm Tổng vận tốc */}
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  • Bước 3: Tìm tổng vận tốc của hai anh em (khi chạy ngược chiều):
                </p>
                <p className="ml-4 text-slate-600 text-xs">
                  Vì hai người chạy ngược chiều từ cùng một điểm nên khi gặp nhau lần đầu tiên, tổng quãng đường hai anh em đã chạy đúng bằng 1 vòng hồ ({lakeLength} km).
                </p>
                <p className="ml-4 text-slate-700">Tổng vận tốc của hai anh em là:</p>
                <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center gap-1.5 flex-wrap">
                  <span>{lakeLength} : </span>
                  {oppFrac.isInteger ? (
                    <span>{oppFrac.num}</span>
                  ) : (
                    <>
                      <MathFraction num={oppFrac.num} den={oppFrac.den} />
                      <span> = {lakeLength} × </span>
                      <MathFraction num={oppFrac.den} den={oppFrac.num} />
                      {oppFrac.den !== 1 && <span> = {lakeLength * oppFrac.den}/{oppFrac.num}</span>}
                    </>
                  )}
                  <span> = </span>
                  <strong className="text-emerald-950 text-base">{formatExactQuotientString(vSumFrac.num, vSumFrac.den)} (km/giờ)</strong>
                </div>
              </div>

              {/* Bước 4: Tìm vận tốc của Nam (Quy về Tổng - Hiệu) */}
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  • Bước 4: Tìm vận tốc trung bình của {actor1Name} (Bài toán Tìm hai số khi biết Tổng và Hiệu):
                </p>
                <p className="ml-4 text-slate-700">
                  Vận tốc trung bình của {actor1Name} là:
                </p>
                <div className="ml-4 font-mono font-bold text-amber-800 text-base flex items-center gap-2 flex-wrap">
                  <span>({formatExactQuotientString(vSumFrac.num, vSumFrac.den)} - {formatExactQuotientString(vDiffFrac.num, vDiffFrac.den)}) : 2 = </span>
                  <strong className="text-amber-950 bg-amber-100 px-2 py-0.5 rounded-lg border border-amber-300">
                    {formatExactQuotientString(vSlowFrac.num, vSlowFrac.den)} km/giờ
                  </strong>
                </div>
                <p className="ml-4 text-slate-600 text-xs pt-1">
                  (Vận tốc của người anh là: {formatExactQuotientString(vSlowFrac.num, vSlowFrac.den)} + {formatExactQuotientString(vDiffFrac.num, vDiffFrac.den)} = <strong>{formatExactQuotientString(vFastFrac.num, vFastFrac.den)} km/giờ</strong>)
                </p>
              </div>

              {/* Đáp số */}
              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: Vận tốc trung bình của {actor1Name}: <strong>{formatExactQuotientString(vSlowFrac.num, vSlowFrac.den)} km/giờ</strong> (Anh: <strong>{formatExactQuotientString(vFastFrac.num, vFastFrac.den)} km/giờ</strong>)
                </span>
              </div>
            </div>
          )}

          {/* CÁC BÀI GIẢI CŨ */}
          {motionMode === 'opposite' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-slate-800 shadow-2xs">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 1: Tìm tổng quãng đường hai xe đi được trong một giờ:</p>
                <p className="ml-4 text-slate-700">Sau mỗi giờ, cả hai xe cùng đi được quãng đường là:</p>
                <p className="ml-4 font-mono font-bold text-blue-700 text-sm">{v1} + {v2} = {v1 + v2} (km)</p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 2: Tìm thời gian để hai xe gặp nhau:</p>
                <p className="ml-4 text-slate-700">Thời gian đi để hai xe gặp nhau là:</p>
                <div className="ml-4 font-mono font-bold text-emerald-700 text-sm flex items-center gap-1.5 flex-wrap">
                  <span>{distS} : {v1 + v2} = </span>
                  {meetFrac.isInteger ? (
                    <strong className="text-emerald-950 text-base">{meetFrac.num} (giờ)</strong>
                  ) : (
                    <>
                      <MathFraction num={meetFrac.num} den={meetFrac.den} />
                      <span>(giờ)</span>
                      {meetFrac.isTerminating && meetFrac.decimalValue.toString().split('.')[1]?.length <= 2 && (
                        <span> = {meetFrac.decimalValue} (giờ)</span>
                      )}
                      {isMeetMinutesInteger && (
                        <span className="text-emerald-950">
                          {' '}
                          = {hoursMeeting > 0 ? `${hoursMeeting} giờ ` : ''}
                          {minutesMeeting} phút
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 3: Tìm điểm gặp nhau cách A bao xa:</p>
                <div className="ml-4 font-mono font-bold text-indigo-700 text-sm flex items-center gap-1.5 flex-wrap">
                  <span>{v1} × </span>
                  {meetFrac.isInteger ? (
                    <span>{meetFrac.num} = </span>
                  ) : (
                    <>
                      <MathFraction num={meetFrac.num} den={meetFrac.den} />
                      <span> = </span>
                    </>
                  )}
                  <strong className="text-indigo-950 text-base">{formatExactQuotientString(distXe1Frac.num, distXe1Frac.den)} (km)</strong>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-end gap-6 font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>
                    {meetFrac.isInteger
                      ? `${meetFrac.num} giờ`
                      : isMeetMinutesInteger
                      ? (hoursMeeting > 0 ? `${hoursMeeting} giờ ${minutesMeeting} phút` : `${minutesMeeting} phút (${meetFrac.num}/${meetFrac.den} giờ)`)
                      : `${meetFrac.num}/${meetFrac.den} giờ`}
                  </strong>; Điểm gặp cách A: <strong>{formatExactQuotientString(distXe1Frac.num, distXe1Frac.den)} km</strong>
                </span>
              </div>
            </div>
          )}

          {motionMode === 'same' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-slate-800 shadow-2xs">
              {v1 > v2 ? (
                <>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">• Bước 1: Tìm quãng đường ô tô rút ngắn được sau mỗi giờ (Hiệu vận tốc):</p>
                    <p className="ml-4 font-mono font-bold text-blue-700 text-sm">{v1} - {v2} = {v1 - v2} (km)</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">• Bước 2: Tìm thời gian để ô tô đuổi kịp xe máy:</p>
                    <div className="ml-4 font-mono font-bold text-emerald-700 text-sm flex items-center gap-1.5 flex-wrap">
                      <span>{distS} : {v1 - v2} = </span>
                      {meetFrac.isInteger ? (
                        <strong className="text-emerald-950 text-base">{meetFrac.num} (giờ)</strong>
                      ) : (
                        <>
                          <MathFraction num={meetFrac.num} den={meetFrac.den} />
                          <span>(giờ)</span>
                          {meetFrac.isTerminating && meetFrac.decimalValue.toString().split('.')[1]?.length <= 2 && (
                            <span> = {meetFrac.decimalValue} (giờ)</span>
                          )}
                          {isMeetMinutesInteger && (
                            <span className="text-emerald-950">
                              {' '}
                              = {hoursMeeting > 0 ? `${hoursMeeting} giờ ` : ''}
                              {minutesMeeting} phút
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">• Bước 3: Tìm điểm đuổi kịp cách điểm xuất phát A:</p>
                    <div className="ml-4 font-mono font-bold text-indigo-700 text-sm flex items-center gap-1.5 flex-wrap">
                      <span>{v1} × </span>
                      {meetFrac.isInteger ? (
                        <span>{meetFrac.num} = </span>
                      ) : (
                        <>
                          <MathFraction num={meetFrac.num} den={meetFrac.den} />
                          <span> = </span>
                        </>
                      )}
                      <strong className="text-indigo-950 text-base">{formatExactQuotientString(distXe1Frac.num, distXe1Frac.den)} (km)</strong>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-end gap-6 font-bold text-slate-900 text-sm">
                    <span>
                      Đáp số: <strong>
                        {meetFrac.isInteger
                          ? `${meetFrac.num} giờ`
                          : isMeetMinutesInteger
                          ? (hoursMeeting > 0 ? `${hoursMeeting} giờ ${minutesMeeting} phút` : `${minutesMeeting} phút (${meetFrac.num}/${meetFrac.den} giờ)`)
                          : `${meetFrac.num}/${meetFrac.den} giờ`}
                      </strong>; Điểm gặp cách A: <strong>{formatExactQuotientString(distXe1Frac.num, distXe1Frac.den)} km</strong>
                    </span>
                  </div>
                </>
              ) : (
                <div className="p-4 bg-rose-50 text-rose-800 rounded-xl flex items-center gap-2 text-sm">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>Vì vận tốc ô tô ({v1} km/h) không lớn hơn vận tốc xe máy ({v2} km/h) nên ô tô không bao giờ đuổi kịp!</span>
                </div>
              )}
            </div>
          )}

          {motionMode === 'stream' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-slate-800 shadow-2xs">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 1: Tính vận tốc của ca nô khi xuôi dòng nước:</p>
                <p className="ml-4 font-mono font-bold text-cyan-700 text-sm">{vBoat} + {vStream} = {vXuoi} (km/h)</p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 2: Tính vận tốc của ca nô khi ngược dòng nước:</p>
                <p className="ml-4 font-mono font-bold text-blue-700 text-sm">{vBoat} - {vStream} = {vNguoc} (km/h)</p>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-end gap-6 font-bold text-slate-900 text-sm">
                <span>Đáp số: Xuôi dòng: <strong>{vXuoi} km/h</strong>; Ngược dòng: <strong>{vNguoc} km/h</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Action Button to Solver */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                motionMode === 'circular'
                  ? `Mỗi sáng ${actor1Name} cùng anh chạy bộ quanh bờ hồ Nghĩa Tân. Hai anh em chạy cùng chiều với vận tốc không đổi, xuất phát cùng một lúc, từ cùng một điểm thì sau ${tSameMin} phút lại gặp nhau. Tính vận tốc trung bình của ${actor1Name}. Biết rằng một vòng quanh bờ hồ dài ${lakeLength}km, ${actor1Name} chạy chậm hơn anh và nếu chạy ngược chiều thì sau ${tOppMin} phút lại gặp nhau.`
                  : motionMode === 'opposite'
                  ? `Quãng đường AB dài ${distS}km. Lúc 7 giờ một ô tô đi từ A về B với vận tốc ${v1} km/h, cùng lúc đó một xe máy đi từ B về A với vận tốc ${v2} km/h. Hỏi hai xe gặp nhau lúc mấy giờ và điểm gặp nhau cách A bao nhiêu km?`
                  : motionMode === 'same'
                  ? `Hai điểm A và B cách nhau ${distS}km. Lúc 7 giờ một ô tô khởi hành từ A với vận tốc ${v1} km/h đuổi theo một xe máy khởi hành cùng lúc từ B với vận tốc ${v2} km/h. Hỏi sau bao lâu ô tô đuổi kịp xe máy?`
                  : `Một ca nô đi xuôi dòng một khúc sông với vận tốc dòng nước là ${vStream} km/h. Vận tốc của ca nô khi nước yên lặng là ${vBoat} km/h. Tính vận tốc ca nô khi xuôi dòng và ngược dòng.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Xem đề bài & Lời giải mẫu số liệu này
          </button>
        </div>
      </div>
    </div>
  );
};
