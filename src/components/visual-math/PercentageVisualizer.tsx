import React, { useState } from 'react';
import {
  Percent,
  BookOpen,
  Brain,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Grid,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface PercentageVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type PercentProblemType = 'findRatio' | 'findValueOfPercent' | 'findNumberFromPercent' | 'priceChange';

export const PercentageVisualizer: React.FC<PercentageVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [problemType, setProblemType] = useState<PercentProblemType>('findRatio');

  // Parameters
  const [numA, setNumA] = useState<number>(15);
  const [numB, setNumB] = useState<number>(60);
  const [rateP, setRateP] = useState<number>(25); // 25%
  const [baseVal, setBaseVal] = useState<number>(200);
  const [changeType, setChangeType] = useState<'increase' | 'decrease'>('increase');
  const [changeRate, setChangeRate] = useState<number>(10); // 10%
  const [originalPrice, setOriginalPrice] = useState<number>(120000);

  // Computed results
  const calculatedPercent = numB > 0 ? (numA / numB) * 100 : 0;
  const valueOfPercent = (baseVal * rateP) / 100;
  const numberFromPercent = rateP > 0 ? (baseVal * 100) / rateP : 0;
  const deltaPrice = (originalPrice * changeRate) / 100;
  const newPrice = changeType === 'increase' ? originalPrice + deltaPrice : originalPrice - deltaPrice;

  // 100-grid visualization value (0 to 100)
  const gridActiveCount = Math.min(100, Math.max(0, Math.round(
    problemType === 'findRatio'
      ? calculatedPercent
      : problemType === 'findValueOfPercent' || problemType === 'findNumberFromPercent'
      ? rateP
      : changeRate
  )));

  return (
    <div className="space-y-6">
      {/* 1. Tiêu đề & Chọn dạng bài toán phần trăm */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black uppercase tracking-wider">
              Lớp 5 - Tỉ số & Phần trăm
            </span>
            <span className="text-xs text-slate-500 font-medium">Toán chuyển tiếp THCS</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Percent className="w-6 h-6 text-indigo-600" />
            Mô Hình Tỉ Số Phần Trăm Trực Quan
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setProblemType('findRatio')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              problemType === 'findRatio'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Dạng 1: Tìm tỉ số % của 2 số
          </button>
          <button
            onClick={() => setProblemType('findValueOfPercent')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              problemType === 'findValueOfPercent'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Dạng 2: Tìm a% của một số
          </button>
          <button
            onClick={() => setProblemType('findNumberFromPercent')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              problemType === 'findNumberFromPercent'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Dạng 3: Tìm số khi biết a%
          </button>
          <button
            onClick={() => setProblemType('priceChange')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              problemType === 'priceChange'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Dạng 4: Bài toán tăng / giảm %
          </button>
        </div>
      </div>

      {/* 2. KHUNG KIẾN THỨC & CÔNG THỨC CẦN NHỚ */}
      <div className="bg-gradient-to-r from-indigo-50/80 via-white to-blue-50/80 rounded-2xl p-4.5 border-2 border-indigo-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-indigo-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>KIẾN THỨC & CÔNG THỨC CẦN NHỚ (3 DẠNG TOÁN TỈ SỐ PHẦN TRĂM LỚP 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
            <span className="font-bold text-indigo-900 block">① Tìm tỉ số phần trăm của a và b:</span>
            <p className="text-slate-700">Tìm thương của a và b, rồi nhân thương đó với 100 và viết thêm kí hiệu %.</p>
            <p className="font-mono text-indigo-700 bg-indigo-50 p-1 rounded font-bold text-center">
              (a : b) × 100 %
            </p>
          </div>

          <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-1">
            <span className="font-bold text-blue-900 block">② Tìm a% của một số B:</span>
            <p className="text-slate-700">Lấy B chia cho 100 rồi nhân với a (hoặc lấy B nhân với a rồi chia cho 100).</p>
            <p className="font-mono text-blue-700 bg-blue-50 p-1 rounded font-bold text-center">
              (B : 100) × a  hoặc  (B × a) : 100
            </p>
          </div>

          <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-teal-900 block">③ Tìm số khi biết a% của nó là B:</span>
            <p className="text-slate-700">Lấy B chia cho a rồi nhân với 100 (hoặc lấy B nhân với 100 rồi chia cho a).</p>
            <p className="font-mono text-teal-700 bg-teal-50 p-1 rounded font-bold text-center">
              (B : a) × 100  hoặc  (B × 100) : a
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CÁC THÔNG SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Brain className="w-4 h-4 text-indigo-600" /> NHẬP / GÕ TRỰC TIẾP CÁC THÔNG SỐ:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Bạn có thể gõ trực tiếp số bất kỳ hoặc chỉnh thanh trượt
          </span>
        </div>

        {problemType === 'findRatio' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Số thứ nhất (a):</span>
                <span className="font-mono text-indigo-600 font-bold">{numA}</span>
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                value={numA}
                onChange={(e) => setNumA(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="range"
                min="1"
                max="100"
                value={Math.min(100, numA)}
                onChange={(e) => setNumA(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-1">
              <label className="text-xs font-bold text-blue-950 flex justify-between">
                <span>Số thứ hai (Tổng số / Mẫu b):</span>
                <span className="font-mono text-blue-600 font-bold">{numB}</span>
              </label>
              <input
                type="number"
                min="1"
                max="2000"
                value={numB}
                onChange={(e) => setNumB(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-blue-900 bg-blue-50/50 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="range"
                min="1"
                max="200"
                value={Math.min(200, numB)}
                onChange={(e) => setNumB(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        {problemType === 'findValueOfPercent' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Số gốc ban đầu (B):</span>
                <span className="font-mono text-indigo-600 font-bold">{baseVal}</span>
              </label>
              <input
                type="number"
                min="1"
                max="100000"
                value={baseVal}
                onChange={(e) => setBaseVal(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-950 flex justify-between">
                <span>Tỉ lệ phần trăm cần tìm (a%):</span>
                <span className="font-mono text-teal-600 font-bold">{rateP}%</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={rateP}
                onChange={(e) => setRateP(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-teal-900 bg-teal-50/50 border border-teal-300 rounded-lg"
              />
              <input
                type="range"
                min="1"
                max="100"
                value={rateP}
                onChange={(e) => setRateP(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        {problemType === 'findNumberFromPercent' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-xl border border-teal-200 space-y-1">
              <label className="text-xs font-bold text-teal-950 flex justify-between">
                <span>Tỉ lệ phần trăm đã biết (a%):</span>
                <span className="font-mono text-teal-600 font-bold">{rateP}%</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={rateP}
                onChange={(e) => setRateP(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-teal-900 bg-teal-50/50 border border-teal-300 rounded-lg"
              />
              <input
                type="range"
                min="1"
                max="100"
                value={rateP}
                onChange={(e) => setRateP(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-950 flex justify-between">
                <span>Giá trị tương ứng với {rateP}% (B):</span>
                <span className="font-mono text-indigo-600 font-bold">{baseVal}</span>
              </label>
              <input
                type="number"
                min="1"
                max="50000"
                value={baseVal}
                onChange={(e) => setBaseVal(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-indigo-900 bg-indigo-50/50 border border-indigo-300 rounded-lg"
              />
            </div>
          </div>
        )}

        {problemType === 'priceChange' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <label className="text-xs font-bold text-slate-800">Giá gốc ban đầu (đồng):</label>
              <input
                type="number"
                min="1000"
                step="1000"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(Math.max(1000, Number(e.target.value) || 1000))}
                className="w-full px-2.5 py-1.5 text-center font-mono font-black text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <label className="text-xs font-bold text-slate-800">Loại biến động:</label>
              <div className="flex gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setChangeType('increase')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                    changeType === 'increase'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" /> Tăng giá
                </button>
                <button
                  type="button"
                  onClick={() => setChangeType('decrease')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                    changeType === 'decrease'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" /> Giảm giá
                </button>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
              <label className="text-xs font-bold text-indigo-900 flex justify-between">
                <span>Tỉ lệ phần trăm ({changeType === 'increase' ? 'tăng' : 'giảm'}):</span>
                <span className="font-mono font-bold text-indigo-600">{changeRate}%</span>
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={changeRate}
                onChange={(e) => setChangeRate(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                className="w-full px-2 py-1 text-center font-mono font-black text-sm text-indigo-800 bg-indigo-50 border border-indigo-300 rounded-lg"
              />
              <input
                type="range"
                min="1"
                max="100"
                value={changeRate}
                onChange={(e) => setChangeRate(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. MÔ PHỎNG TRỰC QUAN: THANH TỈ LỆ & LƯỚI 100 Ô VUÔNG */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 rounded-3xl text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-black uppercase tracking-wider text-indigo-200">
              TRỰC QUAN HÓA BẰNG LƯỚI 100 Ô VUÔNG (BẢN CHẤT % = PHẦN TRĂM)
            </span>
          </div>
          <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
            {gridActiveCount} ô / 100 ô = {gridActiveCount}%
          </div>
        </div>

        {/* 100 Grid visualizer */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 py-2">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
            <div className="grid grid-cols-10 gap-1 w-52 h-52 sm:w-60 sm:h-60">
              {Array.from({ length: 100 }).map((_, idx) => {
                const isActive = idx < gridActiveCount;
                return (
                  <div
                    key={idx}
                    className={`rounded-xs transition-colors duration-200 ${
                      isActive
                        ? 'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-xs'
                        : 'bg-white/10 border border-white/5'
                    }`}
                    title={`Ô thứ ${idx + 1}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Interactive Progress Bar & Summary Stats */}
          <div className="w-full md:w-80 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-300">
                <span>Mức độ tỉ số phần trăm:</span>
                <span className="font-mono text-amber-300 font-black text-sm">{gridActiveCount}%</span>
              </div>
              <div className="h-5 w-full bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/20">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, gridActiveCount))}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Live calculated card */}
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2">
              <span className="text-xs font-black uppercase text-indigo-300 tracking-wider block">
                KẾT QUẢ TÍNH NHANH THỜI GIAN THỰC:
              </span>
              {problemType === 'findRatio' && (
                <div className="text-sm">
                  Tỉ số % của {numA} và {numB} là:{' '}
                  <strong className="text-amber-300 font-mono text-lg">
                    {calculatedPercent.toFixed(2).replace(/\.00$/, '')}%
                  </strong>
                </div>
              )}
              {problemType === 'findValueOfPercent' && (
                <div className="text-sm">
                  {rateP}% của {baseVal} là:{' '}
                  <strong className="text-amber-300 font-mono text-lg">
                    {valueOfPercent.toFixed(2).replace(/\.00$/, '')}
                  </strong>
                </div>
              )}
              {problemType === 'findNumberFromPercent' && (
                <div className="text-sm">
                  Số có {rateP}% bằng {baseVal} là:{' '}
                  <strong className="text-amber-300 font-mono text-lg">
                    {numberFromPercent.toFixed(2).replace(/\.00$/, '')}
                  </strong>
                </div>
              )}
              {problemType === 'priceChange' && (
                <div className="text-sm space-y-1">
                  <div>
                    Số tiền {changeType === 'increase' ? 'tăng thêm' : 'được giảm'}:{' '}
                    <strong className="text-amber-300 font-mono">
                      {deltaPrice.toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                  <div>
                    Giá mới sau khi {changeType === 'increase' ? 'tăng' : 'giảm'}:{' '}
                    <strong className="text-emerald-300 font-mono text-base">
                      {newPrice.toLocaleString('vi-VN')} đ
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/70 rounded-2xl p-5 border-2 border-indigo-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
            Dạng chuẩn SGK Lớp 5
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-indigo-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-indigo-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          {problemType === 'findRatio' && (
            <p>
              "Một lớp học có <strong>{numB}</strong> học sinh, trong đó có <strong>{numA}</strong> học sinh thích môn Toán.
              Hỏi số học sinh thích môn Toán chiếm bao nhiêu phần trăm tổng số học sinh của cả lớp?"
            </p>
          )}
          {problemType === 'findValueOfPercent' && (
            <p>
              "Một trường tiểu học có <strong>{baseVal}</strong> học sinh. Số học sinh đạt danh hiệu xuất sắc chiếm <strong>{rateP}%</strong> tổng số học sinh toàn trường. Hỏi trường đó có bao nhiêu học sinh xuất sắc?"
            </p>
          )}
          {problemType === 'findNumberFromPercent' && (
            <p>
              "Một cửa hàng đã bán được <strong>{baseVal} kg</strong> gạo, số gạo này bằng đúng <strong>{rateP}%</strong> tổng số gạo cửa hàng có trước khi bán. Hỏi lúc đầu cửa hàng có tất cả bao nhiêu ki-lô-gam gạo?"
            </p>
          )}
          {problemType === 'priceChange' && (
            <p>
              "Một chiếc cặp sách có giá niêm yết ban đầu là <strong>{originalPrice.toLocaleString('vi-VN')} đồng</strong>.
              Nhân dịp khai giảng, cửa hàng {changeType === 'increase' ? 'tăng giá' : 'giảm giá'} <strong>{changeRate}%</strong>.
              Hỏi sau khi {changeType === 'increase' ? 'tăng' : 'giảm'}, giá tiền của chiếc cặp sách đó là bao nhiêu đồng?"
            </p>
          )}
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-indigo-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {problemType === 'findRatio' && (
            <div className="space-y-3">
              <p className="font-bold text-slate-900">• Tỉ số phần trăm của số học sinh thích môn Toán so với cả lớp là:</p>
              <div className="ml-4 space-y-1">
                <p className="text-slate-700">
                  - Bước 1: Tìm thương của {numA} và {numB}: {numA} : {numB} = {(numA / numB).toFixed(4)}
                </p>
                <p className="text-slate-700">
                  - Bước 2: Nhân thương với 100 và viết thêm kí hiệu % vào bên phải:
                </p>
                <p className="font-mono font-bold text-indigo-800 text-sm">
                  {numA} : {numB} = {calculatedPercent.toFixed(2).replace(/\.00$/, '')}%
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{calculatedPercent.toFixed(2).replace(/\.00$/, '')}%</strong>
                </span>
              </div>
            </div>
          )}

          {problemType === 'findValueOfPercent' && (
            <div className="space-y-3">
              <p className="font-bold text-slate-900">• Số học sinh đạt danh hiệu xuất sắc của trường là:</p>
              <div className="ml-4 space-y-1">
                <p className="text-slate-700">
                  Ta lấy tổng số học sinh chia cho 100 rồi nhân với {rateP} (hoặc nhân với {rateP} rồi chia cho 100):
                </p>
                <p className="font-mono font-bold text-indigo-800 text-sm">
                  {baseVal} × {rateP} : 100 = <strong>{valueOfPercent.toFixed(2).replace(/\.00$/, '')}</strong> (học sinh)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{valueOfPercent.toFixed(2).replace(/\.00$/, '')} học sinh</strong>
                </span>
              </div>
            </div>
          )}

          {problemType === 'findNumberFromPercent' && (
            <div className="space-y-3">
              <p className="font-bold text-slate-900">• Lúc đầu cửa hàng có tất cả số ki-lô-gam gạo là:</p>
              <div className="ml-4 space-y-1">
                <p className="text-slate-700">
                  Vì {rateP}% tương ứng với {baseVal} kg gạo, nên tổng số gạo ban đầu (100%) là:
                </p>
                <p className="font-mono font-bold text-indigo-800 text-sm">
                  {baseVal} : {rateP} × 100 = <strong>{numberFromPercent.toFixed(2).replace(/\.00$/, '')}</strong> (kg)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{numberFromPercent.toFixed(2).replace(/\.00$/, '')} kg gạo</strong>
                </span>
              </div>
            </div>
          )}

          {problemType === 'priceChange' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">
                  • Số tiền {changeType === 'increase' ? 'tăng thêm' : 'được giảm'} của chiếc cặp là:
                </p>
                <p className="ml-4 font-mono font-bold text-indigo-800 text-sm">
                  {originalPrice.toLocaleString('vi-VN')} × {changeRate} : 100 = <strong>{deltaPrice.toLocaleString('vi-VN')}</strong> (đồng)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">
                  • Giá bán của chiếc cặp sau khi {changeType === 'increase' ? 'tăng' : 'giảm'} giá là:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                  {originalPrice.toLocaleString('vi-VN')} {changeType === 'increase' ? '+' : '-'} {deltaPrice.toLocaleString('vi-VN')} = <strong>{newPrice.toLocaleString('vi-VN')}</strong> (đồng)
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>{newPrice.toLocaleString('vi-VN')} đồng</strong>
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
                problemType === 'findRatio'
                  ? `Một lớp học có ${numB} học sinh, có ${numA} bạn thích môn Toán. Tính tỉ số phần trăm học sinh thích môn Toán của lớp.`
                  : problemType === 'findValueOfPercent'
                  ? `Tìm ${rateP}% của ${baseVal}.`
                  : problemType === 'findNumberFromPercent'
                  ? `Tìm một số biết rằng ${rateP}% của số đó bằng ${baseVal}.`
                  : `Một chiếc cặp giá ${originalPrice} đồng, sau khi ${changeType === 'increase' ? 'tăng' : 'giảm'} giá ${changeRate}%, hỏi giá mới là bao nhiêu?`,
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
