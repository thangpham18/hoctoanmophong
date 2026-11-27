import React, { useState } from 'react';
import { Brain, BookOpen, CheckCircle2, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';

interface DecimalPlaceVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export const DecimalPlaceVisualizer: React.FC<DecimalPlaceVisualizerProps> = ({ onSelectProblemToSolve }) => {
  // Individual digits
  const [hundreds, setHundreds] = useState<number>(3);
  const [tens, setTens] = useState<number>(7);
  const [ones, setOnes] = useState<number>(5);
  const [tenths, setTenths] = useState<number>(4);
  const [hundredths, setHundredths] = useState<number>(2);
  const [thousandths, setThousandths] = useState<number>(8);

  // Full string value
  const fullDecimalStr = `${hundreds}${tens}${ones}.${tenths}${hundredths}${thousandths}`;
  const fullDecimalNumber = Number(fullDecimalStr);

  const handleTypeFullNumber = (valStr: string) => {
    const val = Number(valStr);
    if (isNaN(val)) return;
    const parts = valStr.split('.');
    const intPart = parts[0] || '0';
    const decPart = (parts[1] || '').padEnd(3, '0');

    const intNum = parseInt(intPart, 10);
    setHundreds(Math.floor((intNum % 1000) / 100));
    setTens(Math.floor((intNum % 100) / 10));
    setOnes(intNum % 10);

    setTenths(Number(decPart[0]) || 0);
    setHundredths(Number(decPart[1]) || 0);
    setThousandths(Number(decPart[2]) || 0);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            🧮
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>SỐ THẬP PHÂN & BẢNG HÀNG GIÁ TRỊ (TOÁN LỚP 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                Phần nguyên & Phần thập phân
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Phân tích cấu tạo số thập phân, phân biệt rõ rệt hàng trăm, chục, đơn vị và phần mười, phần trăm, phần nghìn.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
        <div className="flex items-center gap-2 text-indigo-950 font-extrabold text-sm uppercase tracking-wide">
          <BookOpen className="w-4 h-4 text-indigo-700" />
          <span>KIẾN THỨC CẦN NHỚ VỀ CẤU TẠO SỐ THẬP PHÂN (TOÁN 5)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-indigo-200 space-y-1">
            <span className="font-bold text-indigo-900 block">① Hai phần của số thập phân:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              - Bên trái dấu phẩy là <strong>Phần nguyên</strong> (Hàng trăm, chục, đơn vị...).<br />
              - Bên phải dấu phẩy là <strong>Phần thập phân</strong> (Hàng phần mười, phần trăm, phần nghìn...).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-indigo-200 space-y-1">
            <span className="font-bold text-purple-900 block">② Mối quan hệ giữa các hàng:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Mỗi đơn vị của một hàng gấp <strong>10 lần</strong> đơn vị của hàng liền sau nó, hoặc bằng <strong>1/10 (0,1)</strong> đơn vị của hàng liền trước nó.
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-indigo-200 space-y-1">
            <span className="font-bold text-emerald-900 block">③ Viết thành tổng các hàng:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Giá trị của mỗi chữ số bằng chính chữ số đó nhân với giá trị của hàng nó đang đứng (×100, ×10, ×1, ×0,1, ×0,01, ×0,001).
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP CẢ SỐ HOẶC TỪNG CHỮ SỐ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-indigo-600" /> NHẬP / GÕ TRỰC TIẾP SỐ THẬP PHÂN:
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-900">Gõ nhanh số bất kỳ:</span>
            <input
              type="text"
              defaultValue={fullDecimalStr}
              onBlur={(e) => handleTypeFullNumber(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTypeFullNumber((e.target as HTMLInputElement).value);
              }}
              placeholder="VD: 375.428"
              className="w-28 px-2 py-1 text-center font-mono font-black text-sm text-indigo-700 bg-white border-2 border-indigo-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Individual digit inputs */}
        <div className="grid grid-cols-6 gap-2 sm:gap-3 text-center">
          <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
            <span className="text-xs font-bold text-amber-900 block mb-1">Trăm (×100)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={hundreds}
              onChange={(e) => setHundreds(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-amber-800 bg-white border border-amber-300 rounded-lg"
            />
          </div>

          <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
            <span className="text-xs font-bold text-amber-900 block mb-1">Chục (×10)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={tens}
              onChange={(e) => setTens(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-amber-800 bg-white border border-amber-300 rounded-lg"
            />
          </div>

          <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200">
            <span className="text-xs font-bold text-amber-900 block mb-1">Đơn vị (×1)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={ones}
              onChange={(e) => setOnes(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-amber-800 bg-white border border-amber-300 rounded-lg"
            />
          </div>

          <div className="bg-indigo-50/80 p-2.5 rounded-xl border border-indigo-200">
            <span className="text-xs font-bold text-indigo-900 block mb-1">Phần mười (0.1)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={tenths}
              onChange={(e) => setTenths(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-indigo-800 bg-white border border-indigo-300 rounded-lg"
            />
          </div>

          <div className="bg-indigo-50/80 p-2.5 rounded-xl border border-indigo-200">
            <span className="text-xs font-bold text-indigo-900 block mb-1">Phần trăm (0.01)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={hundredths}
              onChange={(e) => setHundredths(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-indigo-800 bg-white border border-indigo-300 rounded-lg"
            />
          </div>

          <div className="bg-indigo-50/80 p-2.5 rounded-xl border border-indigo-200">
            <span className="text-xs font-bold text-indigo-900 block mb-1">Phần nghìn (0.001)</span>
            <input
              type="number"
              min="0"
              max="9"
              value={thousandths}
              onChange={(e) => setThousandths(Math.min(9, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 h-10 mx-auto text-center font-mono font-black text-lg text-indigo-800 bg-white border border-indigo-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH BẢNG HÀNG TRỰC QUAN */}
      <div className="bg-indigo-950 text-white rounded-2xl p-5 space-y-4 shadow-inner">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <span className="text-xs uppercase font-mono text-indigo-300 block">Số thập phân hoàn chỉnh:</span>
            <span className="text-3xl sm:text-4xl font-black text-yellow-300 font-mono tracking-wider">
              {hundreds > 0 ? hundreds : ''}{tens}{ones},{tenths}{hundredths}{thousandths}
            </span>
          </div>
          <div className="text-xs font-mono text-indigo-200 bg-indigo-900/60 p-3 rounded-xl border border-indigo-500/40">
            Phần nguyên: <strong className="text-amber-300">{hundreds * 100 + tens * 10 + ones}</strong> | Phần thập phân: <strong className="text-cyan-300">0,{tenths}{hundredths}{thousandths}</strong>
          </div>
        </div>

        {/* Visual Place Value Cards */}
        <div className="grid grid-cols-7 gap-2 bg-slate-900/80 p-3 rounded-xl border border-indigo-500/30 text-center font-mono">
          <div className="p-2 rounded-lg bg-amber-900/40 border border-amber-500/40">
            <span className="text-xs text-amber-300 block">HÀNG TRĂM</span>
            <span className="text-2xl font-black text-white">{hundreds}</span>
            <span className="text-xs text-slate-400 block">{hundreds * 100}</span>
          </div>

          <div className="p-2 rounded-lg bg-amber-900/40 border border-amber-500/40">
            <span className="text-xs text-amber-300 block">HÀNG CHỤC</span>
            <span className="text-2xl font-black text-white">{tens}</span>
            <span className="text-xs text-slate-400 block">{tens * 10}</span>
          </div>

          <div className="p-2 rounded-lg bg-amber-900/40 border border-amber-500/40">
            <span className="text-xs text-amber-300 block">ĐƠN VỊ</span>
            <span className="text-2xl font-black text-white">{ones}</span>
            <span className="text-xs text-slate-400 block">{ones}</span>
          </div>

          {/* Comma divider */}
          <div className="flex flex-col items-center justify-center">
            <span className="text-xs text-yellow-400 font-bold block">PHẨY</span>
            <span className="text-3xl font-black text-yellow-400">,</span>
          </div>

          <div className="p-2 rounded-lg bg-indigo-900/40 border border-indigo-500/40">
            <span className="text-xs text-indigo-300 block">PHẦN MƯỜI</span>
            <span className="text-2xl font-black text-white">{tenths}</span>
            <span className="text-xs text-slate-400 block">{tenths / 10}</span>
          </div>

          <div className="p-2 rounded-lg bg-indigo-900/40 border border-indigo-500/40">
            <span className="text-xs text-indigo-300 block">PHẦN TRĂM</span>
            <span className="text-2xl font-black text-white">{hundredths}</span>
            <span className="text-xs text-slate-400 block">{hundredths / 100}</span>
          </div>

          <div className="p-2 rounded-lg bg-indigo-900/40 border border-indigo-500/40">
            <span className="text-xs text-indigo-300 block">PHẦN NGHÌN</span>
            <span className="text-2xl font-black text-white">{thousandths}</span>
            <span className="text-xs text-slate-400 block">{thousandths / 1000}</span>
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 rounded-2xl p-5 border-2 border-indigo-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
            Cấu tạo số thập phân
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-indigo-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-indigo-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <p>
            "Cho số thập phân <strong>{hundreds > 0 ? hundreds : ''}{tens}{ones},{tenths}{hundredths}{thousandths}</strong>.<br />
            a) Hãy nêu cách đọc số thập phân trên, chỉ rõ phần nguyên và phần thập phân.<br />
            b) Nêu giá trị của từng chữ số trong số thập phân trên theo vị trí hàng của nó.<br />
            c) Viết số thập phân trên thành tổng giá trị các hàng của nó."
          </p>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-indigo-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          {/* Part A */}
          <div className="space-y-1">
            <p className="font-bold text-slate-900">• Phần a) Cấu tạo và cách đọc:</p>
            <p className="ml-4 text-slate-700">
              - <strong>Phần nguyên</strong> gồm có: {hundreds > 0 ? `${hundreds} trăm, ` : ''}{tens} chục, {ones} đơn vị (bằng {hundreds * 100 + tens * 10 + ones}).
            </p>
            <p className="ml-4 text-slate-700">
              - <strong>Phần thập phân</strong> gồm có: {tenths} phần mười, {hundredths} phần trăm, {thousandths} phần nghìn.
            </p>
          </div>

          {/* Part B */}
          <div className="space-y-1 pt-2 border-t border-slate-200">
            <p className="font-bold text-slate-900">• Phần b) Giá trị của từng chữ số:</p>
            <div className="ml-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700">
              {hundreds > 0 && <p>• Chữ số {hundreds} ở hàng trăm có giá trị là: <strong>{hundreds * 100}</strong></p>}
              <p>• Chữ số {tens} ở hàng chục có giá trị là: <strong>{tens * 10}</strong></p>
              <p>• Chữ số {ones} ở hàng đơn vị có giá trị là: <strong>{ones}</strong></p>
              <p>• Chữ số {tenths} ở hàng phần mười có giá trị là: <strong>{tenths}/10 = {tenths / 10}</strong></p>
              <p>• Chữ số {hundredths} ở hàng phần trăm có giá trị là: <strong>{hundredths}/100 = {hundredths / 100}</strong></p>
              <p>• Chữ số {thousandths} ở hàng phần nghìn có giá trị là: <strong>{thousandths}/1000 = {thousandths / 1000}</strong></p>
            </div>
          </div>

          {/* Part C */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200">
            <p className="font-bold text-slate-900">• Phần c) Viết thành tổng các hàng:</p>
            <p className="ml-4 font-mono font-bold text-indigo-900 text-sm bg-indigo-50 p-2.5 rounded-xl border border-indigo-200">
              {hundreds > 0 ? hundreds : ''}{tens}{ones},{tenths}{hundredths}{thousandths} = {hundreds > 0 ? `${hundreds * 100} + ` : ''}{tens * 10} + {ones} + {tenths / 10} + {hundredths / 100} + {thousandths / 1000}
            </p>
            <p className="ml-4 font-mono text-slate-600 text-xs">
              = {hundreds > 0 ? `(${hundreds} × 100) + ` : ''}({tens} × 10) + ({ones} × 1) + ({tenths} × 0,1) + ({hundredths} × 0,01) + ({thousandths} × 0,001)
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>
              Đáp số: Số thập phân <strong>{hundreds > 0 ? hundreds : ''}{tens}{ones},{tenths}{hundredths}{thousandths}</strong>
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Nêu cấu tạo và viết số thập phân ${hundreds > 0 ? hundreds : ''}${tens}{ones},${tenths}${hundredths}${thousandths} thành tổng các hàng của nó.`,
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
