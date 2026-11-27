import React, { useState } from 'react';
import { Clock, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';

interface ClockVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const ClockVisualizer: React.FC<ClockVisualizerProps> = ({ onSelectProblemToSolve }) => {
  // Clock 1 (Start)
  const [startHour, setStartHour] = useState<number>(8);
  const [startMinute, setStartMinute] = useState<number>(15);

  // Clock 2 (End)
  const [endHour, setEndHour] = useState<number>(10);
  const [endMinute, setEndMinute] = useState<number>(45);

  // Time difference calculation
  const startTotalMinutes = startHour * 60 + startMinute;
  const endTotalMinutes = endHour * 60 + endMinute;
  const diffMinutes = Math.max(0, endTotalMinutes - startTotalMinutes);
  const elapsedHours = Math.floor(diffMinutes / 60);
  const elapsedMins = diffMinutes % 60;

  // Angles for Clock 1
  const startMinuteAngle = startMinute * 6; // 360 / 60 = 6 deg/min
  const startHourAngle = (startHour % 12) * 30 + startMinute * 0.5; // 30 deg/hr + 0.5 deg/min

  // Angle between clock hands for start clock
  const handAngleDiff = Math.abs(startHourAngle - startMinuteAngle);
  const handAngle = Math.min(handAngleDiff, 360 - handAngleDiff);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            ⏰
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>ĐỒNG HỒ & KHOẢNG THỜI GIAN (TOÁN LỚP 3, 4, 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                Xem Giờ & Tính Thời Gian Trôi Qua
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Mô phỏng mặt đồng hồ kim và số, tính khoảng thời gian giữa 2 thời điểm, cách trừ số đo thời gian có nhớ.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-sky-50 to-blue-50 border-2 border-sky-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-sky-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-sky-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ XEM ĐỒNG HỒ & ĐO THỜI GIAN</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-sky-200 space-y-1">
            <span className="font-bold text-sky-900 block">① Đơn vị đo thời gian:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              - 1 ngày = 24 giờ (từ 0 giờ đến 24 giờ).<br />
              - 1 giờ = 60 phút. Kim phút quay 1 vòng (60 phút) thì kim giờ nhích được 1 khoảng (30°).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-sky-200 space-y-1">
            <span className="font-bold text-blue-900 block">② Cách đọc giờ buổi chiều / tối:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Lấy số giờ trên đồng hồ cộng thêm 12.<br />
              Ví dụ: 1 giờ chiều = 13 giờ; 8 giờ tối = 20 giờ.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-sky-200 space-y-1">
            <span className="font-bold text-indigo-900 block">③ Tính khoảng thời gian:</span>
            <p className="font-mono text-indigo-900 bg-indigo-50 p-1 rounded font-bold text-center">
              Thời gian trôi qua = Thời điểm kết thúc - Thời điểm bắt đầu
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP THỜI ĐIỂM */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-sky-600" /> NHẬP / GÕ TRỰC TIẾP THỜI GIAN BẮT ĐẦU VÀ KẾT THÚC:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Nhập giờ (0-23) và phút (0-59)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Start Time */}
          <div className="bg-white p-3.5 rounded-xl border border-sky-200 space-y-3">
            <span className="text-xs font-bold text-sky-900 block">
              ⏱ Thời điểm bắt đầu (Lúc xuất phát / vào học):
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={startHour}
                  onChange={(e) => setStartHour(Math.min(23, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-sky-800 bg-sky-50 border border-sky-300 rounded-lg"
                />
                <span className="text-xs font-bold text-slate-600">giờ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={startMinute}
                  onChange={(e) => setStartMinute(Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-sky-800 bg-sky-50 border border-sky-300 rounded-lg"
                />
                <span className="text-xs font-bold text-slate-600">phút</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="59"
              value={startMinute}
              onChange={(e) => setStartMinute(Number(e.target.value))}
              className="w-full h-2 bg-sky-100 rounded-lg cursor-pointer accent-sky-600"
            />
          </div>

          {/* End Time */}
          <div className="bg-white p-3.5 rounded-xl border border-blue-200 space-y-3">
            <span className="text-xs font-bold text-blue-900 block">
              🏁 Thời điểm kết thúc (Lúc đến nơi / tan học):
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={endHour}
                  onChange={(e) => setEndHour(Math.min(23, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-blue-800 bg-blue-50 border border-blue-300 rounded-lg"
                />
                <span className="text-xs font-bold text-slate-600">giờ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={endMinute}
                  onChange={(e) => setEndMinute(Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-blue-800 bg-blue-50 border border-blue-300 rounded-lg"
                />
                <span className="text-xs font-bold text-slate-600">phút</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="59"
              value={endMinute}
              onChange={(e) => setEndMinute(Number(e.target.value))}
              className="w-full h-2 bg-blue-100 rounded-lg cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH ĐỒNG HỒ KIM SVG */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-inner flex flex-col items-center">
        <div className="w-full flex justify-between text-xs font-mono text-sky-300 font-bold">
          <span>Thời điểm bắt đầu: {String(startHour).padStart(2, '0')}:{String(startMinute).padStart(2, '0')}</span>
          <span className="text-yellow-300">
            Khoảng thời gian: {elapsedHours > 0 ? `${elapsedHours} giờ ` : ''}{elapsedMins} phút ({diffMinutes} phút)
          </span>
        </div>

        {/* SVG Clock Face */}
        <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-6">
          <svg width="200" height="200" viewBox="0 0 200 200">
            {/* Clock circle */}
            <circle cx="100" cy="100" r="90" fill="#1e293b" stroke="#38bdf8" strokeWidth="4" />
            <circle cx="100" cy="100" r="82" fill="#0f172a" />

            {/* Hour numerals */}
            {Array.from({ length: 12 }).map((_, i) => {
              const num = i + 1;
              const angle = (num * 30 * Math.PI) / 180;
              const x = 100 + 68 * Math.sin(angle);
              const y = 100 - 68 * Math.cos(angle);
              return (
                <text
                  key={num}
                  x={x}
                  y={y}
                  fill="#94a3b8"
                  fontSize="13"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {num}
                </text>
              );
            })}

            {/* Hour hand */}
            <line
              x1="100"
              y1="100"
              x2={100 + 46 * Math.sin((startHourAngle * Math.PI) / 180)}
              y2={100 - 46 * Math.cos((startHourAngle * Math.PI) / 180)}
              stroke="#f59e0b"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Minute hand */}
            <line
              x1="100"
              y1="100"
              x2={100 + 64 * Math.sin((startMinuteAngle * Math.PI) / 180)}
              y2={100 - 64 * Math.cos((startMinuteAngle * Math.PI) / 180)}
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Center dot */}
            <circle cx="100" cy="100" r="4.5" fill="#f8fafc" />
          </svg>

          {/* Digital display */}
          <div className="space-y-2 text-center sm:text-left">
            <div className="p-3 bg-slate-900 rounded-xl border border-sky-500/30">
              <span className="text-xs text-slate-400 uppercase font-mono block">Đồng hồ kỹ thuật số:</span>
              <span className="text-2xl font-black font-mono text-sky-400 tracking-wider">
                {String(startHour).padStart(2, '0')}:{String(startMinute).padStart(2, '0')}
              </span>
              <span className="text-xs text-slate-400 block pt-0.5">
                {startHour >= 12 ? `(${startHour - 12 || 12}:${String(startMinute).padStart(2, '0')} chiều/tối)` : `(${startHour}:${String(startMinute).padStart(2, '0')} sáng)`}
              </span>
            </div>

            <div className="text-xs font-mono text-slate-400">
              Góc giữa 2 kim: <strong className="text-yellow-400">{handAngle.toFixed(1)}°</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-sky-50/70 via-white to-blue-50/70 rounded-2xl p-5 border-2 border-sky-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-sky-100">
          <div className="flex items-center gap-2 text-sky-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">
            Toán thời gian
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-sky-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-sky-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <p>
            "Một bạn học sinh bắt đầu học bài từ lúc <strong>{startHour} giờ {startMinute} phút</strong> và hoàn thành lúc <strong>{endHour} giờ {endMinute} phút</strong>. Hỏi bạn đó đã học trong thời gian bao lâu?"
          </p>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-sky-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-2">
            <p className="font-bold text-slate-900">• Thời gian bạn học sinh đó học bài là:</p>
            {endMinute >= startMinute ? (
              <div className="ml-4 space-y-1">
                <p className="font-mono font-bold text-sky-800 text-sm">
                  {endHour} giờ {endMinute} phút - {startHour} giờ {startMinute} phút = <strong>{elapsedHours} giờ {elapsedMins} phút</strong>
                </p>
                <p className="text-slate-600 text-xs">
                  (Vì {endMinute} phút &gt; {startMinute} phút nên ta trừ trực tiếp: {endHour} - {startHour} = {elapsedHours} giờ; {endMinute} - {startMinute} = {elapsedMins} phút).
                </p>
              </div>
            ) : (
              <div className="ml-4 space-y-1.5">
                <p className="text-slate-700">
                  Vì {endMinute} phút bé hơn {startMinute} phút nên ta đổi {endHour} giờ {endMinute} phút thành <strong>{endHour - 1} giờ {endMinute + 60} phút</strong> (mượn 1 giờ = 60 phút):
                </p>
                <p className="font-mono font-bold text-sky-800 text-sm">
                  {endHour - 1} giờ {endMinute + 60} phút - {startHour} giờ {startMinute} phút = <strong>{elapsedHours} giờ {elapsedMins} phút</strong>
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>
              Đáp số: <strong>{elapsedHours > 0 ? `${elapsedHours} giờ ` : ''}{elapsedMins} phút</strong>
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Một người đi từ ${startHour} giờ ${startMinute} phút đến ${endHour} giờ ${endMinute} phút. Tính thời gian người đó đã đi.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
