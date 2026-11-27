import React, { useState } from 'react';
import {
  Calculator,
  BookOpen,
  Brain,
  CheckCircle2,
  Plus,
  Minus,
  X,
  Divide,
  Sparkles,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';

interface FractionOperationsVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type OperationType = 'add' | 'subtract' | 'multiply' | 'divide' | 'fractionOfNumber';

export const FractionOperationsVisualizer: React.FC<FractionOperationsVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [op, setOp] = useState<OperationType>('add');

  // Fractions: a/b and c/d
  const [num1, setNum1] = useState<number>(1);
  const [den1, setDen1] = useState<number>(3);
  const [num2, setNum2] = useState<number>(1);
  const [den2, setDen2] = useState<number>(4);

  // For fraction of a number: a/b of N
  const [wholeN, setWholeN] = useState<number>(60);

  // GCD helper
  const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

  // Common Denominator for Add/Sub
  const commonDen = den1 * den2;
  const scaledNum1 = num1 * den2;
  const scaledNum2 = num2 * den1;

  // Add result
  const addNumRaw = scaledNum1 + scaledNum2;
  const addGcd = gcd(addNumRaw, commonDen);
  const addNumSimp = addNumRaw / addGcd;
  const addDenSimp = commonDen / addGcd;

  // Sub result
  const subNumRaw = scaledNum1 - scaledNum2;
  const subGcd = gcd(subNumRaw, commonDen);
  const subNumSimp = subNumRaw / subGcd;
  const subDenSimp = commonDen / subGcd;

  // Mul result
  const mulNumRaw = num1 * num2;
  const mulDenRaw = den1 * den2;
  const mulGcd = gcd(mulNumRaw, mulDenRaw);
  const mulNumSimp = mulNumRaw / mulGcd;
  const mulDenSimp = mulDenRaw / mulGcd;

  // Div result (num1/den1 : num2/den2 = num1/den1 * den2/num2)
  const divNumRaw = num1 * den2;
  const divDenRaw = den1 * num2;
  const divGcd = num2 > 0 ? gcd(divNumRaw, divDenRaw) : 1;
  const divNumSimp = divNumRaw / divGcd;
  const divDenSimp = divDenRaw / divGcd;

  // Fraction of whole number: (wholeN * num1) / den1
  const fracOfNumVal = (wholeN * num1) / den1;

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn phép tính */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-black uppercase tracking-wider">
              Lớp 4 & Lớp 5 - 4 phép tính phân số
            </span>
            <span className="text-xs text-slate-500 font-medium">Quy đồng, Đảo ngược & Nhân diện tích</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-purple-600" />
            Mô Hình Các Phép Tính Với Phân Số
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setOp('add')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              op === 'add' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Cộng (+)
          </button>
          <button
            onClick={() => setOp('subtract')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              op === 'subtract' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Minus className="w-3.5 h-3.5" /> Trừ (-)
          </button>
          <button
            onClick={() => setOp('multiply')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              op === 'multiply' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <X className="w-3.5 h-3.5" /> Nhân (×)
          </button>
          <button
            onClick={() => setOp('divide')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              op === 'divide' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Divide className="w-3.5 h-3.5" /> Chia (:)
          </button>
          <button
            onClick={() => setOp('fractionOfNumber')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
              op === 'fractionOfNumber' ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Phân số của số
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-purple-50/80 via-white to-pink-50/80 rounded-2xl p-4.5 border-2 border-purple-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-purple-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-purple-600" />
          <span>QUY TẮC CẦN NHỚ: PHÉP {op === 'add' ? 'CỘNG' : op === 'subtract' ? 'TRỪ' : op === 'multiply' ? 'NHÂN' : op === 'divide' ? 'CHIA' : 'TÌM PHÂN SỐ CỦA MỘT SỐ'} PHÂN SỐ</span>
        </div>

        <div className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-purple-200 space-y-1.5">
          {op === 'add' && (
            <p>
              • <strong>Muốn cộng hai phân số khác mẫu số:</strong> Ta quy đồng mẫu số hai phân số đó, rồi cộng hai tử số với nhau và giữ nguyên mẫu số chung.<br />
              Công thức: <code className="font-mono font-bold text-purple-800 bg-purple-50 px-1 py-0.5 rounded">a/b + c/d = (a×d + c×b) / (b×d)</code>. Rút gọn kết quả về phân số tối giản (nếu có).
            </p>
          )}
          {op === 'subtract' && (
            <p>
              • <strong>Muốn trừ hai phân số khác mẫu số:</strong> Ta quy đồng mẫu số hai phân số đó, rồi trừ tử số của phân số thứ nhất cho tử số của phân số thứ hai và giữ nguyên mẫu số chung.<br />
              Công thức: <code className="font-mono font-bold text-purple-800 bg-purple-50 px-1 py-0.5 rounded">a/b - c/d = (a×d - c×b) / (b×d)</code>.
            </p>
          )}
          {op === 'multiply' && (
            <p>
              • <strong>Muốn nhân hai phân số:</strong> Ta lấy tử số nhân với tử số, mẫu số nhân với mẫu số.<br />
              Công thức: <code className="font-mono font-bold text-purple-800 bg-purple-50 px-1 py-0.5 rounded">a/b × c/d = (a × c) / (b × d)</code>.
            </p>
          )}
          {op === 'divide' && (
            <p>
              • <strong>Muốn chia một phân số cho một phân số:</strong> Ta lấy phân số thứ nhất nhân với phân số thứ hai đảo ngược.<br />
              Công thức: <code className="font-mono font-bold text-purple-800 bg-purple-50 px-1 py-0.5 rounded">a/b : c/d = a/b × d/c = (a × d) / (b × c)</code>.
            </p>
          )}
          {op === 'fractionOfNumber' && (
            <p>
              • <strong>Muốn tìm a/b của số N:</strong> Ta lấy số N nhân với a rồi chia cho b (hoặc lấy N chia cho b rồi nhân với a).<br />
              Công thức: <code className="font-mono font-bold text-purple-800 bg-purple-50 px-1 py-0.5 rounded">Giá trị = N × a/b = (N × a) : b</code>.
            </p>
          )}
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CÁC PHÂN SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-purple-600" /> NHẬP / GÕ TRỰC TIẾP TỬ SỐ & MẪU SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Mẫu số phải lớn hơn 0
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          {/* Fraction 1 */}
          <div className="bg-white p-3.5 rounded-2xl border border-purple-200 shadow-2xs flex flex-col items-center gap-1.5 w-32">
            <span className="text-xs font-bold text-slate-500 uppercase">Phân số thứ nhất</span>
            <input
              type="number"
              min="0"
              max="100"
              value={num1}
              onChange={(e) => setNum1(Math.max(0, Number(e.target.value) || 0))}
              className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
              title="Tử số thứ nhất"
            />
            <div className="w-16 h-0.5 bg-slate-400 rounded-full" />
            <input
              type="number"
              min="1"
              max="100"
              value={den1}
              onChange={(e) => setDen1(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
              title="Mẫu số thứ nhất"
            />
          </div>

          {/* Operation Symbol */}
          <div className="w-10 h-10 rounded-full bg-purple-100 border border-purple-300 flex items-center justify-center text-purple-900 font-black text-xl shadow-xs">
            {op === 'add' ? '+' : op === 'subtract' ? '-' : op === 'multiply' ? '×' : op === 'divide' ? ':' : 'của'}
          </div>

          {/* Fraction 2 or Whole Number */}
          {op === 'fractionOfNumber' ? (
            <div className="bg-white p-3.5 rounded-2xl border border-purple-200 shadow-2xs flex flex-col items-center justify-center gap-1.5 w-36">
              <span className="text-xs font-bold text-slate-500 uppercase">Số N</span>
              <input
                type="number"
                min="1"
                max="10000"
                value={wholeN}
                onChange={(e) => setWholeN(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 px-2.5 py-2 text-center font-mono font-black text-xl text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
                title="Số N"
              />
            </div>
          ) : (
            <div className="bg-white p-3.5 rounded-2xl border border-purple-200 shadow-2xs flex flex-col items-center gap-1.5 w-32">
              <span className="text-xs font-bold text-slate-500 uppercase">Phân số thứ hai</span>
              <input
                type="number"
                min="0"
                max="100"
                value={num2}
                onChange={(e) => setNum2(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
                title="Tử số thứ hai"
              />
              <div className="w-16 h-0.5 bg-slate-400 rounded-full" />
              <input
                type="number"
                min="1"
                max="100"
                value={den2}
                onChange={(e) => setDen2(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 px-2 py-1 text-center font-mono font-black text-lg text-purple-900 bg-purple-50 border border-purple-300 rounded-lg"
                title="Mẫu số thứ hai"
              />
            </div>
          )}

          {/* Equal Sign */}
          <div className="text-2xl font-black text-slate-400">=</div>

          {/* Result Fraction */}
          <div className="bg-purple-600 text-white p-3.5 rounded-2xl shadow-md flex flex-col items-center gap-1.5 w-32">
            <span className="text-xs font-black uppercase text-purple-200">Kết quả</span>
            {op === 'fractionOfNumber' ? (
              <span className="font-mono font-black text-2xl py-2">{fracOfNumVal}</span>
            ) : (
              <>
                <span className="font-mono font-black text-xl">
                  {op === 'add' ? addNumSimp : op === 'subtract' ? subNumSimp : op === 'multiply' ? mulNumSimp : divNumSimp}
                </span>
                <div className="w-16 h-0.5 bg-white/80 rounded-full" />
                <span className="font-mono font-black text-xl">
                  {op === 'add' ? addDenSimp : op === 'subtract' ? subDenSimp : op === 'multiply' ? mulDenSimp : divDenSimp}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: THANH QUY ĐỒNG & LƯỚI HÌNH HỌC */}
      <div className="bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="text-xs font-black uppercase tracking-wider text-purple-200">
              TRỰC QUAN HÓA BẢN CHẤT HÌNH HỌC CỦA PHÉP TÍNH
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30 flex items-center gap-1.5 flex-wrap">
            {op === 'add' && <span>Mẫu số chung = {commonDen}</span>}
            {op === 'subtract' && <span>Mẫu số chung = {commonDen}</span>}
            {op === 'multiply' && (
              <span className="flex items-center gap-1">
                <span>Diện tích hình chữ nhật</span>
                <MathFraction num={num1} den={den1} />
                <span>×</span>
                <MathFraction num={num2} den={den2} />
              </span>
            )}
            {op === 'divide' && (
              <span className="flex items-center gap-1">
                <span>Nhân đảo ngược:</span>
                <MathFraction num={num1} den={den1} />
                <span>×</span>
                <MathFraction num={den2} den={num2} />
              </span>
            )}
            {op === 'fractionOfNumber' && (
              <span className="flex items-center gap-1">
                <MathFraction num={num1} den={den1} />
                <span>của {wholeN} = {fracOfNumVal}</span>
              </span>
            )}
          </div>
        </div>

        {/* Visual Progress / Bars */}
        <div className="py-3 flex flex-col items-center justify-center gap-4">
          {(op === 'add' || op === 'subtract') && (
            <div className="w-full max-w-lg space-y-3">
              {/* Bar 1: original and scaled */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-purple-200">
                  <span className="flex items-center gap-1">
                    <span>Phân số 1:</span>
                    <MathFraction num={num1} den={den1} />
                    <span>=</span>
                    <MathFraction num={scaledNum1} den={commonDen} />
                  </span>
                </div>
                <div className="h-6 w-full bg-white/10 rounded-lg overflow-hidden border border-white/20 flex">
                  <div
                    className="h-full bg-purple-500 flex items-center justify-center text-xs font-mono font-bold"
                    style={{ width: `${Math.min(100, (num1 / den1) * 100)}%` }}
                  >
                    <MathFraction num={num1} den={den1} className="text-xs" />
                  </div>
                </div>
              </div>

              {/* Bar 2: original and scaled */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-pink-200">
                  <span className="flex items-center gap-1">
                    <span>Phân số 2:</span>
                    <MathFraction num={num2} den={den2} />
                    <span>=</span>
                    <MathFraction num={scaledNum2} den={commonDen} />
                  </span>
                </div>
                <div className="h-6 w-full bg-white/10 rounded-lg overflow-hidden border border-white/20 flex">
                  <div
                    className="h-full bg-pink-500 flex items-center justify-center text-xs font-mono font-bold"
                    style={{ width: `${Math.min(100, (num2 / den2) * 100)}%` }}
                  >
                    <MathFraction num={num2} den={den2} className="text-xs" />
                  </div>
                </div>
              </div>

              {/* Combined Result Bar */}
              <div className="space-y-1 pt-2 border-t border-white/10">
                <div className="flex justify-between items-center text-xs text-amber-300 font-bold">
                  <span className="flex items-center gap-1">
                    <span>Kết quả ({op === 'add' ? 'Tổng' : 'Hiệu'}):</span>
                    <MathFraction num={op === 'add' ? addNumSimp : subNumSimp} den={op === 'add' ? addDenSimp : subDenSimp} />
                  </span>
                </div>
                <div className="h-7 w-full bg-white/10 rounded-lg overflow-hidden border border-white/20 flex">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center text-slate-950 text-xs font-mono font-black"
                    style={{ width: `${Math.min(100, Math.max(0, ((op === 'add' ? addNumRaw : subNumRaw) / commonDen) * 100))}%` }}
                  >
                    <MathFraction num={op === 'add' ? addNumSimp : subNumSimp} den={op === 'add' ? addDenSimp : subDenSimp} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {op === 'multiply' && (
            <div className="space-y-2 text-center">
              <span className="text-xs text-purple-200 block">
                Mô hình diện tích chữ nhật: Chiều dài chia làm {den1} phần, Chiều rộng chia làm {den2} phần. Tổng số ô = {den1} × {den2} = {mulDenRaw} ô.
              </span>
              <div className="inline-block p-2 bg-white/5 rounded-xl border border-white/15">
                <div
                  className="grid gap-0.5"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(12, den1)}, 1fr)`,
                    width: `${Math.min(300, den1 * 26)}px`,
                    height: `${Math.min(200, den2 * 26)}px`,
                  }}
                >
                  {Array.from({ length: den1 * den2 }).map((_, idx) => {
                    const col = idx % den1;
                    const row = Math.floor(idx / den1);
                    const isShaded = col < num1 && row < num2;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xs border border-white/10 ${
                          isShaded ? 'bg-amber-400' : 'bg-white/5'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="text-xs text-amber-300 font-mono font-bold flex items-center justify-center gap-1 flex-wrap">
                <span>Phần giao diện tích (màu vàng): {num1} × {num2} = {mulNumRaw} ô / {mulDenRaw} ô =</span>
                <MathFraction num={mulNumSimp} den={mulDenSimp} />
              </div>
            </div>
          )}

          {op === 'divide' && (
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center space-y-2">
              <div className="text-sm font-mono text-amber-300 font-bold flex items-center justify-center gap-2 flex-wrap">
                <MathFraction num={num1} den={den1} />
                <span>:</span>
                <MathFraction num={num2} den={den2} />
                <span>=</span>
                <MathFraction num={num1} den={den1} />
                <span>×</span>
                <MathFraction num={den2} den={num2} />
                <span>=</span>
                <MathFraction num={`${num1} × ${den2}`} den={`${den1} × ${num2}`} />
                <span>=</span>
                <MathFraction num={divNumRaw} den={divDenRaw} />
              </div>
              <div className="text-xs text-slate-300 flex items-center justify-center gap-1">
                <span>Phân số tối giản =</span>
                <strong className="text-emerald-300 font-mono text-base inline-flex items-center">
                  <MathFraction num={divNumSimp} den={divDenSimp} />
                </strong>
              </div>
            </div>
          )}

          {op === 'fractionOfNumber' && (
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center space-y-2">
              <p className="text-sm text-slate-200">
                Lấy số {wholeN} chia đều làm {den1} phần bằng nhau, mỗi phần có giá trị là: {wholeN} : {den1} = {(wholeN / den1).toFixed(2).replace(/\.00$/, '')}
              </p>
              <p className="text-base text-amber-300 font-bold font-mono">
                Lấy {num1} phần: {(wholeN / den1).toFixed(2).replace(/\.00$/, '')} × {num1} = {fracOfNumVal}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-purple-50/70 via-white to-pink-50/70 rounded-2xl p-5 border-2 border-purple-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2 text-purple-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-800">
            Dạng chuẩn SGK Lớp 4 - 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-purple-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-purple-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {op === 'add' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tính:</span>
              <MathFraction num={num1} den={den1} />
              <span>+</span>
              <MathFraction num={num2} den={den2} />.
              <span>Nêu rõ từng bước quy đồng và rút gọn kết quả."</span>
            </div>
          )}
          {op === 'subtract' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tính:</span>
              <MathFraction num={num1} den={den1} />
              <span>-</span>
              <MathFraction num={num2} den={den2} />.
              <span>Nêu rõ từng bước quy đồng và rút gọn kết quả."</span>
            </div>
          )}
          {op === 'multiply' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tính:</span>
              <MathFraction num={num1} den={den1} />
              <span>×</span>
              <MathFraction num={num2} den={den2} />.
              <span>Nêu rõ cách thực hiện phép nhân phân số."</span>
            </div>
          )}
          {op === 'divide' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tính:</span>
              <MathFraction num={num1} den={den1} />
              <span>:</span>
              <MathFraction num={num2} den={den2} />.
              <span>Nêu rõ quy tắc nhân với phân số đảo ngược."</span>
            </div>
          )}
          {op === 'fractionOfNumber' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>"Tìm</span>
              <MathFraction num={num1} den={den1} />
              <span>của {wholeN}. Nêu rõ quy tắc và các bước tính."</span>
            </div>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-purple-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {(op === 'add' || op === 'subtract') && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 1: Quy đồng mẫu số hai phân số:</p>
                <p className="ml-4 text-slate-700">
                  Mẫu số chung là: {den1} × {den2} = <strong>{commonDen}</strong>.
                </p>
                <div className="ml-4 p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <MathFraction num={num1} den={den1} />
                    <span>=</span>
                    <MathFraction num={`${num1} × ${den2}`} den={`${den1} × ${den2}`} />
                    <span>=</span>
                    <strong><MathFraction num={scaledNum1} den={commonDen} /></strong>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <MathFraction num={num2} den={den2} />
                    <span>=</span>
                    <MathFraction num={`${num2} × ${den1}`} den={`${den2} × ${den1}`} />
                    <span>=</span>
                    <strong><MathFraction num={scaledNum2} den={commonDen} /></strong>
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• Bước 2: Thực hiện phép {op === 'add' ? 'cộng' : 'trừ'}:</p>
                <div className="ml-4 p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm flex items-center gap-2 flex-wrap">
                  <MathFraction num={num1} den={den1} />
                  <span>{op === 'add' ? '+' : '-'}</span>
                  <MathFraction num={num2} den={den2} />
                  <span>=</span>
                  <MathFraction num={scaledNum1} den={commonDen} />
                  <span>{op === 'add' ? '+' : '-'}</span>
                  <MathFraction num={scaledNum2} den={commonDen} />
                  <span>=</span>
                  <MathFraction num={`${scaledNum1} ${op === 'add' ? '+' : '-'} ${scaledNum2}`} den={commonDen} />
                  <span>=</span>
                  <strong className="text-purple-950 text-base">
                    <MathFraction num={op === 'add' ? addNumRaw : subNumRaw} den={commonDen} />
                  </strong>
                </div>
              </div>

              {addGcd > 1 || subGcd > 1 ? (
                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 3: Rút gọn về phân số tối giản:</p>
                  <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center gap-2">
                    <MathFraction num={op === 'add' ? addNumRaw : subNumRaw} den={commonDen} />
                    <span>=</span>
                    <strong className="text-emerald-900 text-base">
                      <MathFraction num={op === 'add' ? addNumSimp : subNumSimp} den={op === 'add' ? addDenSimp : subDenSimp} />
                    </strong>
                  </div>
                </div>
              ) : null}

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Đáp số:</span>
                  <strong className="text-purple-950 inline-flex items-center">
                    <MathFraction num={op === 'add' ? addNumSimp : subNumSimp} den={op === 'add' ? addDenSimp : subDenSimp} />
                  </strong>
                </div>
              </div>
            </div>
          )}

          {op === 'multiply' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">• Bước 1: Nhân tử số với tử số, mẫu số với mẫu số:</p>
                <div className="ml-4 p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm flex items-center gap-2 flex-wrap">
                  <MathFraction num={num1} den={den1} />
                  <span>×</span>
                  <MathFraction num={num2} den={den2} />
                  <span>=</span>
                  <MathFraction num={`${num1} × ${num2}`} den={`${den1} × ${den2}`} />
                  <span>=</span>
                  <strong className="text-purple-950 text-base">
                    <MathFraction num={mulNumRaw} den={mulDenRaw} />
                  </strong>
                </div>
              </div>

              {mulGcd > 1 && (
                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Rút gọn phân số về tối giản:</p>
                  <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center gap-2 flex-wrap">
                    <MathFraction num={mulNumRaw} den={mulDenRaw} />
                    <span>=</span>
                    <MathFraction num={`${mulNumRaw} : ${mulGcd}`} den={`${mulDenRaw} : ${mulGcd}`} />
                    <span>=</span>
                    <strong className="text-emerald-900 text-base">
                      <MathFraction num={mulNumSimp} den={mulDenSimp} />
                    </strong>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Đáp số:</span>
                  <strong className="text-purple-950 inline-flex items-center">
                    <MathFraction num={mulNumSimp} den={mulDenSimp} />
                  </strong>
                </div>
              </div>
            </div>
          )}

          {op === 'divide' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                  <span>• Bước 1: Lấy phân số thứ nhất nhân với phân số thứ hai đảo ngược (</span>
                  <MathFraction num={den2} den={num2} />
                  <span>):</span>
                </div>
                <div className="ml-4 p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm flex items-center gap-2 flex-wrap">
                  <MathFraction num={num1} den={den1} />
                  <span>:</span>
                  <MathFraction num={num2} den={den2} />
                  <span>=</span>
                  <MathFraction num={num1} den={den1} />
                  <span>×</span>
                  <MathFraction num={den2} den={num2} />
                  <span>=</span>
                  <MathFraction num={`${num1} × ${den2}`} den={`${den1} × ${num2}`} />
                  <span>=</span>
                  <strong className="text-purple-950 text-base">
                    <MathFraction num={divNumRaw} den={divDenRaw} />
                  </strong>
                </div>
              </div>

              {divGcd > 1 && (
                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <p className="font-bold text-slate-900">• Bước 2: Rút gọn phân số về tối giản:</p>
                  <div className="ml-4 font-mono font-bold text-emerald-800 text-sm flex items-center gap-2">
                    <MathFraction num={divNumRaw} den={divDenRaw} />
                    <span>=</span>
                    <strong className="text-emerald-900 text-base">
                      <MathFraction num={divNumSimp} den={divDenSimp} />
                    </strong>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Đáp số:</span>
                  <strong className="text-purple-950 inline-flex items-center">
                    <MathFraction num={divNumSimp} den={divDenSimp} />
                  </strong>
                </div>
              </div>
            </div>
          )}

          {op === 'fractionOfNumber' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                  <span>• Giá trị</span>
                  <MathFraction num={num1} den={den1} />
                  <span>của số {wholeN} là:</span>
                </div>
                <p className="ml-4 text-slate-700">Ta lấy {wholeN} nhân với {num1} rồi chia cho {den1}:</p>
                <div className="ml-4 p-3 bg-purple-50/80 rounded-xl border border-purple-200 font-mono text-sm flex items-center gap-2 flex-wrap">
                  <span>{wholeN} ×</span>
                  <MathFraction num={num1} den={den1} />
                  <span>= ({wholeN} × {num1}) : {den1} =</span>
                  <strong className="text-purple-950 text-base">{fracOfNumVal}</strong>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <div className="flex items-center gap-1.5">
                  <span>Đáp số:</span>
                  <strong className="text-purple-950 text-base">{fracOfNumVal}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                op === 'add'
                  ? `Tính phân số: ${num1}/${den1} + ${num2}/${den2}.`
                  : op === 'subtract'
                  ? `Tính phân số: ${num1}/${den1} - ${num2}/${den2}.`
                  : op === 'multiply'
                  ? `Tính phân số: ${num1}/${den1} × ${num2}/${den2}.`
                  : op === 'divide'
                  ? `Tính phân số: ${num1}/${den1} : ${num2}/${den2}.`
                  : `Tìm ${num1}/${den1} của số ${wholeN}.`,
                'Lớp 4'
              )
            }
            className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
    </div>
  );
};
