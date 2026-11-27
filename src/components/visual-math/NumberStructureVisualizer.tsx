import React, { useState } from 'react';
import { Layers, BookOpen, CheckCircle2, Sparkles, ArrowRight, ArrowRightLeft, Plus } from 'lucide-react';
import { GradeLevel } from '../../types';

interface NumberStructureVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type StructMode = 'decompose' | 'append-digit' | 'swap-digits';

export const NumberStructureVisualizer: React.FC<NumberStructureVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [structMode, setStructMode] = useState<StructMode>('decompose');

  // 1. Decompose mode
  const [numInput, setNumInput] = useState<number>(4325);

  // 2. Append digit mode
  const [baseNum, setBaseNum] = useState<number>(35);
  const [appendDigit, setAppendDigit] = useState<number>(7);
  const [appendPos, setAppendPos] = useState<'right' | 'left'>('right');

  // 3. Swap digits mode (for 2-digit number ab)
  const [digitA, setDigitA] = useState<number>(7);
  const [digitB, setDigitB] = useState<number>(2);

  // Math evaluations for decompose
  const numStr = Math.abs(numInput).toString();
  const digits = numStr.split('').map(Number);
  const len = digits.length;

  const placeNames = ['Đơn vị', 'Chục', 'Trăm', 'Nghìn', 'Chục nghìn', 'Trăm nghìn', 'Triệu'];

  // Decomposed parts: e.g. for 4325: [4000, 300, 20, 5]
  const expandedParts = digits.map((d, idx) => {
    const power = len - 1 - idx;
    const value = d * Math.pow(10, power);
    const placeName = placeNames[power] || `10^${power}`;
    return { digit: d, power, value, placeName };
  });

  // Math evaluations for append digit
  const newNum =
    appendPos === 'right'
      ? Number(`${baseNum}${appendDigit}`)
      : Number(`${appendDigit}${baseNum}`);

  const diffIncrease = newNum - baseNum;
  const timesIncrease = appendPos === 'right' ? 10 : Math.pow(10, baseNum.toString().length);

  // Math evaluations for swap digits
  const origNum = digitA * 10 + digitB;
  const swappedNum = digitB * 10 + digitA;
  const swapDiff = Math.abs(swappedNum - origNum);
  const swapSum = origNum + swappedNum;

  return (
    <div className="space-y-6">
      {/* 1. Header & Sub-mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🧱
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>CẤU TẠO SỐ & PHÂN TÍCH HÀNG SỐ (TOÁN LỚP 3, 4, 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                Lớp 3, 4, 5
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hóa cấu tạo thập phân, dạng toán viết thêm chữ số vào bên phải/trái và bài toán đổi chỗ các chữ số.
            </p>
          </div>
        </div>

        {/* Sub-mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setStructMode('decompose')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              structMode === 'decompose'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Phân tích cấu tạo số
          </button>
          <button
            onClick={() => setStructMode('append-digit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              structMode === 'append-digit'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Viết thêm chữ số (Phải / Trái)
          </button>
          <button
            onClick={() => setStructMode('swap-digits')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              structMode === 'swap-digits'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Đổi chỗ chữ số (ab ⇄ ba)
          </button>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-cyan-50 via-teal-50 to-blue-50 border-2 border-cyan-200 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-cyan-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-cyan-700" />
          <span>CÁC HẰNG ĐẲNG THỨC CẤU TẠO SỐ TIỂU HỌC CẦN GHI NHỚ</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-cyan-900 block">① Phân tích theo hàng:</span>
            <p className="text-slate-700 text-xs leading-relaxed">
              • Số có 2 chữ số: <strong>ab = a × 10 + b</strong><br />
              • Số có 3 chữ số: <strong>abc = a × 100 + b × 10 + c = ab × 10 + c</strong><br />
              • Số có 4 chữ số: <strong>abcd = a × 1000 + b × 100 + c × 10 + d</strong>
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-cyan-900 block">② Viết thêm chữ số k:</span>
            <p className="text-slate-700 text-xs leading-relaxed">
              • Viết vào <strong>bên phải</strong> số x: số mới = <strong>x × 10 + k</strong> (gấp 10 lần và thêm k đơn vị).<br />
              • Viết vào <strong>bên trái</strong> số có 2 chữ số: số mới tăng thêm <strong>k × 100</strong> đơn vị.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-cyan-200 space-y-1">
            <span className="font-bold text-cyan-900 block">③ Đổi chỗ các chữ số:</span>
            <p className="text-slate-700 text-xs leading-relaxed">
              • Hiệu: <strong>ba - ab = 9 × (b - a)</strong> (luôn chia hết cho 9).<br />
              • Tổng: <strong>ab + ba = 11 × (a + b)</strong> (luôn chia hết cho 11).
            </p>
          </div>
        </div>
      </div>

      {/* 3. BẢNG ĐIỀU KHIỂN & NHẬP THÔNG SỐ */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
            {structMode === 'decompose' && 'Nhập số tự nhiên cần phân tích:'}
            {structMode === 'append-digit' && 'Thiết lập số ban đầu và chữ số viết thêm:'}
            {structMode === 'swap-digits' && 'Chọn 2 chữ số a và b (a khác b):'}
          </span>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="text-slate-500 mr-1">Mẫu nhanh:</span>
            {structMode === 'decompose' && (
              <>
                <button
                  onClick={() => setNumInput(4325)}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  4325
                </button>
                <button
                  onClick={() => setNumInput(98706)}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  98706
                </button>
                <button
                  onClick={() => setNumInput(2025)}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  2025
                </button>
              </>
            )}

            {structMode === 'append-digit' && (
              <>
                <button
                  onClick={() => {
                    setBaseNum(35);
                    setAppendDigit(7);
                    setAppendPos('right');
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  Thêm 7 vào phải số 35
                </button>
                <button
                  onClick={() => {
                    setBaseNum(64);
                    setAppendDigit(2);
                    setAppendPos('left');
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  Thêm 2 vào trái số 64
                </button>
              </>
            )}

            {structMode === 'swap-digits' && (
              <>
                <button
                  onClick={() => {
                    setDigitA(7);
                    setDigitB(2);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  Số 72
                </button>
                <button
                  onClick={() => {
                    setDigitA(9);
                    setDigitB(4);
                  }}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-300 hover:bg-cyan-50 cursor-pointer font-medium"
                >
                  Số 94
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inputs */}
        {structMode === 'decompose' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="sm:col-span-2 bg-white p-3 rounded-xl border border-cyan-200 space-y-1">
              <label className="text-xs font-bold text-cyan-900">
                Số tự nhiên (từ 2 đến 6 chữ số):
              </label>
              <input
                type="number"
                min="1"
                max="999999"
                value={numInput}
                onChange={(e) => setNumInput(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                className="w-full px-3 py-1.5 font-mono font-black text-2xl text-center text-cyan-900 bg-cyan-50 border border-cyan-300 rounded-lg"
              />
            </div>
            <div className="bg-cyan-900 text-white p-3.5 rounded-xl text-center space-y-0.5 font-mono">
              <span className="text-xs text-cyan-300 block">Số này gồm có:</span>
              <span className="text-xl font-black">{digits.length}</span> chữ số
            </div>
          </div>
        )}

        {structMode === 'append-digit' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-3 rounded-xl border border-cyan-200 space-y-1">
              <label className="text-xs font-bold text-cyan-900">Số ban đầu:</label>
              <input
                type="number"
                min="1"
                value={baseNum}
                onChange={(e) => setBaseNum(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-slate-800 bg-cyan-50 border border-cyan-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <label className="text-xs font-bold text-amber-900">Chữ số viết thêm (0 - 9):</label>
              <input
                type="number"
                min="0"
                max="9"
                value={appendDigit}
                onChange={(e) =>
                  setAppendDigit(Math.min(9, Math.max(0, Math.floor(Number(e.target.value) || 0))))
                }
                className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-amber-900 bg-amber-50 border border-amber-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-900">Vị trí viết thêm:</label>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  onClick={() => setAppendPos('right')}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    appendPos === 'right'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Bên phải (đuôi)
                </button>
                <button
                  onClick={() => setAppendPos('left')}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    appendPos === 'left'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  Bên trái (đầu)
                </button>
              </div>
            </div>
          </div>
        )}

        {structMode === 'swap-digits' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-cyan-200 space-y-1">
              <label className="text-xs font-bold text-cyan-900">Chữ số hàng chục (a):</label>
              <input
                type="number"
                min="1"
                max="9"
                value={digitA}
                onChange={(e) =>
                  setDigitA(Math.min(9, Math.max(1, Math.floor(Number(e.target.value) || 1))))
                }
                className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-cyan-900 bg-cyan-50 border border-cyan-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-900">Chữ số hàng đơn vị (b):</label>
              <input
                type="number"
                min="0"
                max="9"
                value={digitB}
                onChange={(e) =>
                  setDigitB(Math.min(9, Math.max(0, Math.floor(Number(e.target.value) || 0))))
                }
                className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ HÌNH TRỰC QUAN HÓA THANH KÉO & SƠ ĐỒ ĐOẠN THẲNG */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-cyan-950 text-white rounded-3xl p-6 border-2 border-cyan-400/40 shadow-lg space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-800/80">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="font-extrabold text-sm uppercase tracking-wide text-cyan-300">
              {structMode === 'decompose' && `PHÂN RÃ CẤU TẠO CỦA SỐ: ${numInput.toLocaleString('vi-VN')}`}
              {structMode === 'append-digit' &&
                `SO SÁNH SỐ MỚI (${newNum}) VÀ SỐ CŨ (${baseNum})`}
              {structMode === 'swap-digits' && `QUAN HỆ ĐỐI XỨNG GIỮA ${origNum} VÀ ${swappedNum}`}
            </span>
          </div>
        </div>

        {/* Content based on active mode */}
        {structMode === 'decompose' && (
          <div className="space-y-4">
            {/* Expansion Strips (Thanh dãn nở số) */}
            <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-4">
              <span className="text-xs text-slate-300 uppercase tracking-wide block text-center font-bold">
                Thẻ giá trị từng hàng:
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {expandedParts.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-cyan-950/80 border-2 border-cyan-400/60 min-w-[90px] shadow-sm"
                  >
                    <span className="text-xs text-cyan-300 uppercase font-bold mb-1">
                      {item.placeName}
                    </span>
                    <span className="text-2xl font-black font-mono text-yellow-300">
                      {item.value.toLocaleString('vi-VN')}
                    </span>
                    <span className="text-xs text-slate-400 mt-1 font-mono">
                      = {item.digit} × {Math.pow(10, item.power).toLocaleString('vi-VN')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Full Expanded Equation */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 text-center font-mono text-base font-bold text-cyan-200">
                {numInput.toLocaleString('vi-VN')} ={' '}
                <span className="text-yellow-300">
                  {expandedParts.map((p) => p.value.toLocaleString('vi-VN')).join(' + ')}
                </span>
              </div>
            </div>

            {/* Flexible Grouping (Tách gộp linh hoạt) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
                <span className="font-bold text-amber-300 block">Tách chữ số hàng đơn vị:</span>
                <p className="text-slate-300 font-mono text-sm">
                  {numInput} = {Math.floor(numInput / 10)} × 10 + {numInput % 10}
                </p>
                <p className="text-xs text-slate-400">
                  (Gồm {Math.floor(numInput / 10)} chục và {numInput % 10} đơn vị)
                </p>
              </div>

              <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
                <span className="font-bold text-cyan-300 block">Tách chữ số hàng cao nhất:</span>
                <p className="text-slate-300 font-mono text-sm">
                  {numInput} = {digits[0] * Math.pow(10, len - 1)} +{' '}
                  {Number(numStr.slice(1)) || 0}
                </p>
                <p className="text-xs text-slate-400">
                  (Tách phần đầu và phần đuôi)
                </p>
              </div>
            </div>
          </div>
        )}

        {structMode === 'append-digit' && (
          <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-4 font-sans text-xs">
            <div className="flex flex-wrap items-center justify-center gap-4 text-center">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 min-w-[120px]">
                <span className="text-xs text-slate-400 block mb-1">Số ban đầu</span>
                <span className="text-2xl font-black font-mono text-white">{baseNum}</span>
              </div>
              <span className="text-xl text-cyan-400 font-bold">➔</span>
              <div className="p-3 bg-slate-900 rounded-xl border border-cyan-500/50 min-w-[140px]">
                <span className="text-xs text-cyan-300 block mb-1">
                  Viết thêm {appendDigit} vào {appendPos === 'right' ? 'bên phải' : 'bên trái'}
                </span>
                <span className="text-2xl font-black font-mono text-yellow-300">{newNum}</span>
              </div>
            </div>

            {/* Visual Line Diagram for append to right */}
            {appendPos === 'right' && (
              <div className="p-4 bg-slate-900 rounded-xl border border-cyan-500/30 space-y-3">
                <span className="font-bold text-amber-300 block">
                  Sơ đồ đoạn thẳng biểu thị số mới:
                </span>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-300 text-xs">Số cũ:</span>
                    <div className="h-6 w-16 bg-cyan-600 rounded-md flex items-center justify-center font-mono font-bold text-xs">
                      1 phần
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-slate-300 text-xs">Số mới:</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-6 w-7 bg-cyan-600 border border-cyan-400 rounded-xs flex items-center justify-center font-mono text-xs"
                        >
                          1p
                        </div>
                      ))}
                      <div className="h-6 px-2 bg-amber-500 rounded-r-md flex items-center justify-center font-mono font-black text-slate-900 text-xs ml-1">
                        +{appendDigit}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-slate-950 rounded-lg text-slate-200 space-y-1">
                  <p>
                    • Biểu thức liên hệ: <strong>{newNum} = {baseNum} × 10 + {appendDigit}</strong>.
                  </p>
                  <p>
                    • Số mới tăng so với số cũ là:{' '}
                    <strong>
                      {newNum} - {baseNum} = {diffIncrease} đơn vị
                    </strong>
                    .
                  </p>
                </div>
              </div>
            )}

            {appendPos === 'left' && (
              <div className="p-4 bg-slate-900 rounded-xl border border-cyan-500/30 space-y-2">
                <span className="font-bold text-cyan-300 block">Quy tắc tăng giá trị khi viết vào bên trái:</span>
                <p className="text-slate-300">
                  Số ban đầu ({baseNum}) có {baseNum.toString().length} chữ số. Khi viết thêm chữ số{' '}
                  {appendDigit} vào bên trái, chữ số {appendDigit} đứng ở hàng{' '}
                  {placeNames[baseNum.toString().length] || 'cao nhất'}.
                </p>
                <div className="p-2.5 bg-slate-950 rounded-lg font-mono text-sm text-yellow-300 font-bold">
                  {newNum} = {appendDigit * Math.pow(10, baseNum.toString().length)} + {baseNum}
                </div>
                <p className="text-emerald-300 font-bold">
                  ⟹ Số đó tăng thêm {appendDigit * Math.pow(10, baseNum.toString().length)} đơn vị!
                </p>
              </div>
            )}
          </div>
        )}

        {structMode === 'swap-digits' && (
          <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-4 font-sans text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-2 text-center">
                <span className="text-slate-400 block">Số ban đầu: ab</span>
                <span className="text-3xl font-black font-mono text-cyan-300">{origNum}</span>
                <p className="text-xs text-slate-400">
                  = {digitA} × 10 + {digitB}
                </p>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-2 text-center">
                <span className="text-slate-400 block">Số đổi chỗ: ba</span>
                <span className="text-3xl font-black font-mono text-amber-300">{swappedNum}</span>
                <p className="text-xs text-slate-400">
                  = {digitB} × 10 + {digitA}
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-300 font-bold">Hiệu của hai số:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  |{swappedNum} - {origNum}| = {swapDiff} = 9 × |{digitB} - {digitA}| (luôn chia hết cho 9)
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-300 font-bold">Tổng của hai số:</span>
                <span className="font-mono font-bold text-cyan-300 text-sm">
                  {origNum} + {swappedNum} = {swapSum} = 11 × ({digitA} + {digitB}) (luôn chia hết cho 11)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-cyan-50/70 via-white to-blue-50/70 rounded-2xl p-5 border-2 border-cyan-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-100">
          <div className="flex items-center gap-2 text-cyan-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-cyan-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-800">
            Toán Lớp 3, 4, 5
          </span>
        </div>

        {/* Problem Statement */}
        <div className="bg-white p-4 rounded-xl border border-cyan-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-cyan-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {structMode === 'decompose' && (
            <p>
              "Phân tích số <strong>{numInput.toLocaleString('vi-VN')}</strong> thành tổng giá trị các hàng và nêu rõ số này gồm bao nhiêu nghìn, trăm, chục, đơn vị."
            </p>
          )}
          {structMode === 'append-digit' && (
            <p>
              "Khi viết thêm chữ số <strong>{appendDigit}</strong> vào{' '}
              <strong>{appendPos === 'right' ? 'bên phải' : 'bên trái'}</strong> số <strong>{baseNum}</strong> thì số đó thay đổi như thế nào và tăng thêm bao nhiêu đơn vị?"
            </p>
          )}
          {structMode === 'swap-digits' && (
            <p>
              "Cho số có hai chữ số là <strong>{origNum}</strong>. Khi đổi chỗ hai chữ số của số đó ta được số mới là{' '}
              <strong>{swappedNum}</strong>. Tính tổng và hiệu của số mới và số cũ."
            </p>
          )}
        </div>

        {/* Detailed Solution Steps */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <h4 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
            Bài giải chi tiết:
          </h4>

          {structMode === 'decompose' && (
            <div className="space-y-2 text-xs">
              <p>Số {numInput.toLocaleString('vi-VN')} gồm có:</p>
              {expandedParts.map((p, i) => (
                <p key={i} className="pl-4">
                  - Chữ số <strong>{p.digit}</strong> ở hàng {p.placeName}, có giá trị là{' '}
                  <strong>{p.value.toLocaleString('vi-VN')}</strong>.
                </p>
              ))}
              <p className="pt-1">Ta viết thành tổng các hàng như sau:</p>
              <div className="p-2.5 bg-cyan-50 rounded-lg font-mono text-cyan-900 font-bold text-center">
                {numInput.toLocaleString('vi-VN')} = {expandedParts.map((p) => p.value.toLocaleString('vi-VN')).join(' + ')}
              </div>
            </div>
          )}

          {structMode === 'append-digit' && (
            <div className="space-y-2 text-xs">
              {appendPos === 'right' ? (
                <>
                  <p>
                    Khi viết thêm chữ số {appendDigit} vào bên phải số {baseNum}, ta được số mới là{' '}
                    <strong>{newNum}</strong>.
                  </p>
                  <p>Theo cấu tạo số thập phân:</p>
                  <div className="p-2.5 bg-cyan-50 rounded-lg font-mono text-cyan-900 font-bold">
                    {newNum} = {baseNum} × 10 + {appendDigit}
                  </div>
                  <p>
                    Như vậy, số mới <strong>gấp 10 lần số cũ và thêm {appendDigit} đơn vị</strong>.
                  </p>
                  <p>
                    Số đó tăng thêm số đơn vị là: {newNum} - {baseNum} = <strong>{diffIncrease}</strong> (đơn vị).
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Số ban đầu {baseNum} có {baseNum.toString().length} chữ số. Khi viết thêm chữ số{' '}
                    {appendDigit} vào bên trái, chữ số {appendDigit} ở hàng{' '}
                    {placeNames[baseNum.toString().length]}.
                  </p>
                  <div className="p-2.5 bg-cyan-50 rounded-lg font-mono text-cyan-900 font-bold">
                    {newNum} = {appendDigit * Math.pow(10, baseNum.toString().length)} + {baseNum}
                  </div>
                  <p>
                    Do đó, số đó tăng thêm đúng{' '}
                    <strong>{appendDigit * Math.pow(10, baseNum.toString().length)}</strong> đơn vị.
                  </p>
                </>
              )}
            </div>
          )}

          {structMode === 'swap-digits' && (
            <div className="space-y-2 text-xs">
              <p>
                Số đã cho là: {origNum} = {digitA} × 10 + {digitB}.
              </p>
              <p>
                Số mới sau khi đổi chỗ là: {swappedNum} = {digitB} × 10 + {digitA}.
              </p>
              <p>
                1. Hiệu giữa hai số là: |{swappedNum} - {origNum}| = <strong>{swapDiff}</strong>.
              </p>
              <p className="text-slate-600 pl-4">
                * Nhận xét: Hiệu luôn bằng 9 × |{digitB} - {digitA}| = 9 × {Math.abs(digitB - digitA)} = {swapDiff}.
              </p>
              <p>
                2. Tổng của hai số là: {origNum} + {swappedNum} = <strong>{swapSum}</strong>.
              </p>
              <p className="text-slate-600 pl-4">
                * Nhận xét: Tổng luôn bằng 11 × ({digitA} + {digitB}) = 11 × {digitA + digitB} = {swapSum}.
              </p>
            </div>
          )}
        </div>

        {/* Button to send problem to Solver */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() => {
              const text =
                structMode === 'decompose'
                  ? `Phân tích số ${numInput} thành tổng các hàng.`
                  : structMode === 'append-digit'
                  ? `Khi viết thêm chữ số ${appendDigit} vào ${appendPos === 'right' ? 'bên phải' : 'bên trái'} số ${baseNum} thì số đó thay đổi như thế nào?`
                  : `Cho số có 2 chữ số ${origNum}. Khi đổi chỗ 2 chữ số thì số mới thay đổi như thế nào so với số cũ?`;
              onSelectProblemToSolve(text, 'Lớp 4');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Giải bài toán tương tự dạng này</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
