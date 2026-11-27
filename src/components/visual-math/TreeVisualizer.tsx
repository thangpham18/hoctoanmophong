import React, { useState } from 'react';
import { Trees, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';

interface TreeVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [treeCase, setTreeCase] = useState<'both' | 'one' | 'none' | 'closed'>('both');
  const [roadLength, setRoadLength] = useState<number>(60);
  const [treeDistance, setTreeDistance] = useState<number>(5);
  const [bothSides, setBothSides] = useState<boolean>(false);

  // Calculations
  const numIntervals = Math.max(1, Math.floor(roadLength / (treeDistance || 1)));
  const numTreesPerSide =
    treeCase === 'both'
      ? numIntervals + 1
      : treeCase === 'one'
      ? numIntervals
      : treeCase === 'none'
      ? Math.max(0, numIntervals - 1)
      : numIntervals;

  const totalTrees = bothSides && treeCase !== 'closed' ? numTreesPerSide * 2 : numTreesPerSide;

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🌳
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>TOÁN TRỒNG CÂY (TOÁN LỚP 4 & LỚP 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Phương pháp Khoảng Cách
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hóa 4 dạng toán trồng cây điển hình: Trồng cả hai đầu, một đầu, không trồng hai đầu và đường khép kín.
            </p>
          </div>
        </div>

        {/* 4 cases switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'both', label: '1. Trồng cả 2 đầu (+1)' },
            { id: 'one', label: '2. Trồng 1 đầu (=)' },
            { id: 'none', label: '3. Không trồng 2 đầu (-1)' },
            { id: 'closed', label: '4. Đường khép kín (=)' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setTreeCase(c.id as any)}
              className={`px-3 py-1.5 text-xs font-black rounded-xl border transition cursor-pointer ${
                treeCase === c.id
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC TRỌNG TÂM */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-emerald-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ TOÁN TRỒNG CÂY</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-1">
            <span className="font-bold text-emerald-800 block">Trường hợp 1 (Trồng 2 đầu):</span>
            <p className="font-mono text-emerald-900 bg-emerald-50/70 p-1.5 rounded font-bold text-center">
              Số cây = Số khoảng cách + 1
            </p>
            <p className="text-slate-600 text-xs">
              Hai đầu mút đều có cây nên số cây luôn nhiều hơn số khoảng cách là 1 cây.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-1">
            <span className="font-bold text-teal-800 block">Trường hợp 2 (Trồng 1 đầu):</span>
            <p className="font-mono text-teal-900 bg-teal-50/70 p-1.5 rounded font-bold text-center">
              Số cây = Số khoảng cách
            </p>
            <p className="text-slate-600 text-xs">
              Một đầu có cây, một đầu là ngã ba hoặc nhà dân. Số cây đúng bằng số khoảng cách.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-1">
            <span className="font-bold text-amber-800 block">Trường hợp 3 (Không trồng 2 đầu):</span>
            <p className="font-mono text-amber-900 bg-amber-50/70 p-1.5 rounded font-bold text-center">
              Số cây = Số khoảng cách - 1
            </p>
            <p className="text-slate-600 text-xs">
              Cả 2 đầu đường đều có vật cản (ngã tư, cầu, cổng trường) nên số cây ít hơn số khoảng cách 1 cây.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-emerald-200 space-y-1">
            <span className="font-bold text-cyan-800 block">Trường hợp 4 (Đường khép kín):</span>
            <p className="font-mono text-cyan-900 bg-cyan-50/70 p-1.5 rounded font-bold text-center">
              Số cây = Chu vi : Khoảng cách
            </p>
            <p className="text-slate-600 text-xs">
              Trồng quanh ao hồ, bồn hoa hình vuông/tròn: Điểm đầu trùng điểm cuối nên Số cây = Số khoảng cách.
            </p>
          </div>
        </div>

        <div className="p-2.5 bg-white/70 rounded-xl border border-emerald-200 text-slate-700 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>📌 <strong>Công thức cơ sở:</strong> Số khoảng cách = Chiều dài đoạn đường : Khoảng cách giữa 2 cây liền kề</span>
          <span>📌 <strong>Trồng 2 bên đường:</strong> Tổng số cây = Số cây 1 bên × 2</span>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP HOẶC KÉO SLIDER */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-600" /> NHẬP / GÕ TRỰC TIẾP THÔNG SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Bạn có thể gõ trực tiếp số đo vào ô
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Road Length */}
          <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-emerald-900">
                {treeCase === 'closed' ? 'Chu vi bờ hồ / bồn hoa (P):' : 'Chiều dài đoạn đường (L):'}
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="5"
                  max="1000"
                  value={roadLength}
                  onChange={(e) => setRoadLength(Math.max(5, Number(e.target.value) || 0))}
                  className="w-20 px-2 py-1 text-right font-mono font-black text-sm text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-500 font-bold">m</span>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={roadLength}
              onChange={(e) => setRoadLength(Number(e.target.value))}
              className="w-full h-2 bg-emerald-100 rounded-lg cursor-pointer accent-emerald-600"
            />
          </div>

          {/* Tree Distance */}
          <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-teal-900">Khoảng cách giữa 2 cây (d):</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={treeDistance}
                  onChange={(e) => setTreeDistance(Math.max(1, Number(e.target.value) || 0))}
                  className="w-16 px-2 py-1 text-right font-mono font-black text-sm text-teal-700 bg-teal-50 border border-teal-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-xs text-slate-500 font-bold">m</span>
              </div>
            </div>
            <input
              type="range"
              min="2"
              max="20"
              value={treeDistance}
              onChange={(e) => setTreeDistance(Number(e.target.value))}
              className="w-full h-2 bg-teal-100 rounded-lg cursor-pointer accent-teal-600"
            />
          </div>

          {/* Both sides option */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col justify-center">
            {treeCase !== 'closed' ? (
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={bothSides}
                  onChange={(e) => setBothSides(e.target.checked)}
                  className="w-4 h-4 rounded-md text-emerald-600 accent-emerald-600 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Trồng cả 2 bên lề đường</span>
                  <span className="text-xs text-slate-500">Số cây sẽ nhân đôi (×2)</span>
                </div>
              </label>
            ) : (
              <div className="text-xs text-cyan-800 font-medium">
                🏞 Đường khép kín (bờ hồ) chỉ tính một vòng quanh bờ.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN */}
      <div className="bg-gradient-to-b from-emerald-950 to-slate-900 rounded-2xl p-5 text-white space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono text-emerald-300">
          <span>Tổng số khoảng cách: <strong>{roadLength} : {treeDistance} = {numIntervals} khoảng</strong></span>
          <span className="text-yellow-300 font-bold">
            Số cây cần trồng (1 bên): <strong>{numTreesPerSide} cây</strong>
            {bothSides && treeCase !== 'closed' && ` ➔ 2 bên: ${totalTrees} cây`}
          </span>
        </div>

        {/* Visual Road / Strip */}
        <div className="bg-slate-800/80 border border-emerald-500/30 rounded-2xl p-4 overflow-x-auto">
          {treeCase !== 'closed' ? (
            <div className="min-w-[400px] flex items-center justify-between relative py-6">
              {/* Road line */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-4 bg-amber-900/60 rounded-full border-y border-amber-500/30" />

              {/* Intervals and markers */}
              {Array.from({ length: numIntervals + 1 }).map((_, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === numIntervals;
                let hasTree = true;
                if (treeCase === 'one' && isLast) hasTree = false;
                if (treeCase === 'none' && (isFirst || isLast)) hasTree = false;

                return (
                  <div key={idx} className="relative z-10 flex flex-col items-center">
                    {hasTree ? (
                      <div className="flex flex-col items-center">
                        <span className="text-xl -mb-1 animate-bounce">🌳</span>
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white shadow-xs" />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center opacity-60">
                        <span className="text-xs text-rose-300 font-bold -mb-1">🚫</span>
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80 ring-1 ring-white" />
                      </div>
                    )}
                    <span className="text-xs text-slate-400 font-mono mt-1">{idx * treeDistance}m</span>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Closed pond circle */
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative w-48 h-48 rounded-full border-4 border-dashed border-cyan-400 bg-cyan-900/40 flex items-center justify-center shadow-lg">
                <span className="text-xs font-mono font-black text-cyan-200 text-center px-4">
                  Bờ ao / Bồn hoa<br />Chu vi: {roadLength}m
                </span>
                {Array.from({ length: Math.min(16, numIntervals) }).map((_, i) => {
                  const angle = (i / Math.min(16, numIntervals)) * 2 * Math.PI;
                  const x = 50 + 44 * Math.cos(angle);
                  const y = 50 + 44 * Math.sin(angle);
                  return (
                    <div
                      key={i}
                      className="absolute text-base -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${x}%`, top: `${y}%` }}
                    >
                      🌳
                    </div>
                  );
                })}
              </div>
              <span className="text-xs text-slate-400 mt-2 italic">
                * Mô phỏng phân bố đều {numTreesPerSide} cây xung quanh vòng bờ khép kín
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH TRỰC QUAN NÀY */}
      <div className="bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 rounded-2xl p-5 border-2 border-emerald-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
          <div className="flex items-center gap-2 text-emerald-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            Lời giải sư phạm chuẩn
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-emerald-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-emerald-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {treeCase !== 'closed' ? (
            <p>
              "Một đoạn đường dài <strong>{roadLength} m</strong>. Người ta trồng cây {bothSides ? 'ở cả hai bên đường' : 'ở một bên đường'}, khoảng cách giữa hai cây liên tiếp là <strong>{treeDistance} m</strong>. Biết rằng{' '}
              {treeCase === 'both'
                ? 'ở cả hai đầu đường đều có trồng cây'
                : treeCase === 'one'
                ? 'chỉ trồng cây ở một đầu đường, đầu kia là ngã ba không trồng'
                : 'ở cả hai đầu đường đều không trồng cây vì vướng cổng trường'}
              . Hỏi phải trồng tất cả bao nhiêu cây?"
            </p>
          ) : (
            <p>
              "Xung quanh một bồn hoa hình tròn (hoặc một bờ hồ) có chu vi là <strong>{roadLength} m</strong>, người ta trồng các cây cảnh cách đều nhau <strong>{treeDistance} m</strong>. Hỏi xung quanh bồn hoa đó trồng được bao nhiêu cây cảnh?"
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-emerald-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-900">• Bước 1: Tính số khoảng cách cây trên đoạn đường:</p>
            <p className="ml-4 text-slate-700">
              Số khoảng cách giữa các cây là:
            </p>
            <p className="ml-4 font-mono font-bold text-emerald-700 text-sm">
              {roadLength} : {treeDistance} = {numIntervals} (khoảng cách)
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-slate-900">• Bước 2: Tính số cây trồng ở một bên đường:</p>
            {treeCase === 'both' && (
              <>
                <p className="ml-4 text-slate-700">
                  Vì ở cả hai đầu đường đều có trồng cây, nên số cây nhiều hơn số khoảng cách là 1 cây:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-700 text-sm">
                  {numIntervals} + 1 = {numTreesPerSide} (cây)
                </p>
              </>
            )}
            {treeCase === 'one' && (
              <>
                <p className="ml-4 text-slate-700">
                  Vì chỉ trồng cây ở một đầu đường, nên số cây đúng bằng số khoảng cách:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-700 text-sm">
                  {numIntervals} = {numTreesPerSide} (cây)
                </p>
              </>
            )}
            {treeCase === 'none' && (
              <>
                <p className="ml-4 text-slate-700">
                  Vì cả hai đầu đường đều không trồng cây, nên số cây ít hơn số khoảng cách là 1 cây:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-700 text-sm">
                  {numIntervals} - 1 = {numTreesPerSide} (cây)
                </p>
              </>
            )}
            {treeCase === 'closed' && (
              <>
                <p className="ml-4 text-slate-700">
                  Vì trồng vòng quanh bờ hồ (đường khép kín) nên điểm đầu trùng điểm cuối, số cây đúng bằng số khoảng cách:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-700 text-sm">
                  {numIntervals} = {numTreesPerSide} (cây)
                </p>
              </>
            )}
          </div>

          {bothSides && treeCase !== 'closed' && (
            <div className="space-y-1">
              <p className="font-bold text-slate-900">• Bước 3: Tính số cây trồng ở cả hai bên đường:</p>
              <p className="ml-4 text-slate-700">
                Vì trồng cả hai bên lề đường nên tổng số cây cần trồng là:
              </p>
              <p className="ml-4 font-mono font-bold text-teal-700 text-sm">
                {numTreesPerSide} × 2 = {totalTrees} (cây)
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>Đáp số: <strong>{totalTrees} cây</strong></span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                treeCase !== 'closed'
                  ? `Một đoạn đường dài ${roadLength}m. Người ta trồng cây ${bothSides ? 'ở cả hai bên đường' : 'ở một bên đường'}, khoảng cách giữa 2 cây liên tiếp là ${treeDistance}m. Biết rằng ${
                      treeCase === 'both'
                        ? 'trồng cả 2 đầu đường'
                        : treeCase === 'one'
                        ? 'chỉ trồng ở 1 đầu đường'
                        : 'cả 2 đầu đường đều không trồng cây'
                    }. Hỏi có tất cả bao nhiêu cây?`
                  : `Xung quanh một bồn hoa có chu vi ${roadLength}m người ta trồng các cây hoa cách đều nhau ${treeDistance}m. Hỏi trồng được bao nhiêu cây?`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
