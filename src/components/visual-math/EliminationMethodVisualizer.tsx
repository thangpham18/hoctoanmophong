import React, { useState } from 'react';
import {
  Scale,
  BookOpen,
  Brain,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Layers,
  ShoppingBag,
  RefreshCw,
  MinusCircle,
  Equal,
  Zap,
  HelpCircle,
  Scissors,
  Award,
  ListOrdered,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface EliminationMethodVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

interface PracticeProblem {
  id: number;
  title: string;
  type: 'same' | 'scale' | 'subst' | 'cyclic' | 'abstract';
  description: string;
  item1Name: string;
  item1Unit: string;
  item2Name: string;
  item2Unit: string;
  a1: number;
  b1: number;
  cost1: number;
  a2: number;
  b2: number;
  cost2: number;
  // Cho dạng thay thế hoặc đặc biệt
  priceDiff?: number; // item1 - item2
  unitName?: string;
}

const PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    id: 1,
    title: 'Bài 1: Mua Bút và Vở (Đã cùng hệ số bút)',
    type: 'same',
    description: 'Mua 3 cái bút và 5 quyển vở cùng loại hết 110.000 đồng. Nếu mua 3 cái bút và 8 quyển vở cùng loại đó thì hết 140.000 đồng. Tính giá tiền mỗi quyển vở và mỗi cái bút loại đó.',
    item1Name: 'cái bút',
    item1Unit: 'cái',
    item2Name: 'quyển vở',
    item2Unit: 'quyển',
    a1: 3,
    b1: 5,
    cost1: 110000,
    a2: 3,
    b2: 8,
    cost2: 140000,
    unitName: 'đồng',
  },
  {
    id: 2,
    title: 'Bài 2: Mua Vở và Sách (Quy đồng hệ số vở)',
    type: 'scale',
    description: 'Minh mua 5 quyển vở và 8 quyển sách hết 210.000 đồng. Tâm mua 3 quyển sách và 10 quyển vở loại đó hết 160.000 đồng. Tính giá tiền mỗi loại.',
    item1Name: 'quyển vở',
    item1Unit: 'quyển',
    item2Name: 'quyển sách',
    item2Unit: 'quyển',
    a1: 5,
    b1: 8,
    cost1: 210000,
    a2: 10,
    b2: 3,
    cost2: 160000,
    unitName: 'đồng',
  },
  {
    id: 3,
    title: 'Bài 3: Vải hoa và Vải xanh (Quy đồng cả hai vế)',
    type: 'scale',
    description: 'Mua 3 m vải hoa và 7 m vải xanh hết 370.000 đồng. Mua 4 m vải hoa và 5 m vải xanh phải trả 320.000 đồng. Tính giá tiền 1m vải mỗi loại.',
    item1Name: 'm vải hoa',
    item1Unit: 'm',
    item2Name: 'm vải xanh',
    item2Unit: 'm',
    a1: 3,
    b1: 7,
    cost1: 370000,
    a2: 4,
    b2: 5,
    cost2: 320000,
    unitName: 'đồng',
  },
  {
    id: 4,
    title: 'Bài 4: Mua Cây phượng và Cây bàng',
    type: 'scale',
    description: 'Lần thứ nhất thầy mua 10 cây phượng và 8 cây bàng hết 640.000 đồng. Lần thứ hai mua 7 cây phượng và 4 cây bàng hết 400.000 đồng. Tính giá tiền mỗi cây phượng và mỗi cây bàng.',
    item1Name: 'cây bàng',
    item1Unit: 'cây',
    item2Name: 'cây phượng',
    item2Unit: 'cây',
    a1: 8,
    b1: 10,
    cost1: 640000,
    a2: 4,
    b2: 7,
    cost2: 400000,
    unitName: 'đồng',
  },
  {
    id: 5,
    title: 'Bài 5: Lọ mực đỏ và Lọ mực xanh',
    type: 'scale',
    description: 'Mua 3 lọ mực đỏ và 2 lọ mực xanh giá 230.000 đồng. Mua 2 lọ mực đỏ và 3 lọ mực xanh giá 220.000 đồng. Tìm giá tiền một lọ mỗi loại.',
    item1Name: 'lọ mực đỏ',
    item1Unit: 'lọ',
    item2Name: 'lọ mực xanh',
    item2Unit: 'lọ',
    a1: 3,
    b1: 2,
    cost1: 230000,
    a2: 2,
    b2: 3,
    cost2: 220000,
    unitName: 'đồng',
  },
  {
    id: 6,
    title: 'Bài 6: Nước mắm loại I và loại II',
    type: 'scale',
    description: '5 lít nước mắm loại I và 4 lít nước mắm loại II giá tất cả là 184.000 đồng. Nếu mua 10 lít nước mắm loại I và 12 lít nước mắm loại II phải trả 432.000 đồng. Tìm giá 1 lít nước mắm mỗi loại.',
    item1Name: 'lít mắm loại I',
    item1Unit: 'lít',
    item2Name: 'lít mắm loại II',
    item2Unit: 'lít',
    a1: 5,
    b1: 4,
    cost1: 184000,
    a2: 10,
    b2: 12,
    cost2: 432000,
    unitName: 'đồng',
  },
  {
    id: 7,
    title: 'Bài 7: Mua Táo và Cam (Biết tổng và hiệu)',
    type: 'subst',
    description: 'Mua 5 kg táo và 6 kg cam hết 1.420.000 đồng. Giá tiền 1 kg táo hơn giá tiền 1 kg cam là 20.000 đồng. Tính giá tiền 1 kg táo, 1 kg cam.',
    item1Name: 'kg táo',
    item1Unit: 'kg',
    item2Name: 'kg cam',
    item2Unit: 'kg',
    a1: 5,
    b1: 6,
    cost1: 1420000,
    a2: 0,
    b2: 0,
    cost2: 0,
    priceDiff: 20000, // 1kg táo - 1kg cam = 20.000đ
    unitName: 'đồng',
  },
  {
    id: 8,
    title: 'Bài 8: Mua nhãn vở (Tổng xoay vòng 3 bạn)',
    type: 'cyclic',
    description: 'Ba bạn Hà, Nam, Ninh mua nhãn vở. Biết Hà và Nam mua 27 cái, Nam và Ninh mua 30 cái, Ninh và Hà mua 33 cái. Hỏi mỗi người mua bao nhiêu nhãn vở?',
    item1Name: 'Hà',
    item1Unit: 'cái',
    item2Name: 'Nam',
    item2Unit: 'cái',
    a1: 1,
    b1: 1,
    cost1: 27,
    a2: 1,
    b2: 1,
    cost2: 30,
    unitName: 'cái',
  },
  {
    id: 9,
    title: 'Bài 9: Trứng gà và Trứng vịt',
    type: 'scale',
    description: '5 quả trứng gà và 3 quả trứng vịt giá 51.000 đồng. Biết giá tiền 5 quả trứng gà đắt hơn 2 quả trứng vịt là 16.000 đồng. Tìm giá tiền một quả trứng mỗi loại.',
    item1Name: 'quả trứng gà',
    item1Unit: 'quả',
    item2Name: 'quả trứng vịt',
    item2Unit: 'quả',
    a1: 5,
    b1: 3,
    cost1: 51000,
    a2: 5,
    b2: -2,
    cost2: 16000,
    unitName: 'đồng',
  },
  {
    id: 10,
    title: 'Bài 10: Tìm hai số A và B',
    type: 'scale',
    description: 'Tổng của 2 số A và B là 39. Nếu gấp số A lên 3 lần và số B lên 4 lần thì tổng của hai số mới là 132. Tìm số A, số B.',
    item1Name: 'Số A',
    item1Unit: 'phần',
    item2Name: 'Số B',
    item2Unit: 'phần',
    a1: 1,
    b1: 1,
    cost1: 39,
    a2: 3,
    b2: 4,
    cost2: 132,
    unitName: '',
  },
];

// Hàm tìm ước chung lớn nhất
const gcd = (a: number, b: number): number => {
  return b === 0 ? a : gcd(b, a % b);
};

// Hàm tìm bội chung nhỏ nhất
const lcm = (a: number, b: number): number => {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
};

export const EliminationMethodVisualizer: React.FC<EliminationMethodVisualizerProps> = ({
  onSelectProblemToSolve,
}) => {
  // Main Tab
  const [activeTab, setActiveTab] = useState<'sample1' | 'sample2' | 'sample3' | 'custom' | 'practice'>('sample1');

  // Interactive step for demonstration:
  // 1: Quan sát 2 trường hợp
  // 2: Cân bằng hệ số (nếu cần)
  // 3: Khử (Trừ triệt tiêu)
  // 4: Kết quả
  const [activeStep, setActiveStep] = useState<number>(1);

  // Custom problem parameters
  const [item1Name, setItem1Name] = useState<string>('chiếc bút xanh');
  const [item1Unit, setItem1Unit] = useState<string>('chiếc');
  const [item2Name, setItem2Name] = useState<string>('chiếc bút đen');
  const [item2Unit, setItem2Unit] = useState<string>('chiếc');

  // Case 1: a1 * item1 + b1 * item2 = cost1
  const [a1, setA1] = useState<number>(4);
  const [b1, setB1] = useState<number>(7);
  const [cost1, setCost1] = useState<number>(47000);

  // Case 2: a2 * item1 + b2 * item2 = cost2
  const [a2, setA2] = useState<number>(4);
  const [b2, setB2] = useState<number>(4);
  const [cost2, setCost2] = useState<number>(32000);

  // Unit of money/count
  const [currencyUnit, setCurrencyUnit] = useState<string>('đồng');

  // Cho Dạng 3: Thay thế tương đương (Cam & Quýt)
  const [substItem1, setSubstItem1] = useState<string>('kg quýt');
  const [substItem2, setSubstItem2] = useState<string>('kg cam');
  const [substCount1, setSubstCount1] = useState<number>(4);
  const [substCount2, setSubstCount2] = useState<number>(7);
  const [substTotalCost, setSubstTotalCost] = useState<number>(140000);
  const [substDiff, setSubstDiff] = useState<number>(2000); // 1kg quýt - 1kg cam = 2.000đ

  // Load Preset
  const loadPreset = (presetType: 'sample1' | 'sample2' | 'sample3') => {
    setActiveTab(presetType);
    setActiveStep(1);
    if (presetType === 'sample1') {
      setItem1Name('chiếc bút xanh');
      setItem1Unit('chiếc');
      setItem2Name('chiếc bút đen');
      setItem2Unit('chiếc');
      setA1(4);
      setB1(7);
      setCost1(47000);
      setA2(4);
      setB2(4);
      setCost2(32000);
      setCurrencyUnit('đồng');
    } else if (presetType === 'sample2') {
      setItem1Name('kg cám ngô');
      setItem1Unit('kg');
      setItem2Name('kg cám gạo');
      setItem2Unit('kg');
      setA1(3);
      setB1(5);
      setCost1(132000);
      setA2(6);
      setB2(7);
      setCost2(210000);
      setCurrencyUnit('đồng');
    } else if (presetType === 'sample3') {
      setSubstItem1('kg quýt');
      setSubstItem2('kg cam');
      setSubstCount1(4);
      setSubstCount2(7);
      setSubstTotalCost(140000);
      setSubstDiff(2000);
    }
  };

  const loadPractice = (prob: PracticeProblem) => {
    if (prob.type === 'subst' && prob.priceDiff) {
      setActiveTab('sample3');
      setSubstItem1(prob.item1Name);
      setSubstItem2(prob.item2Name);
      setSubstCount1(prob.a1);
      setSubstCount2(prob.b1);
      setSubstTotalCost(prob.cost1);
      setSubstDiff(prob.priceDiff);
      setActiveStep(1);
    } else {
      setActiveTab('custom');
      setItem1Name(prob.item1Name);
      setItem1Unit(prob.item1Unit);
      setItem2Name(prob.item2Name);
      setItem2Unit(prob.item2Unit);
      setA1(prob.a1);
      setB1(prob.b1);
      setCost1(prob.cost1);
      setA2(prob.a2);
      setB2(prob.b2);
      setCost2(prob.cost2);
      setCurrencyUnit(prob.unitName || 'đồng');
      setActiveStep(1);
    }
  };

  // Math solving logic for Standard Elimination (a1*x + b1*y = c1 and a2*x + b2*y = c2)
  // Muốn khử item 1: Tìm bội chung nhỏ nhất của a1 và a2
  const lcmA = a1 > 0 && a2 > 0 ? lcm(a1, a2) : 1;
  const mul1 = a1 > 0 ? lcmA / a1 : 1;
  const mul2 = a2 > 0 ? lcmA / a2 : 1;

  // Hệ số sau khi nhân
  const scaledA1 = a1 * mul1;
  const scaledB1 = b1 * mul1;
  const scaledCost1 = cost1 * mul1;

  const scaledA2 = a2 * mul2;
  const scaledB2 = b2 * mul2;
  const scaledCost2 = cost2 * mul2;

  // Hiệu vế với vế (sau khi khử Item 1)
  const diffB = scaledB1 - scaledB2;
  const diffCost = scaledCost1 - scaledCost2;

  // Giá 1 đơn vị của Item 2
  const priceItem2 = diffB !== 0 ? Math.round(diffCost / diffB) : 0;
  // Giá 1 đơn vị của Item 1
  const priceItem1 = a1 !== 0 ? Math.round((cost1 - b1 * priceItem2) / a1) : 0;

  // Dạng 3 (Thay thế tương đương: e.g. 4 quýt + 7 cam = 140k, 1 quýt - 1 cam = 2k)
  // Đổi substCount2 (7) cam thành 7 quýt: Cần bù thêm substCount2 * substDiff = 7 * 2k = 14k
  const substAddedCost = substCount2 * substDiff;
  const substNewTotal = substTotalCost + substAddedCost;
  const substTotalItem1 = substCount1 + substCount2;
  const substPriceItem1 = substTotalItem1 > 0 ? Math.round(substNewTotal / substTotalItem1) : 0;
  const substPriceItem2 = substPriceItem1 - substDiff;

  return (
    <div className="space-y-6">
      {/* 1. Header & Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-indigo-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black uppercase tracking-wider border border-indigo-300">
              Toán Lớp 5 & Ôn Thi Vào Lớp 6
            </span>
            <span className="text-xs text-slate-500 font-medium">Chuyên đề Toán Chuyên & HSG</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Scale className="w-6 h-6 text-indigo-600" />
            <span>GIẢI BÀI TOÁN BẰNG PHƯƠNG PHÁP "KHỬ"</span>
          </h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-2xs gap-1">
          <button
            onClick={() => loadPreset('sample1')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sample1'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Equal className="w-3.5 h-3.5" />
            <span>Dạng 1: Đã cùng hệ số</span>
          </button>
          <button
            onClick={() => loadPreset('sample2')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sample2'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Dạng 2: Quy đồng hệ số rồi khử</span>
          </button>
          <button
            onClick={() => loadPreset('sample3')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sample3'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Dạng 3: Tổng - Hiệu (Khử thế)</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('practice');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'practice'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>10 Bài Luyện Tập (Trang 2)</span>
          </button>
        </div>
      </div>

      {/* 2. KHUNG ĐỊNH NGHĨA & BẢN CHẤT CỦA PHƯƠNG PHÁP KHỬ */}
      <div className="bg-gradient-to-r from-indigo-50/90 via-sky-50/80 to-indigo-50/90 rounded-2xl p-4.5 border-2 border-indigo-300 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-indigo-950 font-black text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span>BẢN CHẤT CỐT LÕI CỦA PHƯƠNG PHÁP KHỬ</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/95 p-3 rounded-xl border border-indigo-200 space-y-1 shadow-2xs">
            <span className="font-bold text-indigo-900 block flex items-center gap-1">
              <MinusCircle className="w-3.5 h-3.5 text-rose-600" /> ① Khái niệm "Khử":
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              "Khử" là làm <strong>biến mất 1 hoặc nhiều đại lượng</strong> chưa biết, rút bài toán từ nhiều ẩn về <strong>chỉ còn 1 đại lượng duy nhất</strong> để dễ dàng tính toán!
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-indigo-200 space-y-1 shadow-2xs">
            <span className="font-bold text-indigo-900 block flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-600" /> ② Kỹ thuật Cân Bằng Hệ Số:
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Nếu số lượng đại lượng muốn khử chưa bằng nhau ở 2 trường hợp, ta <strong>nhân cả hai vế</strong> với một số thích hợp (bội chung nhỏ nhất) để số lượng trở nên bằng nhau.
            </p>
          </div>

          <div className="bg-white/95 p-3 rounded-xl border border-indigo-200 space-y-1 shadow-2xs">
            <span className="font-bold text-indigo-900 block flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> ③ Trừ vế với vế & Thay thế:
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Lấy trường hợp lớn trừ trường hợp bé: đại lượng đã cân bằng sẽ <strong>triệt tiêu bằng 0</strong>. Phần chênh lệch tiền tương ứng với phần chênh lệch đại lượng còn lại.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. DẠNG 1 & DẠNG 2 & CUSTOM: KHỬ ĐẠI LƯỢNG TRỪ VẾ VỚI VẾ                  */}
      {/* ========================================================================= */}
      {activeTab !== 'sample3' && activeTab !== 'practice' && (
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-indigo-600" />
                <span>
                  {activeTab === 'sample1' && 'Bài toán 1 mẫu: 4 bút xanh + 7 bút đen = 47.000đ; 4 bút xanh + 4 bút đen = 32.000đ'}
                  {activeTab === 'sample2' && 'Bài toán 2 mẫu: 3 kg ngô + 5 kg gạo = 132.000đ; 6 kg ngô + 7 kg gạo = 210.000đ'}
                  {activeTab === 'custom' && 'Tự do tùy chỉnh số liệu bài toán:'}
                </span>
              </span>

              {/* Step indicator buttons */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setActiveStep(1)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    activeStep === 1 ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  1. Quan sát đề
                </button>
                {mul1 > 1 || mul2 > 1 ? (
                  <button
                    onClick={() => setActiveStep(2)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      activeStep === 2 ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    2. Cân bằng hệ số (×{mul1 > 1 ? mul1 : mul2})
                  </button>
                ) : null}
                <button
                  onClick={() => setActiveStep(3)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    activeStep === 3 ? 'bg-rose-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  3. Thực hiện KHỬ
                </button>
                <button
                  onClick={() => setActiveStep(4)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    activeStep === 4 ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  4. Kết quả & Thử lại
                </button>
              </div>
            </div>

            {/* Inputs for 2 cases */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Case 1 */}
              <div className="bg-white p-3.5 rounded-xl border-2 border-indigo-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-indigo-950">
                  <span className="flex items-center gap-1">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white inline-flex items-center justify-center text-xs">
                      1
                    </span>
                    Trường hợp (1):
                  </span>
                  <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {cost1.toLocaleString('vi-VN')} {currencyUnit}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Số lượng {item1Name}:</label>
                    <input
                      type="number"
                      min="1"
                      value={a1}
                      onChange={(e) => setA1(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-indigo-50/50 border border-indigo-300 rounded-lg text-indigo-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Số lượng {item2Name}:</label>
                    <input
                      type="number"
                      min="0"
                      value={b1}
                      onChange={(e) => setB1(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-indigo-50/50 border border-indigo-300 rounded-lg text-indigo-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Tổng tiền ({currencyUnit}):</label>
                    <input
                      type="number"
                      step="1000"
                      value={cost1}
                      onChange={(e) => setCost1(Number(e.target.value) || 0)}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-indigo-50/50 border border-indigo-300 rounded-lg text-indigo-900"
                    />
                  </div>
                </div>
              </div>

              {/* Case 2 */}
              <div className="bg-white p-3.5 rounded-xl border-2 border-sky-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-sky-950">
                  <span className="flex items-center gap-1">
                    <span className="w-5 h-5 rounded-full bg-sky-600 text-white inline-flex items-center justify-center text-xs">
                      2
                    </span>
                    Trường hợp (2):
                  </span>
                  <span className="font-mono text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                    {cost2.toLocaleString('vi-VN')} {currencyUnit}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Số lượng {item1Name}:</label>
                    <input
                      type="number"
                      min="1"
                      value={a2}
                      onChange={(e) => setA2(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-sky-50/50 border border-sky-300 rounded-lg text-sky-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Số lượng {item2Name}:</label>
                    <input
                      type="number"
                      min="0"
                      value={b2}
                      onChange={(e) => setB2(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-sky-50/50 border border-sky-300 rounded-lg text-sky-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-bold block">Tổng tiền ({currencyUnit}):</label>
                    <input
                      type="number"
                      step="1000"
                      value={cost2}
                      onChange={(e) => setCost2(Number(e.target.value) || 0)}
                      className="w-full px-2 py-1 text-center font-mono font-bold bg-sky-50/50 border border-sky-300 rounded-lg text-sky-900"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ TRỰC QUAN ĐỐI SÁNH CÂN BẰNG & KHỬ (VISUAL SCALE & STRIPES) */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-6 rounded-3xl text-white shadow-xl space-y-6 border-2 border-indigo-500/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
                  MÔ PHỎNG CÂN ĐỐI SÁNH: QUY TRÌNH "KHỬ" {item1Name.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Trạng thái:</span>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30">
                  {activeStep === 1 && 'Bước 1: Quan sát 2 biểu thức'}
                  {activeStep === 2 && `Bước 2: Cân bằng cùng ${scaledA1} ${item1Unit} ${item1Name}`}
                  {activeStep === 3 && 'Bước 3: Trừ vế với vế để KHỬ'}
                  {activeStep === 4 && 'Bước 4: Hoàn thành tìm 2 đại lượng'}
                </span>
              </div>
            </div>

            {/* Giỏ hàng 1 & 2 */}
            <div className="space-y-4">
              {/* Row 1 */}
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-indigo-400/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {activeStep >= 2 && mul1 > 1 ? '(3)' : '(1)'}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      {/* Item 1 block */}
                      <span
                        className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all duration-300 ${
                          activeStep >= 3
                            ? 'bg-rose-950/60 border-rose-500/50 text-rose-300 line-through opacity-60'
                            : 'bg-indigo-900/60 border-indigo-400 text-indigo-200'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4 text-indigo-400" />
                        <span>
                          {activeStep >= 2 ? scaledA1 : a1} {item1Name}
                        </span>
                        {activeStep >= 3 && <span className="text-xs no-underline text-rose-400 font-bold">(ĐÃ KHỬ)</span>}
                      </span>

                      <span className="text-slate-400 font-black">+</span>

                      {/* Item 2 block */}
                      <span
                        className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all duration-300 ${
                          activeStep >= 3
                            ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/50'
                            : 'bg-sky-900/60 border-sky-400 text-sky-200'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4 text-sky-400" />
                        <span>
                          {activeStep >= 2 ? scaledB1 : b1} {item2Name}
                        </span>
                      </span>
                    </div>

                    {activeStep >= 2 && mul1 > 1 && (
                      <p className="text-xs text-amber-300 italic">
                        * Nhân hai vế của (1) với {mul1} để có {scaledA1} {item1Name}.
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-400 block font-medium">Tổng số tiền:</span>
                  <span className="text-lg font-black font-mono text-amber-300">
                    {(activeStep >= 2 ? scaledCost1 : cost1).toLocaleString('vi-VN')} {currencyUnit}
                  </span>
                </div>
              </div>

              {/* Row 2 */}
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-sky-400/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-sky-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {activeStep >= 2 && mul2 > 1 ? '(4)' : '(2)'}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      {/* Item 1 block */}
                      <span
                        className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all duration-300 ${
                          activeStep >= 3
                            ? 'bg-rose-950/60 border-rose-500/50 text-rose-300 line-through opacity-60'
                            : 'bg-indigo-900/60 border-indigo-400 text-indigo-200'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4 text-indigo-400" />
                        <span>
                          {activeStep >= 2 ? scaledA2 : a2} {item1Name}
                        </span>
                        {activeStep >= 3 && <span className="text-xs no-underline text-rose-400 font-bold">(ĐÃ KHỬ)</span>}
                      </span>

                      <span className="text-slate-400 font-black">+</span>

                      {/* Item 2 block */}
                      <span className="px-3 py-1.5 rounded-xl border bg-sky-900/60 border-sky-400 text-sky-200 flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-sky-400" />
                        <span>
                          {activeStep >= 2 ? scaledB2 : b2} {item2Name}
                        </span>
                      </span>
                    </div>

                    {activeStep >= 2 && mul2 > 1 && (
                      <p className="text-xs text-amber-300 italic">
                        * Nhân hai vế của (2) với {mul2} để có {scaledA2} {item1Name}.
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs text-slate-400 block font-medium">Tổng số tiền:</span>
                  <span className="text-lg font-black font-mono text-sky-300">
                    {(activeStep >= 2 ? scaledCost2 : cost2).toLocaleString('vi-VN')} {currencyUnit}
                  </span>
                </div>
              </div>

              {/* Row 3: Phép Trừ Khử Triệt Tiêu (Hiển thị khi step >= 3) */}
              {activeStep >= 3 && (
                <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 p-4.5 rounded-2xl border-2 border-emerald-500 space-y-3 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/30 pb-2.5">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Scissors className="w-4 h-4" /> KẾT QUẢ SAU PHÉP TRỪ VẾ VỚI VẾ:
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-900/60 px-2.5 py-0.5 rounded-full">
                      ({scaledA1} − {scaledA2}) {item1Name} = 0 (ĐÃ BỊ KHỬ)
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-300">
                        Chênh lệch số {item2Name}: <strong>{scaledB1} − {scaledB2} = {diffB} ({item2Unit})</strong>
                      </p>
                      <p className="text-xs text-slate-300">
                        Chênh lệch số tiền: <strong>{scaledCost1.toLocaleString('vi-VN')} − {scaledCost2.toLocaleString('vi-VN')} = {diffCost.toLocaleString('vi-VN')} ({currencyUnit})</strong>
                      </p>
                      <div className="text-base font-black text-emerald-300 pt-1">
                        Giá tiền 1 {item2Name} là: {diffCost.toLocaleString('vi-VN')} : {diffB} ={' '}
                        <span className="underline decoration-emerald-400 decoration-2">
                          {priceItem2.toLocaleString('vi-VN')} {currencyUnit}
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-800/90 p-3 rounded-xl border border-indigo-400/40 text-xs space-y-1 shrink-0">
                      <span className="text-indigo-300 font-bold block">Thay vào để tìm {item1Name}:</span>
                      <p className="text-slate-300">
                        {a1} {item1Name} = {cost1.toLocaleString('vi-VN')} − ({b1} × {priceItem2.toLocaleString('vi-VN')}) = {(cost1 - b1 * priceItem2).toLocaleString('vi-VN')}
                      </p>
                      <p className="font-bold text-yellow-300">
                        ⟹ Giá tiền 1 {item1Name} = {priceItem1.toLocaleString('vi-VN')} {currencyUnit}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Step Navigation Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="text-xs text-slate-400">
                {activeStep < 4 ? `Bước tiếp theo: bấm bước ${activeStep + 1} ở trên để xem diễn tiến tiếp theo` : 'Đã hoàn thành giải bài toán!'}
              </div>

              <div className="flex items-center gap-2">
                {activeStep > 1 && (
                  <button
                    onClick={() => setActiveStep((s) => s - 1)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition cursor-pointer"
                  >
                    Quay lại
                  </button>
                )}
                {activeStep < 4 && (
                  <button
                    onClick={() => setActiveStep((s) => s + 1)}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Xem tiếp bước {activeStep + 1}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* BÀI GIẢI CHI TIẾT THEO CHUẨN TÀI LIỆU CHUYÊN ĐỀ TOÁN 5 */}
          <div className="bg-white p-5 rounded-2xl border-2 border-indigo-200 shadow-sm space-y-4 text-xs text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
              <h4 className="font-black text-indigo-950 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>BÀI GIẢI CHI TIẾT (CHUẨN TRÌNH BÀY SƯ PHẠM TIỂU HỌC):</span>
              </h4>
              <span className="font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                Phương pháp Khử
              </span>
            </div>

            {/* Bài giải */}
            <div className="space-y-3 text-slate-800 font-sans leading-relaxed">
              <p className="font-bold text-slate-900">Ta có:</p>
              <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-200 space-y-1 font-mono text-indigo-950">
                <p>
                  {a1} {item1Name} + {b1} {item2Name} = {cost1.toLocaleString('vi-VN')} {currencyUnit} (1)
                </p>
                <p>
                  {a2} {item1Name} + {b2} {item2Name} = {cost2.toLocaleString('vi-VN')} {currencyUnit} (2)
                </p>
              </div>

              {/* Lập luận nhân nếu cần */}
              {mul1 > 1 || mul2 > 1 ? (
                <div className="space-y-1">
                  <p className="text-slate-700">
                    Để cùng có <strong>{scaledA1} {item1Name}</strong>, ta{' '}
                    {mul1 > 1 ? `nhân cả hai vế của (1) với ${mul1}` : ''}
                    {mul1 > 1 && mul2 > 1 ? ' và ' : ''}
                    {mul2 > 1 ? `nhân cả hai vế của (2) với ${mul2}` : ''} ta được:
                  </p>
                  <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200 space-y-1 font-mono text-amber-950">
                    <p>
                      {scaledA1} {item1Name} + {scaledB1} {item2Name} = {scaledCost1.toLocaleString('vi-VN')} {currencyUnit} (3)
                    </p>
                    {mul2 > 1 && (
                      <p>
                        {scaledA2} {item1Name} + {scaledB2} {item2Name} = {scaledCost2.toLocaleString('vi-VN')} {currencyUnit} (4)
                      </p>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Trừ vế với vế */}
              <div className="space-y-1">
                <p className="text-slate-700">
                  Trừ vế với vế của {mul1 > 1 ? '(3)' : '(1)'} cho {mul2 > 1 ? '(4)' : '(2)'} ta được:
                </p>
                <p className="ml-4 font-mono font-bold text-rose-900">
                  {diffB} {item2Name} = {diffCost.toLocaleString('vi-VN')} {currencyUnit}
                </p>
              </div>

              {/* Tính toán */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <p>
                  Giá tiền 1 {item2Name} là:
                  <br />
                  <strong className="font-mono text-sm text-emerald-800 ml-4">
                    {diffCost.toLocaleString('vi-VN')} : {diffB} = {priceItem2.toLocaleString('vi-VN')} ({currencyUnit})
                  </strong>
                </p>

                <p>
                  Số tiền mua {b1} {item2Name} là:
                  <br />
                  <strong className="font-mono text-sm text-slate-800 ml-4">
                    {priceItem2.toLocaleString('vi-VN')} × {b1} = {(priceItem2 * b1).toLocaleString('vi-VN')} ({currencyUnit})
                  </strong>
                </p>

                <p>
                  Số tiền mua {a1} {item1Name} là:
                  <br />
                  <strong className="font-mono text-sm text-slate-800 ml-4">
                    {cost1.toLocaleString('vi-VN')} − {(priceItem2 * b1).toLocaleString('vi-VN')} = {(cost1 - priceItem2 * b1).toLocaleString('vi-VN')} ({currencyUnit})
                  </strong>
                </p>

                <p>
                  Giá tiền 1 {item1Name} là:
                  <br />
                  <strong className="font-mono text-sm text-indigo-800 ml-4">
                    {(cost1 - priceItem2 * b1).toLocaleString('vi-VN')} : {a1} = {priceItem1.toLocaleString('vi-VN')} ({currencyUnit})
                  </strong>
                </p>
              </div>

              {/* Đáp số */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-bold text-sm">
                <span className="text-slate-500 italic text-xs">
                  * Thử lại: {a1} × {priceItem1.toLocaleString('vi-VN')} + {b1} × {priceItem2.toLocaleString('vi-VN')} = {cost1.toLocaleString('vi-VN')} {currencyUnit} (Đúng).
                </span>
                <span className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-3 py-1.5 rounded-xl">
                  Đáp số: 1 {item1Name}: <strong>{priceItem1.toLocaleString('vi-VN')} {currencyUnit}</strong>; 1 {item2Name}: <strong>{priceItem2.toLocaleString('vi-VN')} {currencyUnit}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DẠNG 3: BIẾT ĐƯỢC TỔNG VÀ HIỆU (KHỬ THẾ TƯƠNG ĐƯƠNG - BÀI TOÁN 3)       */}
      {/* ========================================================================= */}
      {activeTab === 'sample3' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-indigo-600" />
                <span>Bài toán 3 (Trang 1 & 2): Mua 4 kg quýt + 7 kg cam = 140.000 đồng; 1 kg quýt đắt hơn 1 kg cam 2.000 đồng</span>
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold">
                Phương pháp: Đổi tương đương (Khử thế)
              </span>
            </div>

            {/* Inputs for Dạng 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-950 block">Số lượng {substItem1}:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={substCount1}
                    onChange={(e) => setSubstCount1(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2 py-1 text-center font-mono font-bold bg-indigo-50 border border-indigo-300 rounded-lg text-indigo-900"
                  />
                  <span className="text-xs font-bold text-indigo-800 shrink-0">kg</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-950 block">Số lượng {substItem2}:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={substCount2}
                    onChange={(e) => setSubstCount2(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-2 py-1 text-center font-mono font-bold bg-amber-50 border border-amber-300 rounded-lg text-amber-900"
                  />
                  <span className="text-xs font-bold text-amber-800 shrink-0">kg</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-sky-200 space-y-1">
                <label className="text-xs font-bold text-sky-950 block">Tổng tiền mua 2 loại:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="1000"
                    value={substTotalCost}
                    onChange={(e) => setSubstTotalCost(Number(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-center font-mono font-bold bg-sky-50 border border-sky-300 rounded-lg text-sky-900"
                  />
                  <span className="text-xs font-bold text-sky-800 shrink-0">đồng</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-1">
                <label className="text-xs font-bold text-rose-950 block">1kg {substItem1} hơn 1kg {substItem2}:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="1000"
                    value={substDiff}
                    onChange={(e) => setSubstDiff(Number(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-center font-mono font-bold bg-rose-50 border border-rose-300 rounded-lg text-rose-900"
                  />
                  <span className="text-xs font-bold text-rose-800 shrink-0">đồng</span>
                </div>
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ ĐỔI HÀNG TƯƠNG ĐƯƠNG (SVG & BÙ TIỀN) */}
          <div className="bg-gradient-to-br from-slate-900 via-stone-900 to-indigo-950 p-6 rounded-3xl text-white shadow-xl space-y-5 border-2 border-amber-400/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                  MÔ PHỎNG ĐỔI HÀNG: ĐỔI TOÀN BỘ {substCount2} KG {substItem2.toUpperCase()} THÀNH {substCount2} KG {substItem1.toUpperCase()}
                </span>
              </div>
              <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                Cần trả thêm: {substCount2} × {substDiff.toLocaleString('vi-VN')} = {substAddedCost.toLocaleString('vi-VN')} đ
              </div>
            </div>

            {/* Visual Transformation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Ban đầu */}
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-indigo-400/30 space-y-2">
                <span className="text-xs font-bold text-indigo-300 block">① Giỏ hàng ban đầu:</span>
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  <span className="px-3 py-1.5 rounded-xl bg-indigo-900/60 border border-indigo-400 text-indigo-200">
                    {substCount1} kg {substItem1}
                  </span>
                  <span className="text-slate-400">+</span>
                  <span className="px-3 py-1.5 rounded-xl bg-amber-900/60 border border-amber-400 text-amber-200">
                    {substCount2} kg {substItem2}
                  </span>
                </div>
                <div className="text-right pt-2 border-t border-white/10">
                  <span className="text-xs text-slate-400">Tổng số tiền: </span>
                  <span className="font-mono font-bold text-amber-300 text-base">
                    {substTotalCost.toLocaleString('vi-VN')} đồng
                  </span>
                </div>
              </div>

              {/* Sau khi đổi cam thành quýt */}
              <div className="bg-slate-800/80 p-4 rounded-2xl border-2 border-emerald-400/50 space-y-2">
                <span className="text-xs font-bold text-emerald-300 block">② Giỏ hàng sau khi đổi {substCount2} kg {substItem2} thành {substItem1}:</span>
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  <span className="px-3 py-1.5 rounded-xl bg-indigo-900/60 border border-indigo-400 text-indigo-200">
                    {substCount1} kg {substItem1}
                  </span>
                  <span className="text-slate-400">+</span>
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-900/70 border border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/40">
                    {substCount2} kg {substItem1} (đổi từ cam)
                  </span>
                </div>
                <div className="text-right pt-2 border-t border-white/10">
                  <span className="text-xs text-slate-400">Tổng tiền mới (+ {substAddedCost.toLocaleString('vi-VN')} đ): </span>
                  <span className="font-mono font-bold text-emerald-300 text-base">
                    {substNewTotal.toLocaleString('vi-VN')} đồng
                  </span>
                </div>
              </div>
            </div>

            {/* SVG Representation */}
            <div className="py-2 flex justify-center overflow-x-auto">
              <svg viewBox="0 0 700 130" className="w-full max-w-2xl h-32">
                {/* 11 units block */}
                <rect x="50" y="35" width="600" height="35" rx="6" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
                <text x="350" y="57" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="bold">
                  Tổng cộng: {substTotalItem1} kg {substItem1} = {substNewTotal.toLocaleString('vi-VN')} đồng
                </text>
                <text x="350" y="95" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="bold">
                  ⟹ Giá 1 kg {substItem1} = {substNewTotal.toLocaleString('vi-VN')} : {substTotalItem1} = {substPriceItem1.toLocaleString('vi-VN')} đồng
                </text>
              </svg>
            </div>
          </div>

          {/* LỜI GIẢI BÀI 3 THEO ĐÚNG TÀI LIỆU TRANG 1 & 2 */}
          <div className="bg-white p-5.5 rounded-2xl border-2 border-indigo-200 shadow-sm space-y-4 text-xs text-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
              <h4 className="font-black text-indigo-950 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>BÀI GIẢI CHI TIẾT (CHUẨN TÀI LIỆU TOÁN 5):</span>
              </h4>
              <span className="font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                Phương pháp Đổi tương đương (Khử thế)
              </span>
            </div>

            <div className="space-y-3 font-sans leading-relaxed text-slate-800">
              <p className="font-bold text-slate-900">Ta có:</p>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 font-mono text-slate-900">
                <p>
                  {substCount1} kg {substItem1} + {substCount2} kg {substItem2} = {substTotalCost.toLocaleString('vi-VN')} đồng
                </p>
                <p>
                  1 kg {substItem1} − 1 kg {substItem2} = {substDiff.toLocaleString('vi-VN')} đồng
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-bold text-indigo-900">
                  • Đổi {substCount2} kg {substItem2} thành {substCount2} kg {substItem1}:
                </p>
                <p className="ml-4 text-slate-700">
                  Vì mua 1 kg {substItem1} phải trả thêm {substDiff.toLocaleString('vi-VN')} đồng nên mua {substCount2} kg {substItem1} phải trả thêm số tiền là:
                </p>
                <p className="ml-4 font-mono font-bold text-rose-900">
                  {substDiff.toLocaleString('vi-VN')} × {substCount2} = {substAddedCost.toLocaleString('vi-VN')} (đồng)
                </p>
              </div>

              <div className="space-y-1">
                <p className="font-bold text-indigo-900">• Nên ta có:</p>
                <p className="ml-4 font-mono font-bold text-slate-900">
                  {substCount1} kg {substItem1} + {substCount2} kg {substItem1} = {substTotalCost.toLocaleString('vi-VN')} + {substAddedCost.toLocaleString('vi-VN')} đồng
                </p>
                <p className="ml-4 text-slate-700">
                  Giá tiền của {substTotalItem1} kg {substItem1} là:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-800">
                  {substTotalCost.toLocaleString('vi-VN')} + {substAddedCost.toLocaleString('vi-VN')} = {substNewTotal.toLocaleString('vi-VN')} (đồng)
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200">
                <p className="font-bold text-indigo-900">• Tính giá từng loại:</p>
                <p className="ml-4 text-slate-700">
                  Giá tiền 1 kg {substItem1} là:
                </p>
                <p className="ml-4 font-mono font-bold text-emerald-800 text-sm">
                  {substNewTotal.toLocaleString('vi-VN')} : {substTotalItem1} = {substPriceItem1.toLocaleString('vi-VN')} (đồng)
                </p>
                <p className="ml-4 text-slate-700">
                  Giá tiền 1 kg {substItem2} là:
                </p>
                <p className="ml-4 font-mono font-bold text-amber-800 text-sm">
                  {substPriceItem1.toLocaleString('vi-VN')} − {substDiff.toLocaleString('vi-VN')} = {substPriceItem2.toLocaleString('vi-VN')} (đồng)
                </p>
              </div>

              {/* Đáp số */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-bold text-sm">
                <span className="text-slate-500 italic text-xs">
                  * Thử lại: {substCount1} × {substPriceItem1.toLocaleString('vi-VN')} + {substCount2} × {substPriceItem2.toLocaleString('vi-VN')} = {substTotalCost.toLocaleString('vi-VN')} đ (Hoàn toàn chính xác).
                </span>
                <span className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-3 py-1.5 rounded-xl">
                  Đáp số: 1 kg {substItem2}: <strong>{substPriceItem2.toLocaleString('vi-VN')} đồng</strong>; 1 kg {substItem1}: <strong>{substPriceItem1.toLocaleString('vi-VN')} đồng</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PHẦN BỘ 10 BÀI TẬP VẬN DỤNG THỰC HÀNH (TRANG 2 CỦA TÀI LIỆU)            */}
      {/* ========================================================================= */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          <div className="bg-indigo-50/80 p-4 rounded-2xl border border-indigo-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              <div>
                <h4 className="font-black text-indigo-950 text-sm">
                  BỘ 10 BÀI TẬP VẬN DỤNG THỰC HÀNH (TÀI LIỆU CHUYÊN ĐỀ TOÁN 5 - TRANG 2)
                </h4>
                <p className="text-xs text-slate-600">
                  Bấm vào bất kỳ bài toán nào để xem mô phỏng trực quan, cân bằng hệ số và lời giải chi tiết ngay lập tức!
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PRACTICE_PROBLEMS.map((prob) => (
              <div
                key={prob.id}
                className="bg-white p-4 rounded-2xl border-2 border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-indigo-950 text-xs flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 inline-flex items-center justify-center font-mono text-xs">
                        {prob.id}
                      </span>
                      {prob.title}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        prob.type === 'same'
                          ? 'bg-emerald-100 text-emerald-800'
                          : prob.type === 'scale'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {prob.type === 'same' && 'Cùng hệ số'}
                      {prob.type === 'scale' && 'Quy đồng hệ số'}
                      {prob.type === 'subst' && 'Thế tương đương'}
                      {prob.type === 'cyclic' && 'Tổng xoay vòng'}
                      {prob.type === 'abstract' && 'Hai số A & B'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    "{prob.description}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => loadPractice(prob)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Mô phỏng bài này</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <button
                    onClick={() => {
                      onSelectProblemToSolve(prob.description, 'Lớp 5');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Gia Sư giải</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. NÚT CHUYỂN BÀI TOÁN SANG AI GIA SƯ */}
      <div className="bg-white p-4.5 rounded-2xl border border-indigo-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>
            {activeTab === 'sample3'
              ? `Luyện giải bài toán Khử thế tương đương (Mua ${substCount1} kg ${substItem1} và ${substCount2} kg ${substItem2} hết ${substTotalCost.toLocaleString('vi-VN')} đ; 1 kg ${substItem1} hơn 1 kg ${substItem2} ${substDiff.toLocaleString('vi-VN')} đ)`
              : `Luyện giải bài toán Phương pháp Khử (${a1} ${item1Name} + ${b1} ${item2Name} = ${cost1.toLocaleString('vi-VN')} ${currencyUnit}; ${a2} ${item1Name} + ${b2} ${item2Name} = ${cost2.toLocaleString('vi-VN')} ${currencyUnit})`}
          </span>
        </div>

        <button
          onClick={() => {
            const promptText =
              activeTab === 'sample3'
                ? `Mua ${substCount1} kg ${substItem1} và ${substCount2} kg ${substItem2} hết ${substTotalCost.toLocaleString('vi-VN')} đồng. Giá tiền 1 kg ${substItem1} hơn giá tiền 1 kg ${substItem2} là ${substDiff.toLocaleString('vi-VN')} đồng. Tính giá tiền mỗi kg mỗi loại. Hãy giải bằng phương pháp khử (đổi tương đương) chuẩn chương trình Toán Lớp 5.`
                : `Mua ${a1} ${item1Name} và ${b1} ${item2Name} hết ${cost1.toLocaleString('vi-VN')} ${currencyUnit}. Mua ${a2} ${item1Name} và ${b2} ${item2Name} như thế hết ${cost2.toLocaleString('vi-VN')} ${currencyUnit}. Tính giá tiền 1 ${item1Name} và 1 ${item2Name}. Hãy giải bằng phương pháp khử vế với vế chi tiết theo chuẩn Toán Lớp 5.`;
            onSelectProblemToSolve(promptText, 'Lớp 5');
          }}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>Gửi bài toán này sang AI Gia Sư giải chi tiết</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
