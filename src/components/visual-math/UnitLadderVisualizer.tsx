import React, { useState } from 'react';
import { ArrowRightLeft, BookOpen, CheckCircle2, Brain, Compass } from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction } from './MathFraction';

interface UnitLadderVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

export type UnitCategory = 'length' | 'weight' | 'area' | 'volume' | 'time';

interface UnitDef {
  name: string;
  stepRatio: number; // 10 for length, 100 for area, 1000 for volume
  stepExplain: string;
  units: string[];
  factors: number[]; // Relative to base unit
}

const UNIT_DATA: Record<UnitCategory, UnitDef> = {
  length: {
    name: 'Độ dài',
    stepRatio: 10,
    stepExplain: 'Mỗi đơn vị đo độ dài liền kề gấp/kém nhau 10 lần (x10 hoặc :10, dịch 1 chữ số thập phân)',
    units: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
    factors: [1000, 100, 10, 1, 0.1, 0.01, 0.001],
  },
  weight: {
    name: 'Khối lượng',
    stepRatio: 10,
    stepExplain: 'Mỗi đơn vị đo khối lượng liền kề gấp/kém nhau 10 lần (1 tấn = 10 tạ = 1.000 kg; 1 tạ = 10 yến; 1 yến = 10 kg; 1 kg = 1.000 g)',
    units: ['tấn', 'tạ', 'yến', 'kg', 'hg', 'dag', 'g'],
    factors: [1000, 100, 10, 1, 0.1, 0.01, 0.001],
  },
  area: {
    name: 'Diện tích',
    stepRatio: 100,
    stepExplain: 'Mỗi đơn vị đo diện tích liền kề gấp/kém nhau 100 lần (x100 hoặc :100, dịch 2 chữ số thập phân). Ví dụ: 1 km² = 1.000.000 m² (10⁶ m²); 1 m² = 1 : 1.000.000 km²',
    units: ['km²', 'ha (hm²)', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'],
    factors: [1000000, 10000, 100, 1, 0.01, 0.0001, 0.000001],
  },
  volume: {
    name: 'Thể tích',
    stepRatio: 1000,
    stepExplain: 'Mỗi đơn vị đo thể tích liền kề gấp/kém nhau 1.000 lần (1 m³ = 1.000 dm³ = 1.000 lít = 1.000.000 cm³ = 10⁶ cm³)',
    units: ['m³', 'dm³ (lít)', 'cm³ (ml)'],
    factors: [1000, 1, 0.001],
  },
  time: {
    name: 'Thời gian',
    stepRatio: 60,
    stepExplain: '1 thế kỷ = 100 năm; 1 năm = 12 tháng; 1 ngày = 24 giờ; 1 giờ = 60 phút; 1 phút = 60 giây',
    units: ['thế kỷ', 'năm', 'ngày', 'giờ', 'phút', 'giây'],
    factors: [100 * 365.25 * 24 * 3600, 365.25 * 24 * 3600, 24 * 3600, 3600, 60, 1],
  },
};

export const UnitLadderVisualizer: React.FC<UnitLadderVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [timeSubMode, setTimeSubMode] = useState<'century' | 'ladder'>('century');
  const [yearVal, setYearVal] = useState<number>(1901);
  const [inputVal, setInputVal] = useState<number>(3.5);
  const [fromIdx, setFromIdx] = useState<number>(0); // e.g. km
  const [toIdx, setToIdx] = useState<number>(3); // e.g. m

  const conf = UNIT_DATA[category];

  // Safeguard index if switching categories with fewer units
  const safeFrom = Math.min(fromIdx, conf.units.length - 1);
  const safeTo = Math.min(toIdx, conf.units.length - 1);

  const factorFrom = conf.factors[safeFrom];
  const factorTo = conf.factors[safeTo];
  const multiplier = factorFrom / factorTo;
  const resultVal = inputVal * multiplier;

  const stepDistance = Math.abs(safeFrom - safeTo);
  const isDownhill = safeFrom < safeTo; // from larger to smaller unit (multiply)
  const stepExponent = stepDistance * (conf.stepRatio === 10 ? 1 : conf.stepRatio === 100 ? 2 : conf.stepRatio === 1000 ? 3 : 0);

  // Helper convert number to Roman numerals
  const toRoman = (num: number): string => {
    if (num <= 0 || num > 3999) return num.toString();
    const lookup: [number, string][] = [
      [1000, 'M'],
      [900, 'CM'],
      [500, 'D'],
      [400, 'CD'],
      [100, 'C'],
      [90, 'XC'],
      [50, 'L'],
      [40, 'XL'],
      [10, 'X'],
      [9, 'IX'],
      [5, 'V'],
      [4, 'IV'],
      [1, 'I'],
    ];
    let roman = '';
    let n = num;
    for (const [val, sym] of lookup) {
      while (n >= val) {
        roman += sym;
        n -= val;
      }
    }
    return roman;
  };

  // Helper Vietnamese century name
  const getCenturyVietnameseName = (c: number): string => {
    const names: Record<number, string> = {
      1: 'thứ nhất',
      2: 'thứ hai',
      3: 'thứ ba',
      4: 'thứ tư',
      5: 'thứ năm',
      6: 'thứ sáu',
      7: 'thứ bảy',
      8: 'thứ tám',
      9: 'thứ chín',
      10: 'thứ mười',
      11: 'mười một',
      12: 'mười hai',
      13: 'mười ba',
      14: 'mười bốn',
      15: 'mười lăm',
      16: 'mười sáu',
      17: 'mười bảy',
      18: 'mười tám',
      19: 'mười chín',
      20: 'hai mươi',
      21: 'hai mươi mốt',
      22: 'hai mươi hai',
    };
    return names[c] ? `Thế kỷ ${names[c]}` : `Thế kỷ thứ ${c}`;
  };

  // Century calculation logic for yearVal
  const safeYear = Math.max(1, Math.floor(yearVal) || 1);
  const centuryNum = Math.ceil(safeYear / 100);
  const centuryRoman = toRoman(centuryNum);
  const centuryStartYear = (centuryNum - 1) * 100 + 1;
  const centuryEndYear = centuryNum * 100;
  const isRoundCentury = safeYear % 100 === 0;
  const yearPrefix = Math.floor(safeYear / 100);
  const lastTwoDigits = safeYear % 100;

  // Helper format number without 'e' notation, using Vietnamese dots for thousands & commas for decimals
  // Không dùng ký hiệu 'e' khoa học mà dùng định dạng chuẩn 1.000.000 hoặc 10⁶ (10 mũ 6 như mét vuông m²)
  const formatNumberVN = (val: number, maxDecimals = 10): string => {
    if (!isFinite(val)) return '0';
    if (val === 0) return '0';

    let str = val.toString();
    if (str.includes('e') || str.includes('E')) {
      const parts = str.toLowerCase().split('e');
      const base = parts[0];
      const exp = parseInt(parts[1], 10);
      if (exp > 0) {
        const [intB, decB = ''] = base.split('.');
        const totalZeros = exp - decB.length;
        if (totalZeros >= 0) {
          str = intB + decB + '0'.repeat(totalZeros);
        } else {
          str = intB + decB.slice(0, exp) + '.' + decB.slice(exp);
        }
      } else {
        const [intB, decB = ''] = base.split('.');
        const totalZeros = Math.abs(exp) - 1;
        str = '0.' + '0'.repeat(totalZeros) + intB.replace('-', '') + decB;
        if (val < 0) str = '-' + str;
      }
    }

    const [intPart, decPart] = str.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (!decPart) return formattedInt;
    const trimmedDec = decPart.slice(0, maxDecimals).replace(/0+$/, '');
    return trimmedDec ? `${formattedInt},${trimmedDec}` : formattedInt;
  };

  // Helper for power of 10 with superscript characters (e.g. 10⁶ or 10⁻⁶)
  const getPowerOf10Superscript = (power: number): string => {
    const superDigits: Record<string, string> = {
      '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
      '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
      '-': '⁻',
    };
    const str = power.toString();
    return '10' + str.split('').map((ch) => superDigits[ch] || ch).join('');
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-2xl shadow-xs">
            📏
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>BẢNG BẬC THANG ĐỔI ĐƠN VỊ ĐO (TOÁN LỚP 3, 4, 5)</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
                Độ dài, Khối lượng, Diện tích, Thể tích
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hóa quy tắc bậc thang nhân chia 10, 100, 1000, dịch chuyển dấu phẩy và trình bày bài giải mẫu.
            </p>
          </div>
        </div>

        {/* Categories selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['length', 'weight', 'area', 'volume', 'time'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                if (cat === 'time') {
                  setTimeSubMode('century');
                }
                setFromIdx(0);
                setToIdx(Math.min(3, UNIT_DATA[cat].units.length - 1));
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                category === cat
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {UNIT_DATA[cat].name}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-mode selector when Category is Time */}
      {category === 'time' && (
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-teal-950/10 rounded-2xl border border-teal-200">
          <button
            onClick={() => setTimeSubMode('century')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              timeSubMode === 'century'
                ? 'bg-teal-700 text-white shadow-sm ring-2 ring-teal-500'
                : 'bg-white text-slate-700 hover:bg-teal-50 border border-slate-200'
            }`}
          >
            <span>🏛️ Đổi Năm Ra Thế Kỷ (SGK Toán Lớp 4, 5)</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black">
              Ví dụ: Năm 1901 là Thế kỷ XX
            </span>
          </button>
          <button
            onClick={() => setTimeSubMode('ladder')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              timeSubMode === 'ladder'
                ? 'bg-teal-700 text-white shadow-sm ring-2 ring-teal-500'
                : 'bg-white text-slate-700 hover:bg-teal-50 border border-slate-200'
            }`}
          >
            <span>🪜 Bậc Thang Độ Dài Thời Gian (Thế kỷ - Năm - Ngày - Giờ - Phút - Giây)</span>
          </button>
        </div>
      )}

      {category === 'time' && timeSubMode === 'century' ? (
        /* ==================== CHUYÊN MỤC: ĐỔI NĂM RA THẾ KỶ ==================== */
        <div className="space-y-6">
          {/* 1. KIẾN THỨC CẦN NHỚ VỀ THẾ KỶ THEO SGK TOÁN LỚP 4 */}
          <div className="bg-gradient-to-r from-amber-50 via-teal-50 to-emerald-50 border-2 border-teal-300 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
            <div className="flex items-center gap-2 text-teal-950 font-extrabold text-sm uppercase tracking-wide">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>QUY TẮC XÁC ĐỊNH MỘT NĂM THUỘC THẾ KỶ NÀO (SGK TOÁN LỚP 4)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white/95 p-3.5 rounded-xl border border-teal-200 space-y-1.5 shadow-2xs">
                <span className="font-bold text-teal-900 block text-xs">① Khái niệm Thế kỷ:</span>
                <p className="text-slate-700 leading-relaxed text-xs">
                  • <strong>1 thế kỷ = 100 năm</strong>.<br />
                  • <strong>Thế kỷ I:</strong> Từ năm 1 đến hết năm 100.<br />
                  • <strong>Thế kỷ II:</strong> Từ năm 101 đến hết năm 200.<br />
                  • <strong>Thế kỷ XX:</strong> Từ năm 1901 đến hết năm 2000.<br />
                  • <strong>Thế kỷ XXI:</strong> Từ năm 2001 đến hết năm 2100.
                </p>
              </div>

              <div className="bg-white/95 p-3.5 rounded-xl border border-amber-300 space-y-1.5 shadow-2xs">
                <span className="font-bold text-amber-900 block text-xs">② Mẹo tính nhanh cực dễ nhớ:</span>
                <p className="text-slate-700 leading-relaxed text-xs">
                  • <strong>Nếu năm tận cùng là 00:</strong> Bỏ 2 chữ số 00 ở tận cùng, số còn lại chính là số thế kỷ. (Ví dụ: Năm 2000 → Thế kỷ XX; Năm 1900 → Thế kỷ XIX).<br />
                  • <strong>Nếu năm KHÔNG tận cùng là 00:</strong> Bỏ 2 chữ số tận cùng, lấy phần đứng trước cộng thêm 1. (Ví dụ: Năm 1901 → 19 + 1 = 20 → Thế kỷ XX; Năm 2021 → 20 + 1 = 21 → Thế kỷ XXI).
                </p>
              </div>

              <div className="bg-white/95 p-3.5 rounded-xl border border-emerald-200 space-y-1.5 shadow-2xs">
                <span className="font-bold text-emerald-900 block text-xs">③ Bảng chữ số La Mã:</span>
                <div className="grid grid-cols-2 gap-1 text-xs font-mono text-slate-800">
                  <span>I = 1 | II = 2</span>
                  <span>III = 3 | IV = 4</span>
                  <span>V = 5 | VI = 6</span>
                  <span>VII = 7 | VIII = 8</span>
                  <span>IX = 9 | X = 10</span>
                  <span>XV = 15 | XIX = 19</span>
                  <span className="font-bold text-teal-800 col-span-2">XX = 20 | XXI = 21 | XXII = 22</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP NĂM VÀ CHỌN CÁC MỐC LỊCH SỬ */}
          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-teal-600" /> NHẬP NĂM BẤT KỲ CẦN XÁC ĐỊNH THẾ KỶ:
              </span>
              <span className="text-xs text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200">
                Gõ số năm dương lịch (VD: 1901, 2021, 2000, 938...)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div className="sm:col-span-1 bg-white p-3.5 rounded-xl border-2 border-teal-300 space-y-1.5 shadow-2xs">
                <label className="text-xs font-bold text-teal-900 block">Số năm cần tra:</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-500">Năm:</span>
                  <input
                    type="number"
                    min="1"
                    max="3000"
                    value={yearVal}
                    onChange={(e) => setYearVal(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-center font-mono font-black text-2xl text-teal-800 bg-teal-50/70 border-2 border-teal-400 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 shadow-2xs">
                <span className="text-xs font-bold text-slate-700 block">Chọn nhanh các mốc năm lịch sử thường gặp trong SGK:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { y: 40, label: 'Năm 40', desc: 'Hai Bà Trưng (TK I)' },
                    { y: 938, label: 'Năm 938', desc: 'Ngô Quyền (TK X)' },
                    { y: 1010, label: 'Năm 1010', desc: 'Dời đô Thăng Long (TK XI)' },
                    { y: 1288, label: 'Năm 1288', desc: 'Bạch Đằng (TK XIII)' },
                    { y: 1428, label: 'Năm 1428', desc: 'Lam Sơn (TK XV)' },
                    { y: 1789, label: 'Năm 1789', desc: 'Quang Trung (TK XVIII)' },
                    { y: 1901, label: 'Năm 1901', desc: 'Đầu TK 20 (TK XX)' },
                    { y: 1945, label: 'Năm 1945', desc: 'Cách mạng T8 (TK XX)' },
                    { y: 1975, label: 'Năm 1975', desc: 'Thống nhất (TK XX)' },
                    { y: 2000, label: 'Năm 2000', desc: 'Cuối TK 20 (TK XX)' },
                    { y: 2021, label: 'Năm 2021', desc: 'TK 21 (TK XXI)' },
                    { y: 2026, label: 'Năm 2026', desc: 'Năm nay (TK XXI)' },
                  ].map((item) => (
                    <button
                      key={item.y}
                      onClick={() => setYearVal(item.y)}
                      className={`px-2.5 py-1 text-xs rounded-lg font-bold border transition cursor-pointer ${
                        yearVal === item.y
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50 hover:text-teal-900'
                      }`}
                      title={item.desc}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. MÔ PHỎNG TRỰC QUAN TRỤC NIÊN ĐẠI & THẾ KỶ */}
          <div className="bg-teal-950 text-white rounded-2xl p-5 space-y-5 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-800 pb-3">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-teal-300 block">KẾT QUẢ XÁC ĐỊNH:</span>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <span className="text-base text-slate-200">Năm <strong>{safeYear}</strong> thuộc</span>
                  <span className="text-2xl sm:text-3xl font-black text-amber-300 tracking-wide">
                    THẾ KỶ {centuryRoman}
                  </span>
                  <span className="text-xs font-bold text-teal-200 bg-teal-800/90 px-3 py-1 rounded-full border border-teal-400/40">
                    ({getCenturyVietnameseName(centuryNum)})
                  </span>
                </div>
              </div>

              <div className="text-right text-xs text-teal-200 bg-teal-900/60 p-2.5 rounded-xl border border-teal-700/60">
                <span className="block text-slate-300">Khoảng thời gian thế kỷ {centuryRoman}:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  Từ năm {centuryStartYear} đến năm {centuryEndYear}
                </span>
              </div>
            </div>

            {/* Visual Timeline of 5 Centuries */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-teal-300 font-bold">
                <span>📍 Trục Niên Đại Thế Kỷ (Timeline):</span>
                <span className="text-xs text-teal-400 font-normal">
                  * Khối màu vàng hổ phách là thế kỷ chứa năm {safeYear}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                {[centuryNum - 2, centuryNum - 1, centuryNum, centuryNum + 1, centuryNum + 2]
                  .filter((c) => c >= 1)
                  .map((c) => {
                    const cRoman = toRoman(c);
                    const cStart = (c - 1) * 100 + 1;
                    const cEnd = c * 100;
                    const isCurrent = c === centuryNum;
                    const pct = Math.max(0, Math.min(100, Math.round(((safeYear - cStart) / 99) * 100)));

                    return (
                      <div
                        key={c}
                        onClick={() => setYearVal(cStart)}
                        className={`p-3 rounded-xl border transition cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                          isCurrent
                            ? 'bg-teal-900 border-amber-400 ring-2 ring-amber-400/80 shadow-lg text-white'
                            : 'bg-teal-950/60 border-teal-800 text-teal-200 hover:bg-teal-900/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-mono font-bold text-sm ${isCurrent ? 'text-amber-300' : 'text-teal-300'}`}>
                            TK {cRoman}
                          </span>
                          {isCurrent && (
                            <span className="text-xs font-black bg-amber-400 text-teal-950 px-1.5 py-0.2 rounded-md">
                              Đang chọn
                            </span>
                          )}
                        </div>

                        <div className="text-xs font-mono text-slate-300 mt-2">
                          {cStart} – {cEnd}
                        </div>

                        {/* If current century, display marker pin */}
                        {isCurrent && (
                          <div className="mt-3 pt-2 border-t border-teal-700/80 space-y-1">
                            <div className="w-full bg-teal-950 rounded-full h-2 relative overflow-hidden border border-teal-700">
                              <div
                                className="bg-amber-400 h-full rounded-full transition-all duration-300"
                                style={{ width: `${Math.max(6, pct)}%` }}
                              />
                            </div>
                            <div className="flex justify-between items-center text-xs font-bold text-amber-300">
                              <span>📍 Năm {safeYear}</span>
                              <span>{pct}% của thế kỷ</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Pedagogical insight */}
            <div className="p-3 bg-teal-900/60 rounded-xl border border-teal-700/60 text-xs text-teal-100 flex items-center justify-between flex-wrap gap-2">
              <span>
                💡 <strong>Ghi nhớ chuẩn SGK:</strong>{' '}
                {isRoundCentury
                  ? `Năm ${safeYear} là năm tròn thế kỷ, chính là năm kết thúc của thế kỷ ${centuryRoman}!`
                  : safeYear === centuryStartYear
                  ? `Năm ${safeYear} là năm đầu tiên mở đầu cho thế kỷ ${centuryRoman}!`
                  : `Năm ${safeYear} là năm thứ ${safeYear - centuryStartYear + 1} của thế kỷ ${centuryRoman}.`}
              </span>
              <span className="font-mono text-amber-300 font-bold">
                100 năm = 1 thế kỷ
              </span>
            </div>
          </div>

          {/* 4. BÀI GIẢI CHI TIẾT TỪNG BƯỚC */}
          <div className="bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/70 rounded-2xl p-5 border-2 border-teal-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-teal-100">
              <div className="flex items-center gap-2 text-teal-950 font-black text-sm uppercase tracking-wide">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>CÁCH GIẢI CHI TIẾT THEO QUY TẮC TOÁN LỚP 4</span>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800">
                Phương pháp sư phạm chuẩn SGK
              </span>
            </div>

            {/* Problem statement */}
            <div className="bg-white p-4 rounded-xl border border-teal-100 text-base text-slate-800 leading-relaxed shadow-2xs">
              <strong className="text-teal-900 font-bold block mb-1">📝 Đề bài toán:</strong>
              <p>
                "Năm <strong>{safeYear}</strong> thuộc thế kỷ nào? Nêu rõ quy tắc xác định theo chương trình Toán Lớp 4 và viết kết quả bằng chữ số La Mã."
              </p>
            </div>

            {/* Step-by-step solution */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
              <div className="font-bold uppercase tracking-wider text-xs text-teal-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                📖 BÀI GIẢI TỪNG BƯỚC:
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-900">• Bước 1: Xét hai chữ số tận cùng của năm:</p>
                <p className="ml-4 text-slate-700">
                  Năm <strong>{safeYear}</strong> có hai chữ số tận cùng là <strong>{lastTwoDigits.toString().padStart(2, '0')}</strong>{' '}
                  {isRoundCentury ? '(đúng bằng 00, đây là năm tròn thế kỷ kết thúc).' : '(khác 00).'}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• Bước 2: Áp dụng quy tắc tính thế kỷ chuẩn SGK Toán Lớp 4:</p>
                {isRoundCentury ? (
                  <div className="ml-4 space-y-1 text-slate-700">
                    <p>
                      Vì năm <strong>{safeYear}</strong> tận cùng là hai chữ số <strong>00</strong>, nên ta bỏ hai chữ số 00 ở tận cùng. Phần chữ số đứng trước là <strong>{yearPrefix}</strong> chính là số thứ tự của thế kỷ:
                    </p>
                    <p className="font-mono font-bold text-teal-800 text-sm">
                      {safeYear} → Bỏ 00 còn {yearPrefix} → Thuộc thế kỷ thứ {yearPrefix}
                    </p>
                    <p className="text-xs text-slate-600">
                      (Giải thích theo định nghĩa SGK: Thế kỷ {centuryRoman} bắt đầu từ năm {centuryStartYear} và kết thúc đúng vào năm {centuryEndYear}).
                    </p>
                  </div>
                ) : (
                  <div className="ml-4 space-y-1 text-slate-700">
                    <p>
                      Vì năm <strong>{safeYear}</strong> không tận cùng là 00, nên ta bỏ hai chữ số tận cùng (<strong>{lastTwoDigits.toString().padStart(2, '0')}</strong>), phần chữ số đứng trước là <strong>{yearPrefix}</strong>. Ta lấy số đó cộng thêm <strong>1</strong>:
                    </p>
                    <p className="font-mono font-bold text-teal-800 text-sm">
                      {yearPrefix} + 1 = {centuryNum} → Thuộc thế kỷ thứ {centuryNum}
                    </p>
                    <p className="text-xs text-slate-600">
                      (Giải thích theo định nghĩa SGK: Thế kỷ {centuryRoman} bắt đầu từ năm {centuryStartYear} đến hết năm {centuryEndYear}. Vì năm {safeYear} nằm trong khoảng từ năm {centuryStartYear} đến năm {centuryEndYear} nên năm {safeYear} thuộc thế kỷ {centuryRoman}).
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200">
                <p className="font-bold text-slate-900">• Bước 3: Viết thế kỷ bằng chữ số La Mã:</p>
                <p className="ml-4 text-slate-700">
                  Số <strong>{centuryNum}</strong> trong hệ chữ số La Mã được viết là <strong className="text-teal-900 text-base">{centuryRoman}</strong>.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
                <span>
                  Đáp số: <strong>Năm {safeYear} thuộc thế kỷ {centuryRoman} ({getCenturyVietnameseName(centuryNum)})</strong>
                </span>
              </div>
            </div>

            {/* Action button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() =>
                  onSelectProblemToSolve(
                    `Năm ${safeYear} thuộc thế kỷ nào? Nêu quy tắc xác định theo chương trình Toán Lớp 4 và viết kết quả bằng chữ số La Mã.`,
                    'Lớp 4'
                  )
                }
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== MÔ HÌNH BẬC THANG QUY ĐỔI ĐƠN VỊ ==================== */
        <div className="space-y-6">
          {category === 'time' && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 flex items-center justify-between gap-3">
              <span>
                💡 <strong>Bạn đang tìm năm cụ thể thuộc thế kỷ nào</strong> (ví dụ: năm 1901 là thế kỷ XX, năm 2021 là thế kỷ XXI)?
              </span>
              <button
                onClick={() => setTimeSubMode('century')}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg transition cursor-pointer shrink-0"
              >
                Chuyển sang "Đổi Năm Ra Thế Kỷ"
              </button>
            </div>
          )}

          {/* 2. KIẾN THỨC CẦN NHỚ & CÔNG THỨC */}
          <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-teal-200/80 rounded-2xl p-4.5 space-y-3 text-slate-800 shadow-xs">
            <div className="flex items-center gap-2 text-teal-950 font-extrabold text-sm uppercase tracking-wide">
              <BookOpen className="w-4 h-4 text-teal-700" />
              <span>QUY TẮC CẦN NHỚ VỀ ĐỔI ĐƠN VỊ ĐO ({conf.name.toUpperCase()})</span>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/90 p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-teal-900 block">① Từ LỚN sang BÉ (Xuống dốc):</span>
            <p className="font-mono text-teal-900 bg-teal-50/70 p-1.5 rounded font-bold text-center">
              Làm phép NHÂN (hoặc dịch dấu phẩy sang PHẢI)
            </p>
            <p className="text-slate-600 text-xs">
              Mỗi bậc bước xuống nhân với hệ số bậc ({conf.stepRatio}).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-emerald-900 block">② Từ BÉ sang LỚN (Lên dốc):</span>
            <p className="font-mono text-emerald-900 bg-emerald-50/70 p-1.5 rounded font-bold text-center">
              Làm phép CHIA (hoặc dịch dấu phẩy sang TRÁI)
            </p>
            <p className="text-slate-600 text-xs">
              Mỗi bậc bước lên chia cho hệ số bậc ({conf.stepRatio}).
            </p>
          </div>

          <div className="bg-white/90 p-3 rounded-xl border border-teal-200 space-y-1">
            <span className="font-bold text-indigo-900 block">③ Đặc thù {conf.name}:</span>
            <p className="text-slate-700 leading-relaxed text-xs">
              {conf.stepExplain}
            </p>
          </div>
        </div>
      </div>

      {/* 3. BỘ ĐIỀU KHIỂN: GÕ TRỰC TIẾP GIÁ TRỊ VÀ CHỌN ĐƠN VỊ */}
      <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-teal-600" /> NHẬP / GÕ TRỰC TIẾP GIÁ TRỊ CẦN ĐỔI:
          </span>
          <span className="text-xs text-slate-500 font-medium italic">
            * Có thể gõ số thập phân hoặc số tự nhiên
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Input number value */}
          <div className="bg-white p-3.5 rounded-xl border border-teal-200 space-y-2">
            <label className="text-xs font-bold text-teal-900 block">Giá trị cần đổi:</label>
            <input
              type="number"
              step="any"
              value={inputVal}
              onChange={(e) => setInputVal(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 text-center font-mono font-black text-xl text-teal-800 bg-teal-50/60 border-2 border-teal-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* From Unit */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Đơn vị gốc (Từ):</label>
            <select
              value={safeFrom}
              onChange={(e) => setFromIdx(Number(e.target.value))}
              className="w-full px-3 py-2 font-bold text-sm text-slate-800 bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
            >
              {conf.units.map((u, i) => (
                <option key={u} value={i}>
                  {u} (bậc {i + 1})
                </option>
              ))}
            </select>
          </div>

          {/* To Unit */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Đơn vị muốn đổi (Sang):</label>
            <select
              value={safeTo}
              onChange={(e) => setToIdx(Number(e.target.value))}
              className="w-full px-3 py-2 font-bold text-sm text-slate-800 bg-slate-50 border border-slate-300 rounded-lg cursor-pointer"
            >
              {conf.units.map((u, i) => (
                <option key={u} value={i}>
                  {u} (bậc {i + 1})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4. MÔ HÌNH BẬC THANG TRỰC QUAN */}
      <div className="bg-teal-950 text-white rounded-2xl p-5 space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="text-teal-300 font-bold flex items-center gap-2 flex-wrap">
            <span>Kết quả quy đổi:</span>
            <strong className="text-xl sm:text-2xl text-yellow-300">
              {formatNumberVN(inputVal)} {conf.units[safeFrom]} = {formatNumberVN(resultVal)} {conf.units[safeTo]}
            </strong>
            {stepExponent >= 2 && safeFrom !== safeTo && (
              <span className="text-xs font-bold text-teal-200 bg-teal-900/90 px-2.5 py-1 rounded-xl border border-teal-400/40 font-sans inline-flex items-center gap-1">
                {isDownhill ? (
                  inputVal === 1
                    ? `(hoặc ${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})`
                    : `(hoặc ${formatNumberVN(inputVal)} × ${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})`
                ) : inputVal === 1 ? (
                  <span>
                    (hoặc <MathFraction num={1} den={getPowerOf10Superscript(stepExponent)} /> {conf.units[safeTo]})
                  </span>
                ) : (
                  <span>
                    (hoặc {formatNumberVN(inputVal)} : {getPowerOf10Superscript(stepExponent)} {conf.units[safeTo]})
                  </span>
                )}
              </span>
            )}
          </div>
          <span className="text-teal-200 bg-teal-900/80 px-3 py-1.5 rounded-xl border border-teal-500/40 font-sans font-bold">
            {isDownhill
              ? `⬇ Xuống ${stepDistance} bậc (Nhân ${formatNumberVN(multiplier)}${stepExponent >= 2 ? ` = ${getPowerOf10Superscript(stepExponent)}` : ''})`
              : safeFrom > safeTo
              ? `⬆ Lên ${stepDistance} bậc (Chia ${formatNumberVN(Math.round(1 / multiplier))}${stepExponent >= 2 ? ` = ${getPowerOf10Superscript(stepExponent)}` : ''})`
              : 'Cùng đơn vị'}
          </span>
        </div>

        {/* Visual Ladder Steps */}
        <div className="overflow-x-auto py-2">
          <div className="min-w-[500px] flex items-end justify-between gap-2 h-36 px-2">
            {conf.units.map((u, i) => {
              const isSource = i === safeFrom;
              const isTarget = i === safeTo;
              const heightPct = 30 + ((conf.units.length - 1 - i) / (conf.units.length - 1)) * 65;

              return (
                <div
                  key={u}
                  onClick={() => setToIdx(i)}
                  style={{ height: `${heightPct}%` }}
                  className={`flex-1 rounded-t-xl transition-all cursor-pointer flex flex-col items-center justify-between p-2 border-t-2 border-x-2 ${
                    isSource
                      ? 'bg-amber-500 text-slate-950 border-amber-300 ring-2 ring-white shadow-lg'
                      : isTarget
                      ? 'bg-teal-400 text-slate-950 border-teal-200 ring-2 ring-yellow-300 shadow-lg'
                      : 'bg-teal-900/60 text-teal-200 border-teal-700/50 hover:bg-teal-800/80'
                  }`}
                  title={`Nhấp để chọn đổi sang ${u}`}
                >
                  <span className="text-xs font-black uppercase tracking-wider">
                    {isSource ? '📌 GỐC' : isTarget ? '🎯 ĐÍCH' : ''}
                  </span>
                  <span className="text-xs font-black font-mono text-center">{u}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. CÁCH GIẢI CHI TIẾT BÀI TOÁN XUẤT HIỆN Ở MÔ HÌNH NÀY */}
      <div className="bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/70 rounded-2xl p-5 border-2 border-teal-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-teal-100">
          <div className="flex items-center gap-2 text-teal-950 font-black text-sm uppercase tracking-wide">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>CÁCH GIẢI CHI TIẾT BÀI TOÁN THEO SỐ LIỆU ĐANG CHỌN</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800">
            Lời giải sư phạm chuẩn
          </span>
        </div>

        {/* Problem statement */}
        <div className="bg-white p-4 rounded-xl border border-teal-100 text-base text-slate-800 leading-relaxed shadow-2xs">
          <strong className="text-teal-900 font-bold block mb-1">📝 Đề bài toán:</strong>
          <p>
            "Điền số thích hợp vào chỗ chấm: <strong>{formatNumberVN(inputVal)} {conf.units[safeFrom]} = ... {conf.units[safeTo]}</strong>. Nêu rõ cách làm và giải thích quy tắc đổi."
          </p>
        </div>

        {/* Step-by-step solution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 font-sans leading-relaxed text-sm text-slate-800 shadow-2xs">
          <div className="font-bold uppercase tracking-wider text-xs text-teal-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
            📖 BÀI GIẢI TỪNG BƯỚC:
          </div>

          <div className="space-y-1.5">
            <p className="font-bold text-slate-900">• Bước 1: Xác định vị trí và mối quan hệ giữa 2 đơn vị trên bảng đơn vị đo:</p>
            <p className="ml-4 text-slate-700">
              - Đơn vị gốc là <strong>{conf.units[safeFrom]}</strong> và đơn vị cần đổi sang là <strong>{conf.units[safeTo]}</strong>.
            </p>
            {safeFrom === safeTo ? (
              <p className="ml-4 text-emerald-800 font-bold">Hai đơn vị giống nhau nên giá trị không đổi: {formatNumberVN(inputVal)} {conf.units[safeFrom]} = {formatNumberVN(inputVal)} {conf.units[safeTo]}.</p>
            ) : isDownhill ? (
              <p className="ml-4 text-slate-700">
                - Vì <strong>{conf.units[safeFrom]}</strong> là đơn vị lớn hơn <strong>{conf.units[safeTo]}</strong> (cách nhau <strong>{stepDistance}</strong> bậc thang), nên 1 {conf.units[safeFrom]} = <strong>{formatNumberVN(multiplier)} {conf.units[safeTo]}</strong>{stepExponent >= 2 ? ` (tức ${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})` : ''}.
              </p>
            ) : (
              <p className="ml-4 text-slate-700 flex items-center gap-1 flex-wrap">
                - Vì <strong>{conf.units[safeFrom]}</strong> là đơn vị bé hơn <strong>{conf.units[safeTo]}</strong> (cách nhau <strong>{stepDistance}</strong> bậc thang), nên 1 {conf.units[safeFrom]} ={' '}
                <span className="font-bold inline-flex items-center">
                  <MathFraction num={1} den={formatNumberVN(Math.round(1 / multiplier))} /> {conf.units[safeTo]}
                </span>
                {stepExponent >= 2 && (
                  <span className="inline-flex items-center gap-0.5">
                    (tức <MathFraction num={1} den={getPowerOf10Superscript(stepExponent)} /> {conf.units[safeTo]})
                  </span>
                )}{' '}
                (kém {formatNumberVN(Math.round(1 / multiplier))} lần).
              </p>
            )}
          </div>

          {safeFrom !== safeTo && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200">
              <p className="font-bold text-slate-900">• Bước 2: Thực hiện phép tính quy đổi:</p>
              {isDownhill ? (
                <div className="ml-4 space-y-1">
                  <p className="text-slate-700">
                    Ta lấy số đã cho nhân với <strong>{formatNumberVN(multiplier)}</strong>{stepExponent >= 2 ? ` (${getPowerOf10Superscript(stepExponent)})` : ''} (hoặc dịch dấu phẩy sang phải {stepDistance * (conf.stepRatio === 10 ? 1 : conf.stepRatio === 100 ? 2 : 3)} chữ số):
                  </p>
                  <p className="font-mono font-bold text-teal-800 text-sm">
                    {formatNumberVN(inputVal)} × {formatNumberVN(multiplier)} = {formatNumberVN(resultVal)} ({conf.units[safeTo]})
                    {stepExponent >= 2 && (
                      <span className="text-slate-600 font-sans text-xs ml-2 font-normal">
                        hoặc {formatNumberVN(inputVal)} × {getPowerOf10Superscript(stepExponent)} {conf.units[safeTo]}
                      </span>
                    )}
                  </p>
                </div>
              ) : (
                <div className="ml-4 space-y-1">
                  <p className="text-slate-700">
                    Ta lấy số đã cho chia cho <strong>{formatNumberVN(Math.round(1 / multiplier))}</strong>{stepExponent >= 2 ? ` (${getPowerOf10Superscript(stepExponent)})` : ''} (hoặc dịch dấu phẩy sang trái {stepDistance * (conf.stepRatio === 10 ? 1 : conf.stepRatio === 100 ? 2 : 3)} chữ số):
                  </p>
                  <p className="font-mono font-bold text-emerald-800 text-sm">
                    {formatNumberVN(inputVal)} : {formatNumberVN(Math.round(1 / multiplier))} = {formatNumberVN(resultVal)} ({conf.units[safeTo]})
                    {stepExponent >= 2 && (
                      <span className="text-slate-600 font-sans text-xs ml-2 font-normal">
                        hoặc {formatNumberVN(inputVal)} : {getPowerOf10Superscript(stepExponent)} {conf.units[safeTo]}
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end font-bold text-slate-900 text-sm">
            <span>
              Đáp số: <strong>{formatNumberVN(inputVal)} {conf.units[safeFrom]} = {formatNumberVN(resultVal)} {conf.units[safeTo]}</strong>
              {stepExponent >= 2 && safeFrom !== safeTo && (
                <span className="text-teal-800 font-medium ml-1.5 inline-flex items-center">
                  {isDownhill ? (
                    inputVal === 1
                      ? `(${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})`
                      : `(${formatNumberVN(inputVal)} × ${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})`
                  ) : inputVal === 1 ? (
                    <span className="inline-flex items-center">
                      (<MathFraction num={1} den={getPowerOf10Superscript(stepExponent)} /> {conf.units[safeTo]})
                    </span>
                  ) : (
                    `(${formatNumberVN(inputVal)} : ${getPowerOf10Superscript(stepExponent)} ${conf.units[safeTo]})`
                  )}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={() =>
              onSelectProblemToSolve(
                `Đổi ${formatNumberVN(inputVal)} ${conf.units[safeFrom]} sang đơn vị ${conf.units[safeTo]} và giải thích chi tiết quy tắc đổi.`,
                'Lớp 5'
              )
            }
            className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            <Brain className="w-4 h-4" /> Đưa bài toán số liệu này vào AI Giải Toán
          </button>
        </div>
      </div>
      </div>
      )}
    </div>
  );
};
