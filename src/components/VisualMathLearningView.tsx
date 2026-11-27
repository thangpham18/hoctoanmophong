import React, { useState, useRef, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Compass,
  Car,
  Trees,
  PieChart,
  Layers,
  ArrowRightLeft,
  Scale,
  Percent,
  Clock,
  Shapes,
  Sparkles,
  Brain,
  HelpCircle,
  BarChart3,
  Box,
  Users,
  Droplets,
  Calculator,
  GitCommit,
  ShieldCheck,
  Target,
  Hash,
  Search,
  FileDown,
  Printer,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Award,
  Star,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import { GradeLevel } from '../types';
import { exportVisualMathTopicToPdf, printVisualMathDirect } from '../utils/pdfExport';
import { LatexRenderer } from './LatexRenderer';

import { MotionVisualizer } from './visual-math/MotionVisualizer';
import { TreeVisualizer } from './visual-math/TreeVisualizer';
import { FractionVisualizer } from './visual-math/FractionVisualizer';
import { MixedNumberVisualizer } from './visual-math/MixedNumberVisualizer';
import { DecimalFractionVisualizer } from './visual-math/DecimalFractionVisualizer';
import { DecimalPlaceVisualizer } from './visual-math/DecimalPlaceVisualizer';
import { DecimalOpsVisualizer } from './visual-math/DecimalOpsVisualizer';
import { DivisibilityVisualizer } from './visual-math/DivisibilityVisualizer';
import { LastDigitVisualizer } from './visual-math/LastDigitVisualizer';
import { NumberStructureVisualizer } from './visual-math/NumberStructureVisualizer';
import { AngleVisualizer } from './visual-math/AngleVisualizer';
import { UnitLadderVisualizer } from './visual-math/UnitLadderVisualizer';
import { SumDiffVisualizer } from './visual-math/SumDiffVisualizer';
import { RatioVisualizer } from './visual-math/RatioVisualizer';
import { GeometryVisualizer } from './visual-math/GeometryVisualizer';
import { ClockVisualizer } from './visual-math/ClockVisualizer';
import { PercentageVisualizer } from './visual-math/PercentageVisualizer';
import { AverageVisualizer } from './visual-math/AverageVisualizer';
import { SolidGeometryVisualizer } from './visual-math/SolidGeometryVisualizer';
import { UnitRateVisualizer } from './visual-math/UnitRateVisualizer';
import { AgeProblemVisualizer } from './visual-math/AgeProblemVisualizer';
import { WorkPipesVisualizer } from './visual-math/WorkPipesVisualizer';
import { FractionOperationsVisualizer } from './visual-math/FractionOperationsVisualizer';
import { FractionSeriesVisualizer } from './visual-math/FractionSeriesVisualizer';
import { NumberLineMultiplierVisualizer } from './visual-math/NumberLineMultiplierVisualizer';
import { EliminationMethodVisualizer } from './visual-math/EliminationMethodVisualizer';
import { FractionRatioDiagramVisualizer } from './visual-math/FractionRatioDiagramVisualizer';

export type VisualMathTopicId =
  | 'motion'
  | 'ratioDiagram'
  | 'tree'
  | 'fraction'
  | 'fractionOps'
  | 'fractionSeries'
  | 'mixed'
  | 'decimalFraction'
  | 'decimal'
  | 'decimalOps'
  | 'divisibility'
  | 'lastDigit'
  | 'numberStructure'
  | 'percentage'
  | 'average'
  | 'sumDiff'
  | 'ratio'
  | 'unitRate'
  | 'age'
  | 'elimination'
  | 'workPipes'
  | 'numberLine'
  | 'angle'
  | 'geometry'
  | 'solidGeometry'
  | 'unit'
  | 'clock';

export type VisualCategory = 'all' | 'so-hoc' | 'loi-van' | 'hinh-hoc' | 'ti-so';

export interface TopicMeta {
  id: VisualMathTopicId;
  title: string;
  gradeLabel: string;
  supportedGrades: ('Lớp 1' | 'Lớp 2' | 'Lớp 3' | 'Lớp 4' | 'Lớp 5')[];
  category: 'so-hoc' | 'loi-van' | 'hinh-hoc' | 'ti-so';
  categoryLabel: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  description: string;
  highlightText: string;
}

export const TOPICS: TopicMeta[] = [
  // --- 1. SỐ HỌC & PHÉP TÍNH ---
  {
    id: 'fraction',
    title: 'Phân Số Cơ Bản & Rút Gọn',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Tử & Mẫu số, Rút gọn, So sánh',
    icon: PieChart,
    color: 'from-purple-600 to-pink-600',
    description: 'Thanh chữ nhật và bánh tròn cắt phần trực quan, tự động rút gọn và so sánh 2 phân số.',
    highlightText: 'Cắt bánh phân số trực quan',
  },
  {
    id: 'fractionOps',
    title: '4 Phép Tính Phân Số',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Cộng, Trừ, Nhân diện tích, Chia đảo ngược',
    icon: Calculator,
    color: 'from-purple-700 to-indigo-700',
    description: 'Thao tác trực tiếp 4 phép tính phân số, quy đồng mẫu số và mô hình diện tích chữ nhật.',
    highlightText: 'Quy đồng & Lưới diện tích',
  },
  {
    id: 'fractionSeries',
    title: 'Dãy Phân Số Có Quy Luật',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Sai phân triệt tiêu, Rút hệ số, Mẫu ẩn tích & Tìm x',
    icon: GitCommit,
    color: 'from-purple-600 to-pink-700',
    description: 'Trực quan hóa sai phân triệt tiêu phân số k/(a×(a+k)) = 1/a - 1/(a+k), rút hệ số m/k và phương trình tìm x.',
    highlightText: 'Sai phân triệt tiêu đối xứng',
  },
  {
    id: 'mixed',
    title: 'Hỗn Số Trực Quan',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Phần nguyên + Phân số',
    icon: Layers,
    color: 'from-amber-600 to-orange-600',
    description: 'Biểu diễn các khối hình nguyên vẹn kèm phần dư phân số, đổi nhanh sang phân số.',
    highlightText: 'Khối nguyên + Phần lẻ',
  },
  {
    id: 'decimalFraction',
    title: 'Phân Số Thập Phân',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Mẫu 10, 100, 1000 & Lưới ô',
    icon: Sparkles,
    color: 'from-cyan-600 to-blue-600',
    description: 'Tương tác lưới 10 ô và 100 ô vuông, chạm vào ô để đổi sang phân số và số thập phân.',
    highlightText: 'Lưới 10 ô & 100 ô vuông',
  },
  {
    id: 'decimal',
    title: 'Số Thập Phân & Bảng Hàng',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Phần nguyên & Phần thập phân',
    icon: Brain,
    color: 'from-indigo-600 to-violet-600',
    description: 'Bảng giá trị hàng: Đơn vị, Chục, Trăm - Phần mười, Phần trăm, Phần nghìn trực quan.',
    highlightText: 'Bảng phân tích chữ số',
  },
  {
    id: 'decimalOps',
    title: 'Nhân & Chia Số Thập Phân',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Đặt tính dọc, dời dấu phẩy & tính nhẩm',
    icon: Calculator,
    color: 'from-amber-600 to-orange-700',
    description: 'Trực quan hóa đặt tính nhân chia số thập phân, quy tắc đếm chữ số thập phân, nhân chia nhẩm 10, 100 và lưới diện tích.',
    highlightText: 'Đặt tính & Dời dấu phẩy',
  },
  {
    id: 'divisibility',
    title: 'Dấu Hiệu Chia Hết',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Chia hết 2, 3, 4, 5, 6, 7, 8, 9, 11, 25, 45...',
    icon: ShieldCheck,
    color: 'from-emerald-600 to-teal-700',
    description: 'Trực quan hóa toàn diện các dấu hiệu chia hết cho 2, 3, 4, 5, 6, 7, 8, 9, 11, 25, 45, 99 và phương pháp tìm chữ số ẩn.',
    highlightText: 'Quy tắc chia hết & Tìm số ẩn',
  },
  {
    id: 'lastDigit',
    title: 'Chữ Số Tận Cùng',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Tích nhiều số, Quy tắc chứa 5, Dãy cách đều & Chu kỳ',
    icon: Target,
    color: 'from-purple-600 to-indigo-700',
    description: 'Trực quan hóa hạ tận cùng & nhân tích lũy nhiều số, định lý 5 × chẵn/lẻ, nhóm chu kỳ tích dãy cách đều và đếm số 0 tận cùng.',
    highlightText: 'Vòng tròn chu kỳ & Đếm số 0',
  },
  {
    id: 'numberStructure',
    title: 'Cấu Tạo Số & Phân Tích Hàng',
    gradeLabel: 'Lớp 2 - 4',
    supportedGrades: ['Lớp 2', 'Lớp 3', 'Lớp 4'],
    category: 'so-hoc',
    categoryLabel: 'Số học & Phép tính',
    tag: 'Thẻ hàng số, Thêm chữ số bên phải/trái',
    icon: Hash,
    color: 'from-cyan-600 to-blue-700',
    description: 'Phân tích số thành tổng các hàng ab = 10a + b, trực quan hóa bài toán viết thêm chữ số vào bên phải/trái.',
    highlightText: 'Phân tích ab = 10a + b',
  },

  // --- 2. TOÁN CÓ LỜI VĂN ---
  {
    id: 'motion',
    title: 'Toán Chuyển Động Đều',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Quanh bờ hồ (Khép kín), Ngược chiều, cùng chiều & Dòng nước',
    icon: Car,
    color: 'from-blue-600 to-indigo-600',
    description: 'Mô phỏng chuyển động khép kín quanh bờ hồ (Hồ Nghĩa Tân/Hồ Gươm), 2 xe gặp nhau, đuổi kịp và ca nô trên dòng nước thời gian thực.',
    highlightText: 'Xe chạy thời gian thực 2D',
  },
  {
    id: 'tree',
    title: 'Toán Trồng Cây & Cưa Gỗ',
    gradeLabel: 'Lớp 3 - 4',
    supportedGrades: ['Lớp 3', 'Lớp 4', 'Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: '2 đầu, 1 đầu, không trồng & đường khép kín',
    icon: Trees,
    color: 'from-emerald-600 to-teal-600',
    description: 'Trực quan mối liên hệ giữa chiều dài đoạn đường, khoảng cách và số cây được trồng hoặc số nhát cưa gỗ.',
    highlightText: 'Số cây = Số khoảng cách ± 1',
  },
  {
    id: 'age',
    title: 'Bài Toán Tính Tuổi',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Hiệu số tuổi bất biến & Hai thời điểm tỉ số',
    icon: Users,
    color: 'from-rose-600 to-pink-700',
    description: 'Nguyên lý hiệu số tuổi bất biến qua các năm, giải bài toán khi biết tỉ số ở 2 thời điểm và vẽ sơ đồ trực quan.',
    highlightText: 'Hiệu số tuổi không đổi theo thời gian',
  },
  {
    id: 'sumDiff',
    title: 'Toán Tổng - Hiệu',
    gradeLabel: 'Lớp 4',
    supportedGrades: ['Lớp 4'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Sơ đồ đoạn thẳng Số lớn & Số bé',
    icon: Scale,
    color: 'from-amber-700 to-yellow-600',
    description: 'Kéo Tổng và Hiệu, mô phỏng 2 thanh đoạn thẳng Số lớn và Số bé tự động co dãn theo tỉ lệ chuẩn.',
    highlightText: 'Số lớn = (Tổng + Hiệu) : 2',
  },
  {
    id: 'ratio',
    title: 'Toán Tổng - Tỉ & Hiệu - Tỉ',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Chia phần bằng nhau theo sơ đồ',
    icon: Percent,
    color: 'from-blue-700 to-cyan-600',
    description: 'Trực quan các phần bằng nhau, tính giá trị 1 phần và giá trị 2 số theo sơ đồ đoạn thẳng chuẩn sư phạm.',
    highlightText: 'Giá trị 1 phần & Đoạn thẳng bằng nhau',
  },
  {
    id: 'average',
    title: 'Số Trung Bình Cộng',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'San bằng số liệu, TBC Hơn Kém & Sơ đồ đoạn thẳng',
    icon: BarChart3,
    color: 'from-amber-600 to-emerald-600',
    description: 'Trực quan hóa san bằng số liệu, bài toán TBC hơn kém (vẽ sơ đồ đoạn thẳng), tìm số bằng/hơn/kém TBC cả nhóm.',
    highlightText: 'San bằng số liệu & Sơ đồ TBC',
  },
  {
    id: 'elimination',
    title: 'Phương Pháp Khử (Toán Khử)',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Cân bằng hệ số, Triệt tiêu đại lượng & Đổi tương đương',
    icon: Scale,
    color: 'from-indigo-600 to-violet-700',
    description: 'Bản chất phương pháp khử: Đưa về cùng hệ số rồi trừ triệt tiêu hoặc khử thế tương đương, kèm mô phỏng cán cân.',
    highlightText: 'Cán cân thăng bằng & Triệt tiêu',
  },
  {
    id: 'workPipes',
    title: 'Vòi Nước & Công Việc Chung',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'loi-van',
    categoryLabel: 'Toán có lời văn',
    tag: 'Quy ước toàn phần = 1 & Năng suất 1 giờ',
    icon: Droplets,
    color: 'from-sky-600 to-cyan-700',
    description: 'Mô phỏng 2 vòi nước cùng xả vào bể, tính năng suất từng giờ và thời gian chảy đầy bể.',
    highlightText: 'Mô phỏng mực nước dâng thời gian thực',
  },

  // --- 3. HÌNH HỌC & ĐO LƯỜNG ---
  {
    id: 'geometry',
    title: 'Hình Học: Chu Vi & Diện Tích',
    gradeLabel: 'Lớp 1 - 5',
    supportedGrades: ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'],
    category: 'hinh-hoc',
    categoryLabel: 'Hình học & Đo lường',
    tag: 'Vuông, Chữ nhật, Tam giác, Thang, Thoi, Tròn',
    icon: Shapes,
    color: 'from-emerald-700 to-blue-800',
    description: 'Kéo thay đổi kích thước các hình học phẳng cơ bản, hiển thị công thức và bài giải chuẩn Bộ GD&ĐT.',
    highlightText: 'Kéo co giãn hình học & Tính diện tích',
  },
  {
    id: 'solidGeometry',
    title: 'Hình Hộp & Lập Phương (3D)',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'hinh-hoc',
    categoryLabel: 'Hình học & Đo lường',
    tag: 'Mô hình 3D xoay không gian & Khai triển 6 mặt',
    icon: Box,
    color: 'from-indigo-600 to-blue-800',
    description: 'Mô phỏng hình khối 3D xoay không gian, khai triển lưới Net 6 mặt, diện tích xung quanh, toàn phần và thể tích.',
    highlightText: 'Mô hình 3D xoay & Khai triển vỏ hộp',
  },
  {
    id: 'angle',
    title: 'Thước Đo Độ & Các Loại Góc',
    gradeLabel: 'Lớp 4',
    supportedGrades: ['Lớp 4'],
    category: 'hinh-hoc',
    categoryLabel: 'Hình học & Đo lường',
    tag: 'Góc nhọn, góc vuông (90°), góc tù, góc bẹt (180°)',
    icon: Compass,
    color: 'from-rose-600 to-red-600',
    description: 'Xoay kim từ 0° đến 180°, tự động nhận biết góc nhọn, góc vuông (90°), góc tù và góc bẹt.',
    highlightText: 'Thước đo độ xoay 360° tương tác',
  },
  {
    id: 'unit',
    title: 'Bảng Bậc Thang Đổi Đơn Vị',
    gradeLabel: 'Lớp 2 - 5',
    supportedGrades: ['Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'],
    category: 'hinh-hoc',
    categoryLabel: 'Hình học & Đo lường',
    tag: 'Độ dài (m), Khối lượng (kg), Diện tích (m²), Thể tích (m³)',
    icon: ArrowRightLeft,
    color: 'from-teal-600 to-emerald-700',
    description: 'Trực quan hóa bước nhảy ×10, ×100, ×1000 kèm công thức quy đổi từng nấc thang đo lường.',
    highlightText: 'Cầu thang bước nhảy đơn vị đo',
  },
  {
    id: 'clock',
    title: 'Đồng Hồ Kim & Khoảng Thời Gian',
    gradeLabel: 'Lớp 1 - 5',
    supportedGrades: ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'],
    category: 'hinh-hoc',
    categoryLabel: 'Hình học & Đo lường',
    tag: 'Mặt kim, kỹ thuật số & tính thời gian trôi qua',
    icon: Clock,
    color: 'from-sky-600 to-indigo-700',
    description: 'Mô phỏng mặt đồng hồ kim và số, kim phút kim giờ xoay đồng bộ, tính khoảng thời gian giữa 2 thời điểm.',
    highlightText: 'Kim đồng hồ quay tương tác thực',
  },

  // --- 4. TỈ SỐ & BIỂU ĐỒ ---
  {
    id: 'ratioDiagram',
    title: 'Toán Tỉ Số & Sơ Đồ Đoạn Thẳng',
    gradeLabel: 'Lớp 4 - 5',
    supportedGrades: ['Lớp 4', 'Lớp 5'],
    category: 'ti-so',
    categoryLabel: 'Tỉ số & Biểu đồ',
    tag: 'Sơ đồ luồng, Đoạn thẳng 2 tầng (Tính ngược) & Đại lượng không đổi',
    icon: GitCommit,
    color: 'from-amber-600 to-orange-700',
    description: 'Trực quan hóa sơ đồ đoạn thẳng nhiều tầng (Tape Diagram) & sơ đồ luồng phân tích đề bài: tính ngược từ cuối (Sóc gom hạt dẻ, Nhím hái nấm, bán trứng).',
    highlightText: 'Sơ đồ đoạn thẳng nhiều tầng & Tính ngược',
  },
  {
    id: 'percentage',
    title: 'Tỉ Số Phần Trăm (%)',
    gradeLabel: 'Lớp 5',
    supportedGrades: ['Lớp 5'],
    category: 'ti-so',
    categoryLabel: 'Tỉ số & Biểu đồ',
    tag: 'Lưới 100 ô, % của số, Tìm số, Tăng giảm giá',
    icon: Percent,
    color: 'from-pink-600 to-rose-600',
    description: 'Mô hình trực quan lưới 100 ô vuông, 3 bài toán cơ bản về tỉ số phần trăm và bài toán tính tăng giảm giá.',
    highlightText: 'Lưới 100 ô vuông trực quan %',
  },
  {
    id: 'unitRate',
    title: 'Rút Về Đơn Vị & Tỉ Lệ',
    gradeLabel: 'Lớp 3 - 5',
    supportedGrades: ['Lớp 3', 'Lớp 4', 'Lớp 5'],
    category: 'ti-so',
    categoryLabel: 'Tỉ số & Biểu đồ',
    tag: 'Tỉ lệ thuận & Tỉ lệ nghịch (2 cách giải chuẩn)',
    icon: ArrowRightLeft,
    color: 'from-teal-600 to-emerald-700',
    description: 'Mô phỏng trực quan quan hệ tỉ lệ thuận và tỉ lệ nghịch theo 2 phương pháp: rút về đơn vị và tìm tỉ số.',
    highlightText: 'Tỉ lệ thuận & Tỉ lệ nghịch 2 phương pháp',
  },
  {
    id: 'numberLine',
    title: 'Tia Số & Phép Gấp/Giảm Số Lần',
    gradeLabel: 'Lớp 1 - 3',
    supportedGrades: ['Lớp 1', 'Lớp 2', 'Lớp 3'],
    category: 'ti-so',
    categoryLabel: 'Tỉ số & Biểu đồ',
    tag: 'Cung tròn bước nhảy, So sánh số lần, Nhân chia',
    icon: GitCommit,
    color: 'from-yellow-600 to-amber-700',
    description: 'Tia số tương tác với các bước nhảy cung tròn, trực quan hóa phép gấp lên k lần, giảm đi k lần và so sánh số lần.',
    highlightText: 'Bước nhảy cung tròn trên tia số',
  },
];

interface VisualMathLearningViewProps {
  selectedGrade: GradeLevel | 'ALL';
  setSelectedGrade: (grade: GradeLevel | 'ALL') => void;
  onOpenGuide: () => void;
  onXpGain?: (amount: number) => void;
  initialTopic?: VisualMathTopicId;
  onActiveTopicChange?: (topicId: VisualMathTopicId) => void;
  externalSearch?: string;
  externalCategory?: VisualCategory;
  onSelectCategory?: (cat: VisualCategory) => void;
}

export const VisualMathLearningView: React.FC<VisualMathLearningViewProps> = ({
  selectedGrade,
  setSelectedGrade,
  onOpenGuide,
  onXpGain,
  initialTopic,
  onActiveTopicChange,
  externalSearch = '',
  externalCategory = 'all',
  onSelectCategory,
}) => {
  const [activeTopic, setActiveTopic] = useState<VisualMathTopicId>(initialTopic || 'ratioDiagram');
  const [internalSearch, setInternalSearch] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string>('');
  
  // Interactive Solution Modal state
  const [solutionModalData, setSolutionModalData] = useState<{
    problemText: string;
    grade?: GradeLevel;
    solved?: boolean;
  } | null>(null);

  const [isTopicsExpanded, setIsTopicsExpanded] = useState<boolean>(true);
  const workbenchRef = useRef<HTMLDivElement>(null);

  // Sync initial topic
  useEffect(() => {
    if (initialTopic) {
      setActiveTopic(initialTopic);
    }
  }, [initialTopic]);

  const activeSearch = externalSearch || internalSearch;

  const currentTopicIndex = TOPICS.findIndex((t) => t.id === activeTopic);
  const currentTopicMeta = currentTopicIndex >= 0 ? TOPICS[currentTopicIndex] : TOPICS[0];
  const CurrentTopicIcon = currentTopicMeta.icon;

  const handleSelectTopic = (id: VisualMathTopicId) => {
    setActiveTopic(id);
    if (onActiveTopicChange) {
      onActiveTopicChange(id);
    }
    // Smooth scroll down to workbench
    setTimeout(() => {
      workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handlePrevTopic = () => {
    const prevIdx = (currentTopicIndex - 1 + TOPICS.length) % TOPICS.length;
    handleSelectTopic(TOPICS[prevIdx].id);
  };

  const handleNextTopic = () => {
    const nextIdx = (currentTopicIndex + 1) % TOPICS.length;
    handleSelectTopic(TOPICS[nextIdx].id);
  };

  // PDF Export
  const handleExportCurrentPdf = async () => {
    if (!workbenchRef.current || isExportingPdf) return;
    try {
      setIsExportingPdf(true);
      setExportStatus('Đang chuẩn bị trang in...');
      await exportVisualMathTopicToPdf(
        workbenchRef.current,
        currentTopicMeta.title,
        currentTopicMeta.gradeLabel,
        (status) => setExportStatus(status)
      );
      setExportSuccessMessage(`Đã tải thành công file PDF "${currentTopicMeta.title}"!`);
      setTimeout(() => setExportSuccessMessage(''), 4500);
    } catch (error) {
      console.error('Export visual math PDF failed:', error);
      printVisualMathDirect(workbenchRef.current, currentTopicMeta.title, currentTopicMeta.gradeLabel);
    } finally {
      setIsExportingPdf(false);
      setExportStatus('');
    }
  };

  const handlePrintCurrent = () => {
    if (!workbenchRef.current) return;
    printVisualMathDirect(workbenchRef.current, currentTopicMeta.title, currentTopicMeta.gradeLabel);
  };

  // Callback when a child visualizer triggers problem view
  const handleProblemSelected = (problemText: string, grade?: GradeLevel) => {
    setSolutionModalData({
      problemText,
      grade,
      solved: false,
    });
  };

  // Celebrate solution understood
  const handleCelebrateSolution = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'],
      });
    } catch (e) {}

    if (onXpGain) {
      onXpGain(10);
    }
    if (solutionModalData) {
      setSolutionModalData({ ...solutionModalData, solved: true });
    }
  };

  // Diacritic-insensitive search
  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();

  // Filter topics
  const filteredTopics = useMemo(() => {
    return TOPICS.filter((t) => {
      // 1. Grade filter
      if (selectedGrade !== 'ALL') {
        if (!t.supportedGrades.includes(selectedGrade as any)) {
          return false;
        }
      }

      // 2. Category filter
      if (externalCategory && externalCategory !== 'all') {
        if (t.category !== externalCategory) {
          return false;
        }
      }

      // 3. Search Keyword filter
      if (!activeSearch.trim()) return true;

      const normKw = normalize(activeSearch);
      const normTitle = normalize(t.title);
      const normTag = normalize(t.tag);
      const normDesc = normalize(t.description);
      const normHighlight = normalize(t.highlightText);

      return (
        normTitle.includes(normKw) ||
        normTag.includes(normKw) ||
        normDesc.includes(normKw) ||
        normHighlight.includes(normKw)
      );
    });
  }, [selectedGrade, externalCategory, activeSearch]);

  return (
    <div id="visual-math-learning-view" className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
      {/* Friendly Hero Banner for Elementary Students (Cobalt Blue -> Royal Blue -> Sky Blue) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] p-5 sm:p-7 text-white shadow-lg border border-blue-400/40">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#F59E0B] text-white text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5 border border-orange-300/60">
                <Sparkles className="w-4 h-4 text-amber-100" /> PHÒNG THÍ NGHIỆM TOÁN HỌC TRỰC QUAN
              </span>
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                27 Chuyên Đề Lớp 1 Đến 5
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white">
              KHÁM PHÁ & TƯƠNG TÁC TOÁN HỌC BẰNG HÌNH ẢNH
            </h2>

            <p className="text-sm sm:text-base text-blue-50/95 leading-relaxed">
              Trực tiếp kéo thanh trượt, nhập số đo, xoay kim đồng hồ và quan sát xe chạy bờ hồ sinh động. 
              Mỗi bài học được thiết kế chuẩn sư phạm <strong>Thầy Thắng Math</strong>: 
              Bản chất toán học trực quan · Công thức cần nhớ · Bài toán mẫu kèm lời giải chi tiết.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={handleExportCurrentPdf}
              disabled={isExportingPdf}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white text-sm font-black shadow-md border border-orange-300 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{exportStatus || 'Đang tạo PDF...'}</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 text-amber-100" />
                  <span>Xuất PDF Chuyên Đề Này</span>
                </>
              )}
            </button>

            <button
              onClick={onOpenGuide}
              className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold border border-white/25 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <HelpCircle className="w-4 h-4 text-amber-300" />
              <span>Cẩm Nang Học</span>
            </button>
          </div>
        </div>
      </div>

      {/* Topics Selection Grid & Filter Section */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
          <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
            <span className="text-sm sm:text-base font-black uppercase tracking-wider text-[#1D4ED8]">
              BỘ CHUYÊN ĐỀ TRỰC QUAN ({filteredTopics.length}/{TOPICS.length} DẠNG TOÁN):
            </span>
            {selectedGrade !== 'ALL' && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200">
                {selectedGrade}
              </span>
            )}
            <button
              onClick={() => setIsTopicsExpanded(!isTopicsExpanded)}
              className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] border border-blue-200 text-xs font-bold cursor-pointer transition-colors"
            >
              {isTopicsExpanded ? 'Thu gọn danh sách ▲' : 'Mở danh sách 27 chuyên đề ▼'}
            </button>
          </div>

          {/* Search box within topics */}
          <div className="flex-1 max-w-md relative">
            <input
              type="text"
              value={internalSearch}
              onChange={(e) => {
                setInternalSearch(e.target.value);
                if (!isTopicsExpanded) setIsTopicsExpanded(true);
              }}
              placeholder="Tìm nhanh: Bờ hồ, Trồng cây, Phân số, Tuổi, Đo góc..."
              className="w-full bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold px-3.5 py-2 pl-9 rounded-xl border border-slate-200 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 shadow-2xs placeholder-slate-400"
            />
            <Search className="w-4 h-4 text-[#2563EB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {internalSearch && (
              <button
                onClick={() => setInternalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 27 Topic Cards Grid */}
        {isTopicsExpanded && (
          filteredTopics.length === 0 ? (
            <div className="py-10 text-center bg-blue-50/50 rounded-2xl border-2 border-dashed border-blue-200">
              <p className="text-base font-bold text-[#1D4ED8]">
                Không tìm thấy chuyên đề trực quan nào khớp với từ khóa "{activeSearch}"
              </p>
              <button
                onClick={() => {
                  setInternalSearch('');
                  if (setSelectedGrade) setSelectedGrade('ALL');
                }}
                className="mt-3 px-4 py-2 bg-[#2563EB] text-white text-sm font-bold rounded-xl cursor-pointer shadow-xs hover:bg-[#1D4ED8]"
              >
                Xem lại tất cả 27 chuyên đề
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3">
              {filteredTopics.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTopic === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTopic(item.id)}
                    className={`p-3 sm:p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer group ${
                      isSelected
                        ? 'bg-blue-50/90 border-[#2563EB] ring-2 ring-[#2563EB] shadow-md scale-[1.01]'
                        : 'bg-white border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/30 hover:shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-br ${item.color} shadow-xs group-hover:scale-105 transition-transform`}
                        >
                          <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        </div>
                        <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
                          isSelected ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {item.gradeLabel}
                        </span>
                      </div>

                      <div className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug line-clamp-2 group-hover:text-[#1D4ED8]">
                        {item.title}
                      </div>

                      <div className="text-xs text-slate-600 line-clamp-1 mt-1">
                        {item.highlightText}
                      </div>
                    </div>

                    <div className="mt-2.5 sm:mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[#1D4ED8] font-bold truncate">{item.categoryLabel}</span>
                      <span className={`font-black shrink-0 ml-1 ${isSelected ? 'text-[#F97316]' : 'text-slate-500 group-hover:text-[#2563EB]'}`}>
                        {isSelected ? 'Đang học ✓' : 'Mở →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* Main Interactive Workbench Section */}
      <div className="space-y-4">
        {/* Active Topic Banner with Navigation Arrows (Cobalt Blue Gradient) */}
        <div className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white p-4 sm:p-5 rounded-3xl shadow-md border border-blue-400/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br ${currentTopicMeta.color} shadow-md shrink-0 ring-2 ring-white/40`}>
              <CurrentTopicIcon className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                  {currentTopicMeta.gradeLabel}
                </span>
                <span className="text-xs sm:text-sm text-blue-100 font-bold">
                  {currentTopicMeta.categoryLabel}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5">
                {currentTopicMeta.title}
              </h3>
            </div>
          </div>

          {/* Quick Sequential Navigation + Export Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Prev / Next buttons for sequential learning */}
            <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-2xl border border-white/20">
              <button
                onClick={handlePrevTopic}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors"
                title="Chuyên đề phía trước"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Trước</span>
              </button>
              <span className="text-xs font-black text-amber-300 px-2">
                {currentTopicIndex + 1}/{TOPICS.length}
              </span>
              <button
                onClick={handleNextTopic}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors"
                title="Chuyên đề tiếp theo"
              >
                <span className="hidden sm:inline">Tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Export PDF Button (Energetic Orange) */}
            <button
              onClick={handleExportCurrentPdf}
              disabled={isExportingPdf}
              className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white text-xs sm:text-sm font-black shadow-md border border-orange-300 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang tạo...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 text-amber-100" />
                  <span>Tải PDF A4</span>
                </>
              )}
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrintCurrent}
              disabled={isExportingPdf}
              className="px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold border border-white/25 transition-all flex items-center gap-1.5 cursor-pointer"
              title="In hoặc lưu PDF nhanh"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">In trang</span>
            </button>
          </div>
        </div>

        {/* Success Toast */}
        {exportSuccessMessage && (
          <div className="bg-emerald-50 border-2 border-emerald-500 text-emerald-900 px-4 py-3 rounded-2xl flex items-center justify-between shadow-sm animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-xs sm:text-sm font-bold">{exportSuccessMessage}</span>
            </div>
            <button
              onClick={() => setExportSuccessMessage('')}
              className="text-emerald-700 hover:text-emerald-900 text-xs font-bold px-2 py-1 cursor-pointer"
            >
              ✕ Đóng
            </button>
          </div>
        )}

        {/* The Printable Visual Workbench Container (Pure White Card #FFFFFF on #F8FAFC background) */}
        <div ref={workbenchRef} className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-7 shadow-md">
          {activeTopic === 'ratioDiagram' && (
            <FractionRatioDiagramVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'motion' && (
            <MotionVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'tree' && (
            <TreeVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'fraction' && (
            <FractionVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'fractionOps' && (
            <FractionOperationsVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'fractionSeries' && (
            <FractionSeriesVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'mixed' && (
            <MixedNumberVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'decimalFraction' && (
            <DecimalFractionVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'decimal' && (
            <DecimalPlaceVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'decimalOps' && (
            <DecimalOpsVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'divisibility' && (
            <DivisibilityVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'lastDigit' && (
            <LastDigitVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'numberStructure' && (
            <NumberStructureVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'percentage' && (
            <PercentageVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'average' && (
            <AverageVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'sumDiff' && (
            <SumDiffVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'ratio' && (
            <RatioVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'unitRate' && (
            <UnitRateVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'age' && (
            <AgeProblemVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'elimination' && (
            <EliminationMethodVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'workPipes' && (
            <WorkPipesVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'numberLine' && (
            <NumberLineMultiplierVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'angle' && (
            <AngleVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'geometry' && (
            <GeometryVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'solidGeometry' && (
            <SolidGeometryVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'unit' && (
            <UnitLadderVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}

          {activeTopic === 'clock' && (
            <ClockVisualizer onSelectProblemToSolve={handleProblemSelected} />
          )}
        </div>
      </div>

      {/* Interactive Problem Solution Modal */}
      {solutionModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F97316] to-[#F59E0B] flex items-center justify-center text-white font-bold shadow-md">
                  💡
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-black text-white">
                    HƯỚNG DẪN & LỜI GIẢI MẪU TRỰC QUAN
                  </h4>
                  <p className="text-xs text-blue-100 font-medium">
                    {currentTopicMeta.title} • {solutionModalData.grade || currentTopicMeta.gradeLabel}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSolutionModalData(null)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-[#0F172A]">
              {/* Problem Statement Card */}
              <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 shadow-2xs space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-[#1D4ED8]">
                  <BookOpen className="w-4 h-4 text-[#2563EB]" />
                  <span>Đề Bài Toán:</span>
                </div>
                <div className="text-sm font-semibold leading-relaxed text-[#0F172A]">
                  <LatexRenderer content={solutionModalData.problemText} />
                </div>
              </div>

              {/* Pedagogical Visual Tip */}
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#EA580C]">
                  <Sparkles className="w-4 h-4 text-[#F97316]" />
                  <span>Mẹo Tư Duy Bằng Hình Ảnh Của Thầy Thắng:</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Hãy quay lại mô hình tương tác ở trên, kéo các thanh số hoặc nhập các dữ liệu tương ứng của bài toán.
                  Quan sát trực tiếp sự thay đổi của sơ đồ đoạn thẳng, hình vẽ hoặc bước nhảy sẽ giúp em hiểu sâu bản chất tại sao lại có phép tính đó!
                </p>
              </div>

              {/* Solution Reward Status */}
              {solutionModalData.solved && (
                <div className="bg-emerald-50 border-2 border-emerald-500 text-emerald-900 p-4 rounded-2xl flex items-center gap-3">
                  <Award className="w-6 h-6 text-emerald-600 shrink-0 animate-bounce" />
                  <div>
                    <h5 className="text-xs sm:text-sm font-black text-emerald-800">
                      Tuyệt vời! Em đã hoàn thành xuất sắc thử thách!
                    </h5>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      +10 Sao Trực Quan đã được cộng vào tài khoản học tập của em ⭐
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                onClick={() => setSolutionModalData(null)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-[#0F172A] text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>

              {!solutionModalData.solved ? (
                <button
                  onClick={handleCelebrateSolution}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5 hover:scale-105 transition-all"
                >
                  <Star className="w-4 h-4 fill-white text-white" />
                  <span>Em Đã Hiểu Bài (+10 Sao)</span>
                </button>
              ) : (
                <button
                  onClick={() => setSolutionModalData(null)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Đã Nhận Thưởng</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
