import React, { useState } from 'react';
import {
  GitCommit,
  BookOpen,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Compass,
  Layers,
  BarChart3,
  Share2,
  Sliders,
  Send,
  Lightbulb,
  Edit3,
  RefreshCw,
  Info,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { MathFraction, MathOp, MathText } from './MathFraction';
import { getExactFraction, formatExactQuotientString } from '../../utils/exactMath';

interface FractionRatioDiagramVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type TabType = 'basic' | 'backward' | 'invariant';

interface BackwardPreset {
  id: string;
  title: string;
  category: string;
  actorName: string;
  itemUnit: string;
  day1Frac: { num: number; den: number };
  day2Frac: { num: number; den: number };
  day2Extra: number;
  day3Amount: number;
}

const PRESETS: BackwardPreset[] = [
  {
    id: 'ban-nhim',
    title: 'Bạn Nhím hái nấm trong vườn (Bài 6 - Phiếu nâng cao)',
    category: 'Nhím nhỏ chuẩn bị tiệc mùa thu',
    actorName: 'Bạn Nhím',
    itemUnit: 'cây nấm',
    day1Frac: { num: 1, den: 4 },
    day2Frac: { num: 1, den: 3 },
    day2Extra: 5,
    day3Amount: 15,
  },
  {
    id: 'soc-nau',
    title: 'Bé Sóc Nâu gom hạt dẻ (Bài 6 - Phiếu bài tập)',
    category: 'Sóc Nâu tích trữ mùa đông',
    actorName: 'Bé Sóc Nâu',
    itemUnit: 'hạt dẻ',
    day1Frac: { num: 1, den: 3 },
    day2Frac: { num: 1, den: 2 },
    day2Extra: 4,
    day3Amount: 10,
  },
  {
    id: 'gau-map',
    title: 'Bạn Gấu Mập chia kẹo dẻo (Bài 4 - Phiếu nâng cao)',
    category: 'Hũ kẹo ngọt của Gấu Mập',
    actorName: 'Bạn Gấu Mập',
    itemUnit: 'viên kẹo',
    day1Frac: { num: 3, den: 5 },
    day2Frac: { num: 2, den: 3 },
    day2Extra: 0,
    day3Amount: 16,
  },
  {
    id: 'ban-trung',
    title: 'Người đem trứng ra chợ bán (Bài 4 - Phiếu buổi 1)',
    category: 'Buổi bán trứng trong ngày',
    actorName: 'Người bán hàng',
    itemUnit: 'quả trứng',
    day1Frac: { num: 1, den: 4 },
    day2Frac: { num: 3, den: 5 },
    day2Extra: 0,
    day3Amount: 24,
  },
  {
    id: 'ban-ga',
    title: 'Mang gà ra chợ bán (Bài 6 - Phiếu buổi 1 & 2)',
    category: 'Người nông dân bán đàn gà',
    actorName: 'Bác nông dân',
    itemUnit: 'con gà',
    day1Frac: { num: 3, den: 8 },
    day2Frac: { num: 2, den: 5 },
    day2Extra: 0,
    day3Amount: 15,
  },
  {
    id: 'nguoi-di-duong',
    title: 'Người đi quãng đường (Bài 3 - Phiếu bài tập)',
    category: 'Hành trình di chuyển',
    actorName: 'Người đi đường',
    itemUnit: 'km',
    day1Frac: { num: 1, den: 3 },
    day2Frac: { num: 2, den: 5 },
    day2Extra: 0,
    day3Amount: 16,
  },
];

export const FractionRatioDiagramVisualizer: React.FC<FractionRatioDiagramVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('backward');

  // Basic Fraction & Ratio States
  const [basicType, setBasicType] = useState<'ratio' | 'findFraction' | 'findWhole'>('findFraction');
  const [basicA, setBasicA] = useState<number>(2);
  const [basicB, setBasicB] = useState<number>(3);
  const [basicX, setBasicX] = useState<number>(15);

  // Backward Problem Live Editable State
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ban-nhim');
  const [itemUnit, setItemUnit] = useState<string>('cây nấm');
  const [actorName, setActorName] = useState<string>('Bạn Nhím');
  const [day1Num, setDay1Num] = useState<number>(1);
  const [day1Den, setDay1Den] = useState<number>(4);
  const [day2Num, setDay2Num] = useState<number>(1);
  const [day2Den, setDay2Den] = useState<number>(3);
  const [day2Extra, setDay2Extra] = useState<number>(5);
  const [day3Amount, setDay3Amount] = useState<number>(15);

  const [activeStep, setActiveStep] = useState<number>(0);
  const [showCustomizer, setShowCustomizer] = useState<boolean>(true);

  // Load preset helper
  const handleSelectPreset = (preset: BackwardPreset) => {
    setSelectedPresetId(preset.id);
    setItemUnit(preset.itemUnit);
    setActorName(preset.actorName);
    setDay1Num(preset.day1Frac.num);
    setDay1Den(preset.day1Frac.den);
    setDay2Num(preset.day2Frac.num);
    setDay2Den(preset.day2Frac.den);
    setDay2Extra(preset.day2Extra);
    setDay3Amount(preset.day3Amount);
    setActiveStep(0);
  };

  // Mathematical Backward Calculations
  const step1Sum = day3Amount + day2Extra;
  const rem2Parts = Math.max(1, day2Den - day2Num);
  const rawRemainder1 = (step1Sum * day2Den) / rem2Parts;
  const isRemainder1Integer = Number.isInteger(rawRemainder1);
  const remainderAfterDay1 = isRemainder1Integer ? rawRemainder1 : parseFloat(rawRemainder1.toFixed(2));

  const rem1Parts = Math.max(1, day1Den - day1Num);
  const rawTotal = (rawRemainder1 * day1Den) / rem1Parts;
  const isTotalInteger = Number.isInteger(rawTotal);
  const totalAmount = isTotalInteger ? rawTotal : parseFloat(rawTotal.toFixed(2));

  const rawDay1 = (rawTotal * day1Num) / day1Den;
  const day1Amount = Number.isInteger(rawDay1) ? rawDay1 : parseFloat(rawDay1.toFixed(2));

  const rawDay2 = (rawRemainder1 * day2Num) / day2Den + day2Extra;
  const day2Amount = Number.isInteger(rawDay2) ? rawDay2 : parseFloat(rawDay2.toFixed(2));

  const day3Final = day3Amount;

  // Percentage widths for geometric diagram
  const day1Percent = Math.min(95, Math.max(5, (day1Num / day1Den) * 100));
  const remainderPercent = 100 - day1Percent;

  // Level 2 division calculations
  const day2BasePercent = (day2Num / day2Den) * 100;
  const partWidth = 100 / day2Den;
  const extraOffsetPercent =
    day2Extra > 0
      ? Math.min(partWidth * 0.55, Math.max(partWidth * 0.28, (day2Extra / Math.max(1, step1Sum)) * (100 - day2BasePercent)))
      : 0;
  const redMarkerPercent = Math.min(98, day2BasePercent + extraOffsetPercent);
  const day3BracketPercent = 100 - redMarkerPercent;

  // Randomize a nice clean integer problem
  const handleRandomizeClean = () => {
    const d1_den = [3, 4, 5, 6][Math.floor(Math.random() * 4)];
    const d1_num = Math.floor(Math.random() * (d1_den - 1)) + 1;
    const d2_den = [2, 3, 4, 5][Math.floor(Math.random() * 4)];
    const d2_num = Math.floor(Math.random() * (d2_den - 1)) + 1;
    const extra = Math.random() > 0.5 ? Math.floor(Math.random() * 5) + 2 : 0;
    
    // Choose day3 such that (day3 + extra) is divisible by (d2_den - d2_num)
    const factor2 = d2_den - d2_num;
    const k2 = Math.floor(Math.random() * 6) + 2;
    const day3 = k2 * factor2 - extra;
    const safeDay3 = day3 > 0 ? day3 : k2 * factor2;
    const safeExtra = day3 > 0 ? extra : 0;

    setSelectedPresetId('custom');
    setDay1Num(d1_num);
    setDay1Den(d1_den);
    setDay2Num(d2_num);
    setDay2Den(d2_den);
    setDay2Extra(safeExtra);
    setDay3Amount(safeDay3);
  };

  // Generate real dynamic story
  const dynamicStory = `${actorName} thu thập số ${itemUnit} trong 3 ngày. Ngày 1 ${actorName.toLowerCase()} thu được ${day1Num}/${day1Den} tổng số ${itemUnit}. Ngày 2 thu được ${day2Num}/${day2Den} số ${itemUnit} còn lại sau ngày 1${day2Extra > 0 ? ` và thêm ${day2Extra} ${itemUnit} nữa` : ''}. Ngày 3 thu nốt ${day3Amount} ${itemUnit} thì vừa hết. Hỏi ban đầu có tất cả bao nhiêu ${itemUnit}?`;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner (Interactive only, hidden in PDF/print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200" data-no-print="true">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
            📐
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
                TOÁN TỈ SỐ & SƠ ĐỒ ĐOẠN THẲNG
              </h3>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Toán Lớp 4 - 5 & Ôn Thi Vào 6
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Phương pháp biểu diễn Sơ đồ đoạn thẳng nhiều tầng (Tape Diagram) & Sơ đồ luồng trạng thái chuẩn MathExpress.
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('backward')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'backward'
                ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
          >
            <GitCommit className="w-4 h-4 text-amber-700" />
            <span>Sơ Đồ Đoạn Thẳng (Tính Ngược)</span>
          </button>

          <button
            onClick={() => setActiveTab('basic')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'basic'
                ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>3 Dạng Cơ Bản Về Tỉ Số</span>
          </button>

          <button
            onClick={() => setActiveTab('invariant')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'invariant'
                ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-purple-600" />
            <span>Đại Lượng Không Đổi (Tỉ Số)</span>
          </button>
        </div>
      </div>

      {/* 2. TAB 1: SƠ ĐỒ ĐOẠN THẲNG NHIỀU TẦNG (TÍNH NGƯỢC TỪ CUỐI - MATHEXPRESS) */}
      {activeTab === 'backward' && (
        <div className="space-y-6">
          {/* Preset Selector (Interactive only, hidden in PDF/print) */}
          <div className="no-print bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs" data-no-print="true">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <span className="text-sm sm:text-base font-black uppercase text-amber-950 tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" /> CHỌN BÀI TOÁN MẪU TRONG PHIẾU BÀI TẬP:
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-600">
                Chọn mẫu hoặc tùy chỉnh số liệu bên dưới để sơ đồ tự vẽ lại tương ứng
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PRESETS.map((p) => {
                const isSel = p.id === selectedPresetId;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`p-3 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
                      isSel
                        ? 'bg-amber-500 text-slate-950 font-black border-amber-600 ring-2 ring-amber-400 shadow-xs'
                        : 'bg-white hover:bg-amber-100/50 text-slate-800 border-amber-200'
                    }`}
                  >
                    <div className="text-sm font-extrabold line-clamp-1">{p.title}</div>
                    <div className="text-xs mt-1 opacity-85 font-semibold">{p.category}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Problem Statement Card */}
          <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg text-xs sm:text-sm font-black bg-amber-100 text-amber-900 uppercase">
                  {selectedPresetId === 'custom' ? 'Bài toán tùy chỉnh' : PRESETS.find(p => p.id === selectedPresetId)?.title || 'Bài toán tỉ số'}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-600">
                  (Đơn vị: <span className="text-amber-800 font-extrabold">{itemUnit}</span>)
                </span>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2" data-no-print="true">
                <button
                  onClick={() => setShowCustomizer(!showCustomizer)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm rounded-xl border border-slate-300 transition cursor-pointer"
                >
                  <Edit3 className="w-4 h-4 text-amber-600" />
                  <span>{showCustomizer ? 'Ẩn bộ chỉnh số liệu' : 'Chỉnh sửa số liệu bài toán'}</span>
                </button>

                <button
                  onClick={() => onSelectProblemToSolve(dynamicStory, 'Lớp 5')}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-xs transition cursor-pointer"
                  title="Gửi bài toán này sang AI Thần Tốc để giải chi tiết"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Giải bằng AI Thần Tốc</span>
                </button>
              </div>
            </div>

            <div className="text-base font-semibold text-slate-900 leading-relaxed italic bg-amber-50/50 p-4 rounded-xl border border-amber-200/70">
              &quot;<MathText text={dynamicStory} />&quot;
            </div>
          </div>

          {/* ⚙️ INTERACTIVE CUSTOMIZER PANEL (CHO PHÉP THAY ĐỔI SỐ LIỆU ĐỂ RA KẾT QUẢ MỚI) - Hidden in PDF/print */}
          {showCustomizer && (
            <div className="no-print bg-gradient-to-br from-amber-50/90 to-orange-50/60 rounded-2xl border-2 border-amber-300 p-5 shadow-xs space-y-4" data-no-print="true">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4.5 h-4.5 text-amber-700" />
                  <h4 className="text-sm sm:text-base font-black uppercase text-amber-950 tracking-wider">
                    BỘ TÙY CHỈNH THÔNG SỐ BÀI TOÁN (THAY ĐỔI SỐ LIỆU TÙY Ý):
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleRandomizeClean}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs sm:text-sm font-bold rounded-xl shadow-2xs transition cursor-pointer"
                    title="Sinh ngẫu nhiên đề bài có kết quả số nguyên đẹp"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                    <span>Tạo đề số nguyên ngẫu nhiên</span>
                  </button>

                  <button
                    onClick={() => handleSelectPreset(PRESETS[0])}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục mẫu</span>
                  </button>
                </div>
              </div>

              {/* Grid ô nhập thông số */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Ngày 1: Phân số tổng số */}
                <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2.5">
                  <label className="text-sm font-black text-blue-900 block">
                    1. Ngày 1 (Phân số / Tổng):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={day1Den - 1}
                      value={day1Num}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay1Num(Math.max(1, parseInt(e.target.value) || 1));
                      }}
                      className="w-16 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-blue-700 bg-blue-50/50"
                    />
                    <span className="font-bold text-slate-400 text-xl">/</span>
                    <input
                      type="number"
                      min={day1Num + 1}
                      max={12}
                      value={day1Den}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay1Den(Math.max(day1Num + 1, parseInt(e.target.value) || 2));
                      }}
                      className="w-16 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-blue-700 bg-blue-50/50"
                    />
                  </div>
                  <p className="text-xs text-slate-600 font-medium flex items-center flex-wrap gap-1">
                    <span>Chiếm</span>
                    <MathFraction num={day1Num} den={day1Den} />
                    <span>tổng số ({((day1Num / day1Den) * 100).toFixed(1)}%)</span>
                  </p>
                </div>

                {/* 2. Ngày 2: Phân số của số còn lại */}
                <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2.5">
                  <label className="text-sm font-black text-amber-900 block">
                    2. Ngày 2 (Phân số / Còn lại):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={day2Den - 1}
                      value={day2Num}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay2Num(Math.max(1, parseInt(e.target.value) || 1));
                      }}
                      className="w-16 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-amber-700 bg-amber-50/50"
                    />
                    <span className="font-bold text-slate-400 text-xl">/</span>
                    <input
                      type="number"
                      min={day2Num + 1}
                      max={12}
                      value={day2Den}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay2Den(Math.max(day2Num + 1, parseInt(e.target.value) || 2));
                      }}
                      className="w-16 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-amber-700 bg-amber-50/50"
                    />
                  </div>
                  <p className="text-xs text-slate-600 font-medium flex items-center flex-wrap gap-1">
                    <span>Chiếm</span>
                    <MathFraction num={day2Num} den={day2Den} />
                    <span>số còn lại sau ngày 1</span>
                  </p>
                </div>

                {/* 3. Ngày 2: Số lấy thêm (+ extra) */}
                <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2.5">
                  <label className="text-sm font-black text-red-700 block">
                    3. Ngày 2 (Lấy thêm phụ):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={day2Extra}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay2Extra(Math.max(0, parseInt(e.target.value) || 0));
                      }}
                      className="w-20 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-red-600 bg-red-50/50"
                    />
                    <span className="text-sm font-bold text-slate-700">{itemUnit}</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    {day2Extra > 0 ? `Lấy thêm +${day2Extra} ${itemUnit}` : 'Không lấy thêm (0)'}
                  </p>
                </div>

                {/* 4. Ngày 3: Số lượng cố định còn lại */}
                <div className="bg-white p-4 rounded-xl border border-amber-200 space-y-2.5">
                  <label className="text-sm font-black text-emerald-800 block">
                    4. Ngày 3 (Lượng vét hết):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={day3Amount}
                      onChange={(e) => {
                        setSelectedPresetId('custom');
                        setDay3Amount(Math.max(1, parseInt(e.target.value) || 1));
                      }}
                      className="w-20 px-2.5 py-1.5 border rounded-lg text-center font-extrabold text-base text-emerald-700 bg-emerald-50/50"
                    />
                    <span className="text-sm font-bold text-slate-700">{itemUnit}</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Thu nốt {day3Amount} {itemUnit} thì vừa hết
                  </p>
                </div>
              </div>

              {/* Tên vật phẩm & nhân vật */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
                <span className="font-bold text-slate-800">Tùy biến nhãn gọi:</span>
                <div className="flex items-center gap-2">
                  <label className="text-slate-600 font-medium">Nhân vật:</label>
                  <input
                    type="text"
                    value={actorName}
                    onChange={(e) => setActorName(e.target.value)}
                    className="px-3 py-1 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 bg-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-slate-600 font-medium">Đơn vị vật phẩm:</label>
                  <input
                    type="text"
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    className="px-3 py-1 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 bg-white"
                  />
                </div>

                {(!isTotalInteger || !isRemainder1Integer) && (
                  <span className="text-xs font-bold text-amber-800 bg-amber-200/80 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Lưu ý: Bộ số hiện tại cho ra kết quả số lẻ ({totalAmount}). Nhấp nút &quot;Tạo đề số nguyên ngẫu nhiên&quot; để có số đẹp!</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Interactive Stepper Navigation (Interactive only, hidden in PDF/print) */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200" data-no-print="true">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-700">Tiến trình khám phá:</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: '1. Sơ đồ Luồng Trạng Thái', step: 1 },
                  { label: '2. Sơ đồ Đoạn Thẳng Căn Chuẩn (2 Tầng)', step: 2 },
                  { label: '3. Lời Giải Tính Ngược', step: 3 },
                ].map((s) => (
                  <button
                    key={s.step}
                    onClick={() => setActiveStep(s.step)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                      activeStep === s.step || (activeStep === 0 && s.step === 1)
                        ? 'bg-amber-500 text-slate-950 font-black shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setActiveStep((prev) => (prev >= 3 ? 1 : prev + 1))}
              className="flex items-center gap-1 px-4 py-2 bg-amber-600 text-white rounded-xl text-xs sm:text-sm font-black shadow-xs hover:bg-amber-700 transition cursor-pointer"
            >
              <span>{activeStep >= 3 ? 'Xem lại từ đầu' : 'Bước tiếp theo'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 2.1 SƠ ĐỒ PHÂN TÍCH ĐỀ BÀI (STATE FLOW / DẠNG LUỒNG HÌNH TRÒN GIỐNG MATHEXPRESS) */}
          <div className="bg-gradient-to-br from-white to-amber-50/40 rounded-2xl border border-amber-200 p-3.5 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-black uppercase text-red-600 tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                * PHÂN TÍCH ĐỀ BÀI (SƠ ĐỒ LUỒNG TRẠNG THÁI):
              </h4>
              <span className="text-xs sm:text-sm font-semibold text-slate-600">
                Theo dõi lượng thay đổi qua từng ngày/giai đoạn
              </span>
            </div>

            {/* Visual Circular Flow Diagram: 2x2 Grid on Mobile, 1 Row on Tablet/Desktop */}
            <div className="py-2 sm:py-5 px-1 sm:px-2">
              {/* Mobile Compact 2x2 Flow (< 768px): fits 100% width with zero horizontal scrolling */}
              <div className="md:hidden grid grid-cols-2 gap-2.5">
                {/* Step 1: Ban đầu -> Ngày 1 */}
                <div className="bg-white rounded-2xl border-2 border-blue-500 p-3 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 font-black text-xs">
                      1. Ban đầu
                    </span>
                    <span className="text-xs font-extrabold text-slate-500">➔ Ngày 1</span>
                  </div>
                  <div className="my-2 text-center">
                    <div className="text-xs font-bold text-slate-600">Tổng số {itemUnit}:</div>
                    <div className="text-base font-black text-blue-700">
                      {totalAmount} {itemUnit}
                    </div>
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 text-xs font-bold text-red-600 flex items-center justify-center flex-wrap gap-0.5">
                    <span>Ngày 1: −</span>
                    <MathFraction num={day1Num} den={day1Den} />
                    <span>tổng số</span>
                  </div>
                </div>

                {/* Step 2: Còn lại sau Ngày 1 -> Ngày 2 */}
                <div className="bg-white rounded-2xl border-2 border-amber-500 p-3 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-xs">
                      2. Sau Ngày 1
                    </span>
                    <span className="text-xs font-extrabold text-slate-500">➔ Ngày 2</span>
                  </div>
                  <div className="my-2 text-center">
                    <div className="text-xs font-bold text-slate-600">Còn lại sau Ngày 1:</div>
                    <div className="text-base font-black text-amber-700">
                      {remainderAfterDay1} {itemUnit}
                    </div>
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 text-xs font-bold text-red-600 flex items-center justify-center flex-wrap gap-0.5">
                    <span>Ngày 2: −</span>
                    <MathFraction num={day2Num} den={day2Den} />
                    <span>còn lại{day2Extra > 0 ? ` − ${day2Extra}` : ''}</span>
                  </div>
                </div>

                {/* Step 3: Còn lại sau Ngày 2 -> Ngày 3 */}
                <div className="bg-white rounded-2xl border-2 border-purple-500 p-3 shadow-2xs flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-black text-xs">
                      3. Sau Ngày 2
                    </span>
                    <span className="text-xs font-extrabold text-slate-500">➔ Ngày 3</span>
                  </div>
                  <div className="my-2 text-center">
                    <div className="text-xs font-bold text-slate-600">Còn lại sau Ngày 2:</div>
                    <div className="text-base font-black text-purple-700">
                      {day3Final} {itemUnit}
                    </div>
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 text-xs font-bold text-red-600 text-center">
                    Ngày 3: − {day3Amount} {itemUnit}
                  </div>
                </div>

                {/* Step 4: Kết thúc = 0 */}
                <div className="bg-emerald-50/90 rounded-2xl border-2 border-emerald-600 p-3 shadow-2xs flex flex-col items-center justify-center text-center">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-950 font-black text-xs mb-1">
                    4. Kết thúc
                  </span>
                  <div className="text-2xl font-black text-emerald-800 leading-none my-1">
                    0 {itemUnit}
                  </div>
                  <span className="text-xs font-bold text-emerald-700">
                    Thu hoạch vừa hết!
                  </span>
                </div>
              </div>

              {/* Desktop / Tablet Circular Flow (>= 768px) */}
              <div className="hidden md:flex w-full items-center justify-between relative">
                {/* Node 1: Initial */}
                <div className="flex flex-col items-center z-10">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white border-2 border-blue-600 shadow-sm flex flex-col items-center justify-center text-center p-2.5">
                    <span className="text-xs sm:text-sm font-bold text-blue-900 leading-snug">
                      Số {itemUnit}
                    </span>
                    <span className="text-sm sm:text-base font-black text-amber-600 mt-1">
                      {totalAmount} {itemUnit}
                    </span>
                  </div>
                </div>

                {/* Arrow 1 */}
                <div className="flex-1 flex flex-col items-center px-2 z-10">
                  <div className="text-xs sm:text-sm font-bold text-red-600 mb-1.5 text-center flex items-center justify-center flex-wrap gap-0.5">
                    <span>−</span>
                    <MathFraction num={day1Num} den={day1Den} />
                    <span>{itemUnit}</span>
                  </div>
                  <div className="w-full flex items-center">
                    <div className="h-0.5 w-full bg-slate-300 relative">
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-slate-400" />
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 mt-1.5 uppercase">
                    Ngày 1
                  </span>
                </div>

                {/* Node 2: Remainder 1 */}
                <div className="flex flex-col items-center z-10">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white border-2 border-amber-600 shadow-sm flex flex-col items-center justify-center text-center p-2.5">
                    <span className="text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                      Còn lại sau<br />Ngày 1
                    </span>
                    <span className="text-sm sm:text-base font-black text-amber-700 mt-1">
                      {remainderAfterDay1} {itemUnit}
                    </span>
                  </div>
                </div>

                {/* Arrow 2 */}
                <div className="flex-1 flex flex-col items-center px-2 z-10">
                  <div className="text-xs sm:text-sm font-bold text-red-600 mb-1.5 text-center flex items-center justify-center flex-wrap gap-0.5">
                    <span>−</span>
                    <MathFraction num={day2Num} den={day2Den} />
                    <span>còn lại sau ngày 1{day2Extra > 0 ? ` − ${day2Extra} ${itemUnit}` : ''}</span>
                  </div>
                  <div className="w-full flex items-center">
                    <div className="h-0.5 w-full bg-slate-300 relative">
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-slate-400" />
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 mt-1.5 uppercase">
                    Ngày 2
                  </span>
                </div>

                {/* Node 3: Remainder 2 */}
                <div className="flex flex-col items-center z-10">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white border-2 border-purple-600 shadow-sm flex flex-col items-center justify-center text-center p-2.5">
                    <span className="text-xs sm:text-sm font-bold text-purple-950 leading-snug">
                      Còn lại sau<br />Ngày 2
                    </span>
                    <span className="text-sm sm:text-base font-black text-purple-700 mt-1">
                      {day3Final} {itemUnit}
                    </span>
                  </div>
                </div>

                {/* Arrow 3 */}
                <div className="flex-1 flex flex-col items-center px-2 z-10">
                  <div className="text-xs sm:text-sm font-bold text-red-600 mb-1.5 text-center">
                    − {day3Amount} {itemUnit}
                  </div>
                  <div className="w-full flex items-center">
                    <div className="h-0.5 w-full bg-slate-300 relative">
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-6 border-l-slate-400" />
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 mt-1.5 uppercase">
                    Ngày 3
                  </span>
                </div>

                {/* Node 4: Finish (0) */}
                <div className="flex flex-col items-center z-10">
                  <div className="w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-emerald-50 border-2 border-emerald-600 shadow-sm flex items-center justify-center text-center">
                    <span className="text-2xl sm:text-3xl font-black text-emerald-800">0</span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-emerald-700 mt-1.5">Vừa hết</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2.2 SƠ ĐỒ ĐOẠN THẲNG 2 TẦNG (CĂN CHUẨN ĐỘ DÀI THEO CHIỀU DỌC ĐÚNG YÊU CẦU & VỪA KHÍT MÀN HÌNH ĐIỆN THOẠI) */}
          <div className="bg-white rounded-2xl border-2 border-blue-200/80 p-3.5 sm:p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-sm sm:text-base font-black uppercase text-red-600">
                TA CÓ SƠ ĐỒ ĐOẠN THẲNG:
              </h4>
            </div>

            {/* SƠ ĐỒ ĐOẠN THẲNG CĂN CHUẨN - VỪA KHÍT 100% MÀN HÌNH ĐIỆN THOẠI & MÁY TÍNH (KHÔNG BỊ TRÀN NGANG) */}
            <div className="p-3 sm:p-6 bg-slate-50/70 rounded-2xl border border-slate-200">
              <div className="w-full space-y-8 sm:space-y-12 py-1 sm:py-2">
                
                {/* TẦNG 1: TỔNG SỐ VẬT PHẨM */}
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm font-bold text-slate-800">
                    <span className="text-blue-950 font-black text-sm sm:text-base">
                      Tổng số {itemUnit}:
                    </span>
                    <span className="text-blue-900 font-mono text-xs sm:text-sm">
                      [Chia <span className="font-black text-amber-700">{day1Den}</span> phần, Ngày 1 lấy <span className="font-black text-blue-700">{day1Num}</span> phần]
                    </span>
                  </div>

                  {/* Trục đoạn thẳng Tầng 1 */}
                  <div className="relative pt-1 pb-2">
                    <div className="h-6 w-full flex items-center relative">
                      {/* Vạch chặn đầu trái */}
                      <div className="w-1.5 h-6 bg-blue-950 rounded-sm z-10 shrink-0" />

                      {/* Các phần bằng nhau của Tầng 1 */}
                      {Array.from({ length: day1Den }).map((_, idx) => {
                        const isDay1Part = idx < day1Num;
                        return (
                          <div
                            key={idx}
                            className={`flex-1 h-1.5 border-y-2 relative flex items-center justify-center transition-colors ${
                              isDay1Part
                                ? 'bg-blue-600 border-blue-700'
                                : 'bg-slate-800 border-slate-900'
                            }`}
                          >
                            {/* Vạch chia đứng giữa các phần */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-950 rounded-xs z-10" />
                          </div>
                        );
                      })}
                    </div>

                    {/* Ngoặc nét đứt bên dưới Tầng 1 */}
                    <div className="w-full flex mt-1 items-start">
                      {/* Ngoặc Ngày 1 */}
                      <div
                        style={{ width: `${day1Percent}%` }}
                        className="flex flex-col items-center px-0.5"
                      >
                        <div className="w-full border-b-2 border-x-2 border-emerald-500 rounded-b-xl h-3 sm:h-3.5 border-dashed" />
                        <div className="text-xs sm:text-sm font-black text-emerald-700 mt-1 text-center leading-tight flex flex-col sm:flex-row items-center justify-center">
                          <span>Ngày 1</span>
                          <span className="inline-flex items-center">
                            <span>(</span>
                            <MathFraction num={day1Num} den={day1Den} />
                            <span className="hidden sm:inline">tổng số</span>
                            <span>)</span>
                          </span>
                        </div>
                      </div>

                      {/* Ngoặc Phần còn lại sau Ngày 1 */}
                      <div
                        style={{ width: `${remainderPercent}%` }}
                        className="flex flex-col items-center px-0.5"
                      >
                        <div className="w-full border-b-2 border-x-2 border-amber-500 rounded-b-xl h-3 sm:h-3.5 border-dashed" />
                        <div className="text-xs sm:text-sm font-black text-amber-800 mt-1 text-center leading-tight flex flex-wrap items-center justify-center">
                          <span>Còn lại sau Ngày 1 (</span>
                          <MathFraction num={day1Den - day1Num} den={day1Den} />
                          <span>tổng số)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* TẦNG 2: SỐ CÒN LẠI SAU NGÀY 1 (ĐƯỢC ĐẶT VÀ CĂN THẲNG DƯỚI PHẦN CÒN LẠI CỦA TẦNG 1) */}
                <div className="space-y-2.5 sm:space-y-3 pt-2 relative">
                  {/* Đường dóng nét đứt màu đỏ dóng từ điểm cuối Ngày 1 ở Tầng 1 xuống vạch đầu Tầng 2 */}
                  <div
                    style={{ left: `${day1Percent}%` }}
                    className="absolute -top-8 sm:-top-12 bottom-4 w-0.5 border-l-2 border-dashed border-red-500 pointer-events-none z-0"
                  />
                  {/* Đường dóng nét đứt từ mép phải Tầng 1 xuống mép phải Tầng 2 */}
                  <div
                    style={{ right: '0%' }}
                    className="absolute -top-8 sm:-top-12 bottom-4 w-0.5 border-l-2 border-dashed border-slate-400 pointer-events-none z-0"
                  />

                  {/* Nhãn Tầng 2 */}
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs sm:text-sm font-bold text-slate-800">
                    <span className="text-amber-950 font-black text-sm sm:text-base">
                      Số {itemUnit} còn lại sau Ngày 1:
                    </span>
                    <span className="text-amber-900 font-mono text-xs sm:text-sm">
                      [Chia <span className="font-black text-amber-700">{day2Den}</span> phần{day2Extra > 0 ? ` + ${day2Extra} ${itemUnit}` : ''}]
                    </span>
                  </div>

                  {/* Thanh đoạn thẳng Tầng 2: Căn chỉnh vị trí đúng bằng phần còn lại */}
                  <div className="relative pt-7 pb-2 w-full flex">
                    {/* Khoảng trống bên trái (Tương ứng độ dài Ngày 1) */}
                    <div style={{ width: `${day1Percent}%` }} className="shrink-0 relative">
                      <div className="hidden sm:block absolute right-2 top-3 -translate-y-1/2 text-xs font-bold text-slate-500 italic">
                        ⟵ Gióng từ Ngày 1
                      </div>
                    </div>

                    {/* Đoạn thẳng thực tế của Tầng 2 */}
                    <div style={{ width: `${remainderPercent}%` }} className="shrink-0 relative">
                      <div className="h-6 w-full flex items-center relative">
                        {/* Vạch chặn đầu trái của Tầng 2 */}
                        <div className="w-1.5 h-6 bg-amber-950 rounded-sm z-20 shrink-0" />

                        {/* Thanh nền chia đều day2Den phần */}
                        <div className="relative flex-1 h-1.5 flex items-center">
                          {/* Các phần bằng nhau theo phân số */}
                          {Array.from({ length: day2Den }).map((_, idx) => {
                            const isBaseDay2 = idx < day2Num;
                            return (
                              <div
                                key={idx}
                                className={`flex-1 h-1.5 border-y-2 relative flex items-center justify-end ${
                                  isBaseDay2
                                    ? 'bg-amber-600 border-amber-700'
                                    : 'bg-slate-800 border-slate-900'
                                }`}
                              >
                                {/* Vạch chia phần đứng giữa các phần */}
                                {idx < day2Den - 1 && (
                                  <div className="w-1 h-4 bg-amber-950/70 rounded-xs z-10" />
                                )}
                              </div>
                            );
                          })}

                          {/* Đoạn mở rộng lấy thêm nếu có day2Extra > 0 */}
                          {day2Extra > 0 && (
                            <div
                              style={{
                                left: `${day2BasePercent}%`,
                                width: `${extraOffsetPercent}%`,
                              }}
                              className="absolute top-0 bottom-0 bg-amber-500 border-y-2 border-amber-600 z-10"
                            />
                          )}

                          {/* Cung nét đứt màu đỏ + chữ số cây nấm ở giữa đoạn thẳng nhỏ */}
                          {day2Extra > 0 && (
                            <div
                              style={{
                                left: `${day2BasePercent}%`,
                                width: `${extraOffsetPercent}%`,
                              }}
                              className="absolute -top-8 h-8 pointer-events-none z-30 flex flex-col items-center justify-end"
                            >
                              <span className="text-xs font-bold text-blue-900 mb-0.5 whitespace-nowrap bg-white/90 px-1 rounded">
                                +{day2Extra} {itemUnit}
                              </span>
                              <svg className="w-full h-3.5 overflow-visible" viewBox="0 0 100 20" preserveAspectRatio="none">
                                <defs>
                                  <marker
                                    id="red-arrow-head"
                                    viewBox="0 0 6 6"
                                    refX="5"
                                    refY="3"
                                    markerWidth="4"
                                    markerHeight="4"
                                    orient="auto-start-reverse"
                                  >
                                    <path d="M 0 0 L 6 3 L 0 6 z" fill="#dc2626" />
                                  </marker>
                                </defs>
                                <path
                                  d="M 2,18 Q 50,0 96,16"
                                  fill="none"
                                  stroke="#ef4444"
                                  strokeWidth="1.8"
                                  strokeDasharray="3,2"
                                  markerEnd="url(#red-arrow-head)"
                                />
                              </svg>
                            </div>
                          )}

                          {/* Thanh dấu màu ĐỎ tại vị trí kết thúc Ngày 2 (redMarkerPercent) */}
                          {day2Extra > 0 && (
                            <div
                              style={{ left: `${redMarkerPercent}%` }}
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center z-30 pointer-events-none"
                            >
                              <div className="w-1.5 h-7 bg-red-600 rounded-xs ring-2 ring-red-300" />
                            </div>
                          )}
                        </div>

                        {/* Vạch chặn cuối phải của Tầng 2 */}
                        <div className="w-1.5 h-6 bg-amber-950 rounded-sm z-20 shrink-0" />
                      </div>

                      {/* Ngoặc bên dưới Tầng 2: Sử dụng Flex tự nhiên thay vì absolute h-14 để không bao giờ bị tràn hoặc cắt chữ */}
                      <div className="w-full flex items-start mt-1">
                        {/* Ngoặc Ngày 2 (Từ đầu 0% đến đúng thanh dấu màu đỏ) */}
                        <div
                          style={{
                            width: `${redMarkerPercent}%`,
                          }}
                          className="flex flex-col items-center px-0.5"
                        >
                          <div className="w-full border-b-2 border-x-2 border-blue-500 rounded-b-xl h-3 sm:h-3.5 border-dashed" />
                          <div className="text-xs sm:text-sm font-black text-blue-800 mt-1 text-center leading-tight flex flex-wrap items-center justify-center">
                            <span>Ngày 2 (</span>
                            <MathFraction num={day2Num} den={day2Den} />
                            <span>{day2Extra > 0 ? `+ ${day2Extra}` : ''})</span>
                          </div>
                        </div>

                        {/* Ngoặc Ngày 3 (Từ thanh dấu màu đỏ đến cuối đoạn thẳng 100%) */}
                        <div
                          style={{
                            width: `${day3BracketPercent}%`,
                          }}
                          className="flex flex-col items-center px-0.5"
                        >
                          <div className="w-full border-b-2 border-x-2 border-emerald-600 rounded-b-xl h-3 sm:h-3.5 border-dashed" />
                          <div className="text-xs sm:text-sm font-black text-emerald-800 mt-1 text-center leading-tight">
                            Ngày 3 ({day3Amount} {itemUnit})
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2.3 BƯỚC GIẢI TÍNH NGƯỢC (BACKWARD INDUCTION - CHI TIẾT TỪNG BƯỚC) */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-black uppercase text-amber-950 tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-amber-600" /> HƯỚNG DẪN BƯỚC GIẢI TÍNH NGƯỢC TỪ CUỐI:
                </h4>
                <span className="text-xs sm:text-sm font-bold text-slate-600">
                  Tự động cập nhật theo các con số bạn vừa chỉnh sửa
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bước 1: Tính ngược từ Tầng 2 */}
                <div className="bg-amber-50/70 p-4 sm:p-5 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-amber-900">
                    <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs">
                      1
                    </span>
                    <span>TÍNH SỐ LƯỢNG CÒN LẠI SAU NGÀY 1:</span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    Quan sát sơ đồ tầng 2, lượng Ngày 3 gộp với phần bù ngày 2:
                  </p>

                  <div className="p-3.5 bg-white rounded-xl border border-amber-200 space-y-1.5 text-sm">
                    <div className="font-bold text-red-600">
                      {day3Amount} {day2Extra > 0 ? `+ ${day2Extra} = ${step1Sum}` : ''} ({itemUnit}) ứng với:
                    </div>
                    <div className="font-mono font-bold text-slate-900 flex items-center gap-1 flex-wrap">
                      <span>1</span>
                      <MathOp>−</MathOp>
                      <MathFraction num={day2Num} den={day2Den} />
                      <MathOp>=</MathOp>
                      <MathFraction num={day2Den - day2Num} den={day2Den} className="text-amber-800 font-black" />
                      <span>(số {itemUnit} còn lại sau Ngày 1)</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-amber-100/70 rounded-xl border border-amber-300 text-sm font-bold text-amber-950">
                    Số {itemUnit} còn lại sau Ngày 1 là:
                    <div className="text-base font-black font-mono text-amber-900 mt-1">
                      {step1Sum} : {day2Den - day2Num} × {day2Den} = {remainderAfterDay1} ({itemUnit})
                    </div>
                  </div>
                </div>

                {/* Bước 2: Tính ngược từ Tầng 1 */}
                <div className="bg-blue-50/70 p-4 sm:p-5 rounded-2xl border border-blue-200 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-blue-900">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">
                      2
                    </span>
                    <span>TÍNH TỔNG SỐ BAN ĐẦU:</span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    Quan sát sơ đồ tầng 1, số lượng còn lại ({remainderAfterDay1} {itemUnit}) ứng với:
                  </p>

                  <div className="p-3.5 bg-white rounded-xl border border-blue-200 space-y-1.5 text-sm">
                    <div className="font-bold text-blue-900">
                      {remainderAfterDay1} {itemUnit} ứng với:
                    </div>
                    <div className="font-mono font-bold text-slate-900 flex items-center gap-1 flex-wrap">
                      <span>1</span>
                      <MathOp>−</MathOp>
                      <MathFraction num={day1Num} den={day1Den} />
                      <MathOp>=</MathOp>
                      <MathFraction num={day1Den - day1Num} den={day1Den} className="text-blue-800 font-black" />
                      <span>(tổng số {itemUnit})</span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-blue-100/70 rounded-xl border border-blue-300 text-sm font-bold text-blue-950">
                    {actorName} đã thu hoạch tất cả số {itemUnit} là:
                    <div className="text-base font-black font-mono text-blue-900 mt-1">
                      {remainderAfterDay1} : {day1Den - day1Num} × {day1Den} = {totalAmount} ({itemUnit})
                    </div>
                  </div>
                </div>
              </div>

              {/* Hộp Đáp Số Nổi Bật Chuẩn Phiếu */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl text-white flex flex-wrap items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold">
                    🎯
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold opacity-95 block">KẾT QUẢ ĐÁP SỐ CHÍNH XÁC:</span>
                    <span className="text-lg sm:text-xl font-black tracking-tight">
                      Tổng số: {totalAmount} {itemUnit}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold bg-white/15 px-3.5 py-2 rounded-xl">
                  <span>Ngày 1: {day1Amount} {itemUnit}</span>
                  <span>•</span>
                  <span>Ngày 2: {day2Amount} {itemUnit}</span>
                  <span>•</span>
                  <span>Ngày 3: {day3Final} {itemUnit}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB 2: 3 BÀI TOÁN CƠ BẢN VỀ TỈ SỐ (TRẠM 1 MATHEXPRESS) */}
      {activeTab === 'basic' && (
        <div className="space-y-6">
          {/* Sub Navigation for 3 Basic Types */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => {
                setBasicType('ratio');
                setBasicA(15);
                setBasicB(20);
              }}
              className={`p-4 rounded-2xl text-left border transition cursor-pointer flex flex-col justify-between ${
                basicType === 'ratio'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-600 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center">
                  1
                </span>
                <span className="text-xs font-black uppercase">Dạng 1: Tìm tỉ số của 2 số</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                <MathText text="Quy tắc: Muốn tìm tỉ số của a và b ta lấy a : b hoặc a/b." />
              </p>
            </button>

            <button
              onClick={() => {
                setBasicType('findFraction');
                setBasicA(2);
                setBasicB(3);
                setBasicX(15);
              }}
              className={`p-4 rounded-2xl text-left border transition cursor-pointer flex flex-col justify-between ${
                basicType === 'findFraction'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-600 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 text-xs font-black flex items-center justify-center">
                  2
                </span>
                <span className="text-xs font-black uppercase">Dạng 2: Tìm giá trị phân số của một số</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                <MathText text="Tìm a/b của X: Ta lấy X × a/b hay X chia cho b rồi nhân với a." />
              </p>
            </button>

            <button
              onClick={() => {
                setBasicType('findWhole');
                setBasicA(2);
                setBasicB(5);
                setBasicX(6);
              }}
              className={`p-4 rounded-2xl text-left border transition cursor-pointer flex flex-col justify-between ${
                basicType === 'findWhole'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-600 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">
                  3
                </span>
                <span className="text-xs font-black uppercase">Dạng 3: Tìm một số khi biết giá trị phân số</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                <MathText text="Tìm A biết a/b của A = X: Ta lấy X chia cho a rồi nhân với b." />
              </p>
            </button>
          </div>

          {/* Interactive Playground for Selected Basic Type */}
          {basicType === 'findFraction' && (
            <div className="bg-white rounded-2xl border border-purple-200 p-6 space-y-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 pb-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                    <span>DẠNG 2: TÌM GIÁ TRỊ PHÂN SỐ CỦA MỘT SỐ CHO TRƯỚC</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center flex-wrap gap-1">
                    <span>Ví dụ trong phiếu: &quot;Tìm</span>
                    <MathFraction num={basicA} den={basicB} />
                    <span>của {basicX}&quot;</span>
                  </p>
                </div>

                {/* Input Controls */}
                <div className="flex items-center gap-2 text-xs">
                  <label className="font-bold text-slate-700">Tìm</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={basicA}
                    onChange={(e) => setBasicA(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-12 px-2 py-1 border rounded-lg text-center font-bold"
                  />
                  <span>/</span>
                  <input
                    type="number"
                    min={basicA}
                    max={15}
                    value={basicB}
                    onChange={(e) => setBasicB(Math.max(basicA, parseInt(e.target.value) || 1))}
                    className="w-12 px-2 py-1 border rounded-lg text-center font-bold"
                  />
                  <label className="font-bold text-slate-700">của số</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={basicX}
                    onChange={(e) => setBasicX(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 border rounded-lg text-center font-bold text-purple-700"
                  />
                </div>
              </div>

              {/* Sơ đồ đoạn thẳng cho Dạng 2 */}
              {(() => {
                const onePartD2Frac = getExactFraction(basicX, basicB);
                const onePartD2Text = formatExactQuotientString(onePartD2Frac.num, onePartD2Frac.den);
                const resD2Frac = getExactFraction(basicX * basicA, basicB);
                const resD2Text = formatExactQuotientString(resD2Frac.num, resD2Frac.den);

                return (
                  <div className="p-5 bg-purple-50/50 rounded-2xl border border-purple-200 space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-purple-950">
                      <span>SƠ ĐỒ BIỂU DIỄN: Đoạn thẳng {basicX} chia làm {basicB} phần bằng nhau, lấy {basicA} phần</span>
                      <span className="text-purple-700">Giá trị 1 phần = {basicX} : {basicB} = {onePartD2Text}</span>
                    </div>

                    {/* Đoạn thẳng SVG */}
                    <div className="py-4">
                      <div className="h-6 w-full flex items-center relative">
                        <div className="w-1.5 h-6 bg-purple-900 rounded-sm" />
                        {Array.from({ length: basicB }).map((_, idx) => {
                          const isTaken = idx < basicA;
                          return (
                            <div
                              key={idx}
                              className={`flex-1 h-2 border-y-2 relative flex items-center justify-center ${
                                isTaken
                                  ? 'bg-purple-600 border-purple-700'
                                  : 'bg-slate-300 border-slate-400'
                              }`}
                            >
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-purple-900 rounded-xs" />
                            </div>
                          );
                        })}
                      </div>

                      {/* Ngoặc phần lấy */}
                      <div className="w-full flex mt-2">
                        <div
                          style={{ width: `${(basicA / basicB) * 100}%` }}
                          className="flex flex-col items-center"
                        >
                          <div className="w-full border-b-2 border-x-2 border-purple-600 rounded-b-xl h-3 border-dashed" />
                          <span className="text-xs font-black text-purple-800 mt-1">
                            Lấy {basicA} phần = {resD2Text}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Kết quả phép tính */}
                    <div className="p-3 bg-white rounded-xl border border-purple-200 text-xs font-bold space-y-2">
                      <div className="text-purple-900 flex items-center flex-wrap gap-1">
                        <span>Quy tắc: Muốn tìm</span>
                        <MathFraction num={basicA} den={basicB} />
                        <span>của {basicX}, ta lấy:</span>
                      </div>
                      <div className="font-mono text-sm text-slate-900 flex items-center flex-wrap gap-1">
                        <span>{basicX}</span>
                        <MathOp>×</MathOp>
                        <MathFraction num={basicA} den={basicB} />
                        <MathOp>=</MathOp>
                        <span>{basicX}</span>
                        <MathOp>:</MathOp>
                        <span>{basicB}</span>
                        <MathOp>×</MathOp>
                        <span>{basicA}</span>
                        <MathOp>=</MathOp>
                        <span className="text-purple-700 font-black">{resD2Text}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {basicType === 'findWhole' && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 space-y-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                    <span>DẠNG 3: TÌM MỘT SỐ KHI BIẾT GIÁ TRỊ PHÂN SỐ CỦA SỐ ĐÓ</span>
                  </h4>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center flex-wrap gap-1">
                    <span>Ví dụ trong phiếu: &quot;Tìm số A biết</span>
                    <MathFraction num={basicA} den={basicB} />
                    <span>của A bằng {basicX}&quot;</span>
                  </div>
                </div>

                {/* Input Controls */}
                <div className="flex items-center gap-2 text-xs">
                  <label className="font-bold text-slate-700">Biết</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={basicA}
                    onChange={(e) => setBasicA(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-12 px-2 py-1 border rounded-lg text-center font-bold"
                  />
                  <span>/</span>
                  <input
                    type="number"
                    min={basicA}
                    max={15}
                    value={basicB}
                    onChange={(e) => setBasicB(Math.max(basicA, parseInt(e.target.value) || 1))}
                    className="w-12 px-2 py-1 border rounded-lg text-center font-bold"
                  />
                  <label className="font-bold text-slate-700">của A =</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={basicX}
                    onChange={(e) => setBasicX(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 border rounded-lg text-center font-bold text-emerald-700"
                  />
                </div>
              </div>

              {/* Sơ đồ đoạn thẳng cho Dạng 3 (Giống hệt hình mẫu trang 1 MathExpress) */}
              {(() => {
                const onePartD3Frac = getExactFraction(basicX, basicA);
                const onePartD3Text = formatExactQuotientString(onePartD3Frac.num, onePartD3Frac.den);
                const resD3Frac = getExactFraction(basicX * basicB, basicA);
                const resD3Text = formatExactQuotientString(resD3Frac.num, resD3Frac.den);

                return (
                  <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-950">
                      <span>SƠ ĐỒ ĐOẠN THẲNG BIỂU DIỄN SỐ A:</span>
                      <span className="text-emerald-700">Giá trị 1 phần = {basicX} : {basicA} = {onePartD3Text}</span>
                    </div>

                    {/* Đoạn thẳng SVG */}
                    <div className="py-4">
                      <div className="text-center font-bold text-xs text-emerald-900 mb-1">
                        Số A
                      </div>
                      <div className="h-6 w-full flex items-center relative">
                        <div className="w-1.5 h-6 bg-emerald-900 rounded-sm" />
                        {Array.from({ length: basicB }).map((_, idx) => {
                          const isGiven = idx < basicA;
                          return (
                            <div
                              key={idx}
                              className={`flex-1 h-2 border-y-2 relative flex items-center justify-center ${
                                isGiven
                                  ? 'bg-emerald-600 border-emerald-700'
                                  : 'bg-slate-700 border-slate-800'
                              }`}
                            >
                              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-emerald-900 rounded-xs" />
                            </div>
                          );
                        })}
                      </div>

                      {/* Ngoặc phần đã biết = X */}
                      <div className="w-full flex mt-2">
                        <div
                          style={{ width: `${(basicA / basicB) * 100}%` }}
                          className="flex flex-col items-center"
                        >
                          <div className="w-full border-b-2 border-x-2 border-red-500 rounded-b-xl h-3 border-dashed" />
                          <span className="text-xs font-black text-red-600 mt-1">
                            {basicA} phần = {basicX}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Kết quả phép tính */}
                    <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs font-bold space-y-2">
                      <div className="text-emerald-900 flex items-center flex-wrap gap-1">
                        <span>Quy tắc: Muốn tìm số A biết</span>
                        <MathFraction num={basicA} den={basicB} />
                        <span>của số đó bằng {basicX}, ta lấy:</span>
                      </div>
                      <div className="font-mono text-sm text-slate-900 flex items-center flex-wrap gap-1">
                        <span>A</span>
                        <MathOp>=</MathOp>
                        <span>{basicX}</span>
                        <MathOp>:</MathOp>
                        <MathFraction num={basicA} den={basicB} />
                        <MathOp>=</MathOp>
                        <span>{basicX}</span>
                        <MathOp>:</MathOp>
                        <span>{basicA}</span>
                        <MathOp>×</MathOp>
                        <span>{basicB}</span>
                        <MathOp>=</MathOp>
                        <span className="text-emerald-700 font-black">{resD3Text}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {basicType === 'ratio' && (
            <div className="bg-white rounded-2xl border border-blue-200 p-6 space-y-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                    <span>DẠNG 1: TÌM TỈ SỐ CỦA HAI SỐ</span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ví dụ trong phiếu: &quot;Tìm tỉ số của số a = {basicA} và số b = {basicB}&quot;
                  </p>
                </div>

                {/* Input Controls */}
                <div className="flex items-center gap-2 text-xs">
                  <label className="font-bold text-slate-700">Số a =</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={basicA}
                    onChange={(e) => setBasicA(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 border rounded-lg text-center font-bold text-blue-700"
                  />
                  <label className="font-bold text-slate-700">Số b =</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={basicB}
                    onChange={(e) => setBasicB(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 px-2 py-1 border rounded-lg text-center font-bold text-blue-700"
                  />
                </div>
              </div>

              {/* Sơ đồ đoạn thẳng kép đối sánh */}
              <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-200 space-y-6">
                <div className="space-y-4">
                  {/* Đoạn thẳng số a */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                      <span>Số a ({basicA})</span>
                    </div>
                    <div className="h-6 w-full flex items-center">
                      <div className="w-1.5 h-6 bg-blue-900 rounded-sm" />
                      <div
                        style={{ width: `${Math.min(100, (basicA / Math.max(basicA, basicB)) * 100)}%` }}
                        className="h-2 bg-blue-600 border-y-2 border-blue-700 relative"
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-900" />
                      </div>
                    </div>
                  </div>

                  {/* Đoạn thẳng số b */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                      <span>Số b ({basicB})</span>
                    </div>
                    <div className="h-6 w-full flex items-center">
                      <div className="w-1.5 h-6 bg-blue-900 rounded-sm" />
                      <div
                        style={{ width: `${Math.min(100, (basicB / Math.max(basicA, basicB)) * 100)}%` }}
                        className="h-2 bg-indigo-600 border-y-2 border-indigo-700 relative"
                      >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-900" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-blue-200 text-xs font-bold space-y-2">
                  <div className="text-blue-900">
                    Quy tắc: Muốn tìm tỉ số của {basicA} và {basicB}, ta lấy:
                  </div>
                  <div className="font-mono text-sm text-slate-900 flex items-center flex-wrap gap-1">
                    <span>{basicA}</span>
                    <MathOp>:</MathOp>
                    <span>{basicB}</span>
                    <MathOp>=</MathOp>
                    <MathFraction num={basicA} den={basicB} className="text-blue-700 font-black text-base" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. TAB 3: ĐẠI LƯỢNG KHÔNG ĐỔI */}
      {activeTab === 'invariant' && (
        <div className="bg-white rounded-2xl border border-purple-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 pb-4">
            <div>
              <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <span>PHƯƠNG PHÁP QUY VỀ ĐẠI LƯỢNG KHÔNG ĐỔI (BÀI TOÁN TỈ SỐ NÂNG CAO)</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Bài toán Thử thách thi học sinh giỏi / Vào lớp 6 (Bài 8 & Bài Thử thách)
              </p>
            </div>

            <button
              onClick={() =>
                onSelectProblemToSolve(
                  'Đầu năm lớp 5A có số HS nam bằng 3/4 số HS nữ. Đến giữa năm có thêm 3 học sinh nam chuyển vào nên số học sinh nam lúc này bằng 9/10 số học sinh nữ. Tính tổng số học sinh lớp 5A đầu năm.',
                  'Lớp 5'
                )
              }
              className="flex items-center gap-1.5 px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Giải bài mẫu này bằng AI</span>
            </button>
          </div>

          <div className="p-5 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-4">
            <div className="p-3 bg-white rounded-xl border border-purple-200">
              <span className="text-xs font-black uppercase text-purple-900 block mb-1">
                ĐỀ BÀI MẪU (BÀI 8 - PHIẾU NÂNG CAO):
              </span>
              <div className="text-xs text-slate-800 leading-relaxed italic">
                &quot;<MathText text="Đầu năm, lớp 5A có số học sinh nam bằng 3/4 số học sinh nữ. Đến giữa năm có thêm 3 học sinh nam chuyển vào nên số học sinh nam lúc này bằng 9/10 số học sinh nữ. Tính tổng số học sinh lớp 5A lúc đầu năm." />&quot;
              </div>
            </div>

            {/* Phân tích phương pháp */}
            <div className="space-y-3">
              <h5 className="text-xs font-black text-purple-950 uppercase flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" /> BÍ QUYẾT TƯ DUY:
              </h5>
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 font-medium leading-relaxed space-y-1.5">
                <div>
                  • <strong>Nhận xét mấu chốt:</strong> Khi thêm 3 học sinh nam, <em>số học sinh nữ không thay đổi</em>.
                </div>
                <div>
                  • Do đó, ta <strong>chọn số học sinh nữ làm đơn vị quy đổi (1 đơn vị chuẩn)</strong>.
                </div>
              </div>
            </div>

            {/* Các bước giải chi tiết */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                <span className="text-sm font-black text-purple-900 block">Bước 1: Tìm phân số chênh lệch</span>
                <p className="text-xs text-slate-600">
                  Phân số chỉ 3 HS nam thêm vào so với số HS nữ:
                </p>
                <div className="font-mono text-xs font-black text-purple-700 flex items-center flex-wrap gap-1">
                  <MathFraction num="9" den="10" />
                  <MathOp>−</MathOp>
                  <MathFraction num="3" den="4" />
                  <MathOp>=</MathOp>
                  <MathFraction num="3" den="20" />
                  <span>(số HS nữ)</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                <span className="text-xs font-black text-purple-900 block">Bước 2: Tính số HS nữ</span>
                <p className="text-xs text-slate-600">
                  Số HS nữ (đại lượng không đổi):
                </p>
                <div className="font-mono text-xs font-black text-purple-700">
                  3 : 3 × 20 = 20 (học sinh)
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-1">
                <span className="text-xs font-black text-purple-900 block">Bước 3: Tính số HS nam & Tổng</span>
                <p className="text-xs text-slate-600">
                  Nam: 20 : 4 × 3 = 15. Tổng đầu năm:
                </p>
                <div className="font-mono text-xs font-black text-purple-700">
                  20 + 15 = 35 (học sinh)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
