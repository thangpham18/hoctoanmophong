import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  Zap,
  Lightbulb,
  ListOrdered,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface DivisibilityVisualizerProps {
  onSelectProblemToSolve: (problemText: string, grade?: GradeLevel) => void;
}

type DivMode = 'matrix' | 'deep-dive' | 'find-digit' | 'combined-ab' | 'handbook';
type FilterCategory = 'all' | 'basic' | 'composite' | 'advanced';

// Information about each divisor
export interface DivisorInfo {
  divisor: number;
  category: 'basic' | 'composite' | 'advanced';
  title: string;
  name: string;
  shortRule: string;
  fullRule: string;
  whyItWorks: string;
  example: string;
  tags: string[];
}

export const DIVISORS_DATA: DivisorInfo[] = [
  {
    divisor: 2,
    category: 'basic',
    title: 'Chia hết cho 2',
    name: 'Chữ số tận cùng chẵn',
    shortRule: 'Chữ số tận cùng là 0, 2, 4, 6, 8 (chữ số chẵn).',
    fullRule: 'Một số tự nhiên chia hết cho 2 khi và chỉ khi chữ số hàng đơn vị (tận cùng) của nó là số chẵn: 0, 2, 4, 6, hoặc 8.',
    whyItWorks: 'Mọi số đều tách được thành: N = (các hàng chục, trăm...)*10 + chữ số tận cùng. Vì 10 chia hết cho 2 nên phần hàng chục luôn chia hết cho 2. Tính chia hết cho 2 chỉ phụ thuộc vào chữ số tận cùng.',
    example: 'Số 2024 có tận cùng là 4 (chẵn) nên chia hết cho 2. Số 2025 có tận cùng là 5 (lẻ) nên không chia hết cho 2.',
    tags: ['Lớp 4', 'Cơ bản', 'Tận cùng'],
  },
  {
    divisor: 3,
    category: 'basic',
    title: 'Chia hết cho 3',
    name: 'Tổng các chữ số chia hết cho 3',
    shortRule: 'Tổng các chữ số của số đó chia hết cho 3.',
    fullRule: 'Một số chia hết cho 3 khi và chỉ khi tổng tất cả các chữ số của nó chia hết cho 3. Số dư của số đó khi chia cho 3 cũng chính là số dư của tổng các chữ số khi chia cho 3.',
    whyItWorks: 'Vì 10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1... Khi phân tích số abc = a*99 + b*9 + (a + b + c). Các số 99, 9 đều chia hết cho 3, nên tính chia hết và số dư phụ thuộc hoàn toàn vào (a + b + c).',
    example: 'Số 531 có tổng các chữ số là 5 + 3 + 1 = 9. Vì 9 chia hết cho 3 nên 531 chia hết cho 3.',
    tags: ['Lớp 4', 'Cơ bản', 'Tổng chữ số'],
  },
  {
    divisor: 4,
    category: 'basic',
    title: 'Chia hết cho 4',
    name: '2 chữ số tận cùng chia hết cho 4',
    shortRule: '2 chữ số tận cùng tạo thành số chia hết cho 4.',
    fullRule: 'Một số tự nhiên có từ 2 chữ số trở lên chia hết cho 4 khi và chỉ khi 2 chữ số tận cùng của nó tạo thành một số chia hết cho 4 (00, 04, 08, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96). Mẹo nhẩm: 2 * (hàng chục) + (hàng đơn vị) chia hết cho 4.',
    whyItWorks: 'Vì 100 = 4 * 25 chia hết cho 4, nên từ hàng trăm, hàng nghìn trở đi đều chia hết cho 4. Do đó phần dư chỉ do 2 chữ số cuối quyết định.',
    example: 'Số 7536 có 2 chữ số cuối là 36. Vì 36 chia hết cho 4 (36 : 4 = 9) nên 7536 chia hết cho 4.',
    tags: ['Lớp 4', 'Cơ bản', '2 số cuối'],
  },
  {
    divisor: 5,
    category: 'basic',
    title: 'Chia hết cho 5',
    name: 'Chữ số tận cùng là 0 hoặc 5',
    shortRule: 'Chữ số tận cùng là 0 hoặc 5.',
    fullRule: 'Một số tự nhiên chia hết cho 5 khi và chỉ khi chữ số hàng đơn vị (tận cùng) của nó là 0 hoặc 5. Nếu tận cùng khác 0 và 5, số dư khi chia cho 5 bằng chữ số tận cùng chia cho 5.',
    whyItWorks: 'Vì 10 chia hết cho 5 nên mọi hàng chục, trăm, nghìn đều chia hết cho 5. Chỉ cần kiểm tra chữ số hàng đơn vị.',
    example: 'Số 1420 có tận cùng là 0 nên chia hết cho 5. Số 2025 có tận cùng là 5 nên chia hết cho 5.',
    tags: ['Lớp 4', 'Cơ bản', 'Tận cùng'],
  },
  {
    divisor: 6,
    category: 'composite',
    title: 'Chia hết cho 6',
    name: 'Chia hết cho cả 2 và 3',
    shortRule: 'Vừa chia hết cho 2 (chẵn) vừa chia hết cho 3 (tổng chữ số chia hết cho 3).',
    fullRule: 'Vì 6 = 2 * 3 và ƯCLN(2, 3) = 1, nên một số chia hết cho 6 khi và chỉ khi nó đồng thời chia hết cho cả 2 và 3. Tức là: chữ số tận cùng là chẵn VÀ tổng các chữ số chia hết cho 3.',
    whyItWorks: 'Định lý số học: Nếu a chia hết cho m và n, với m và n nguyên tố cùng nhau (ƯCLN(m, n) = 1), thì a chia hết cho tích m * n.',
    example: 'Số 342 có tận cùng là 2 (chia hết cho 2) và tổng các chữ số 3 + 4 + 2 = 9 (chia hết cho 3). Vậy 342 chia hết cho 6.',
    tags: ['Lớp 4-5', 'Hợp số', '2 & 3'],
  },
  {
    divisor: 7,
    category: 'advanced',
    title: 'Chia hết cho 7',
    name: 'Quy tắc cắt đuôi × 2 (Trừ 2 lần tận cùng)',
    shortRule: 'Lấy phần còn lại trừ đi 2 lần chữ số tận cùng, nếu hiệu chia hết cho 7 thì số đó chia hết cho 7.',
    fullRule: 'Quy tắc 1 (Cắt đuôi): Bỏ chữ số tận cùng b, lấy số còn lại a trừ đi (2 * b). Nếu kết quả chia hết cho 7 thì số ban đầu chia hết cho 7 (có thể lặp lại nhiều lần nếu số còn lớn). Quy tắc 2 (Lớp 3 chữ số): Tổng các lớp 3 chữ số đan dấu chia hết cho 7.',
    whyItWorks: 'Ta có N = 10a + b. Xét 10a + b - 21b = 10a - 20b = 10(a - 2b). Vì 21b chia hết cho 7 và ƯCLN(10, 7) = 1, nên N chia hết cho 7 khi và chỉ khi (a - 2b) chia hết cho 7.',
    example: 'Xét số 364: Bỏ chữ số 4, lấy 36 - 2 * 4 = 28. Vì 28 chia hết cho 7 (28 : 7 = 4) nên 364 chia hết cho 7.',
    tags: ['Lớp 5-6', 'Nâng cao HSG', 'Cắt đuôi'],
  },
  {
    divisor: 8,
    category: 'advanced',
    title: 'Chia hết cho 8',
    name: '3 chữ số tận cùng chia hết cho 8',
    shortRule: '3 chữ số tận cùng tạo thành số chia hết cho 8.',
    fullRule: 'Một số chia hết cho 8 khi và chỉ khi 3 chữ số tận cùng của nó tạo thành số chia hết cho 8. Mẹo nhẩm: 4 * (hàng trăm) + 2 * (hàng chục) + (hàng đơn vị) chia hết cho 8.',
    whyItWorks: 'Vì 1000 = 8 * 125 chia hết cho 8, nên các hàng nghìn, chục nghìn, trăm nghìn... đều chia hết cho 8. Do đó chỉ cần kiểm tra 3 chữ số cuối cùng.',
    example: 'Số 15824 có 3 chữ số cuối là 824. Vì 824 : 8 = 103 (chia hết) nên 15824 chia hết cho 8.',
    tags: ['Lớp 5', 'Nâng cao', '3 số cuối'],
  },
  {
    divisor: 9,
    category: 'basic',
    title: 'Chia hết cho 9',
    name: 'Tổng các chữ số chia hết cho 9',
    shortRule: 'Tổng các chữ số chia hết cho 9.',
    fullRule: 'Một số chia hết cho 9 khi và chỉ khi tổng các chữ số của nó chia hết cho 9. Số dư của một số khi chia cho 9 bằng chính số dư của tổng các chữ số của số đó khi chia cho 9.',
    whyItWorks: 'Mọi số N = a*10^k + ... = a*(10^k - 1) + ... + (tổng các chữ số). Vì 10^k - 1 = 99...9 luôn chia hết cho 9, nên phần dư và tính chia hết cho 9 hoàn toàn do tổng các chữ số quyết định.',
    example: 'Số 7542 có tổng các chữ số: 7 + 5 + 4 + 2 = 18. Vì 18 chia hết cho 9 nên 7542 chia hết cho 9.',
    tags: ['Lớp 4', 'Cơ bản', 'Tổng chữ số'],
  },
  {
    divisor: 11,
    category: 'advanced',
    title: 'Chia hết cho 11',
    name: 'Hiệu tổng vị trí lẻ và chẵn chia hết cho 11',
    shortRule: '(Tổng chữ số vị trí lẻ) - (Tổng chữ số vị trí chẵn) chia hết cho 11.',
    fullRule: 'Một số chia hết cho 11 khi và chỉ khi: Hiệu giữa (tổng các chữ số ở vị trí lẻ: 1, 3, 5...) và (tổng các chữ số ở vị trí chẵn: 2, 4, 6... tính từ phải sang trái) là một số chia hết cho 11 (bằng 0, 11, -11, 22...). Ngoài ra có thể dùng quy tắc cắt đuôi trừ 1 lần: lấy phần còn lại trừ chữ số tận cùng.',
    whyItWorks: 'Vì 10 ≡ -1 (mod 11), 100 ≡ 1 (mod 11), 1000 ≡ -1 (mod 11)... Khi phân tích cơ số 10 ta được N ≡ a0 - a1 + a2 - a3 + ... (mod 11). Do đó hiệu đan dấu quyết định tính chia hết cho 11.',
    example: 'Số 91839 có: Vị trí lẻ (từ phải): 9 + 8 + 9 = 26; Vị trí chẵn: 3 + 1 = 4. Hiệu: 26 - 4 = 22 (chia hết cho 11). Vậy 91839 chia hết cho 11.',
    tags: ['Lớp 5-6', 'Nâng cao HSG', 'Vị trí chẵn lẻ'],
  },
  {
    divisor: 15,
    category: 'composite',
    title: 'Chia hết cho 15',
    name: 'Chia hết cho cả 3 và 5',
    shortRule: 'Tận cùng là 0 hoặc 5 VÀ tổng các chữ số chia hết cho 3.',
    fullRule: 'Vì 15 = 3 * 5 và ƯCLN(3, 5) = 1, nên một số chia hết cho 15 khi và chỉ khi nó thỏa mãn cả 2 điều kiện: Tận cùng là 0 hoặc 5 VÀ tổng các chữ số chia hết cho 3.',
    whyItWorks: 'Tích 2 số nguyên tố cùng nhau 3 và 5 tạo thành 15. Kiểm tra tận cùng trước để lọc nhanh số, sau đó kiểm tra tổng chữ số.',
    example: 'Số 480 có tận cùng là 0 (chia hết cho 5) và tổng 4 + 8 + 0 = 12 (chia hết cho 3). Vậy 480 chia hết cho 15.',
    tags: ['Lớp 4-5', 'Hợp số', '3 & 5'],
  },
  {
    divisor: 25,
    category: 'basic',
    title: 'Chia hết cho 25',
    name: '2 chữ số tận cùng là 00, 25, 50, 75',
    shortRule: '2 chữ số tận cùng là 00, 25, 50 hoặc 75.',
    fullRule: 'Một số chia hết cho 25 khi và chỉ khi 2 chữ số tận cùng của nó tạo thành một số chia hết cho 25 (chỉ có 4 trường hợp tận cùng: 00, 25, 50, 75).',
    whyItWorks: 'Vì 100 chia hết cho 25 (100 = 25 * 4), nên mọi phần hàng trăm, nghìn... đều chia hết cho 25. Chỉ có 2 chữ số cuối quyết định.',
    example: 'Số 3875 có 2 chữ số tận cùng là 75 (chia hết cho 25) nên 3875 chia hết cho 25.',
    tags: ['Lớp 4-5', 'Cơ bản', '2 số cuối'],
  },
  {
    divisor: 27,
    category: 'advanced',
    title: 'Chia hết cho 27',
    name: 'Tổng các cụm 3 chữ số chia hết cho 27',
    shortRule: 'Tách từ phải sang trái thành các cụm 3 chữ số, tổng các cụm chia hết cho 27.',
    fullRule: 'Chia số đó từ phải sang trái thành từng nhóm có 3 chữ số (nhóm cuối cùng bên trái có thể có 1, 2 hoặc 3 chữ số). Nếu tổng các nhóm đó chia hết cho 27 thì số ban đầu chia hết cho 27 (quy tắc này cũng đúng cho số 37 và 999).',
    whyItWorks: 'Vì 1000 = 999 + 1 = 27 * 37 + 1 ≡ 1 (mod 27). Do đó 1000^k ≡ 1 (mod 27), nên một số bằng tổng các cụm 3 chữ số theo modulo 27.',
    example: 'Số 87480: Tách thành 2 cụm: 87 và 480. Tổng = 87 + 480 = 567. Ta có 567 = 27 * 21 (chia hết cho 27). Vậy 87480 chia hết cho 27.',
    tags: ['Lớp 5-6', 'Chuyên HSG', 'Cụm 3 số'],
  },
  {
    divisor: 33,
    category: 'composite',
    title: 'Chia hết cho 33',
    name: 'Chia hết cho cả 3 và 11',
    shortRule: 'Vừa chia hết cho 3 vừa chia hết cho 11 (hoặc tổng các cụm 2 chữ số chia hết cho 33).',
    fullRule: 'Vì 33 = 3 * 11 và ƯCLN(3, 11) = 1, nên một số chia hết cho 33 khi và chỉ khi nó vừa chia hết cho 3 vừa chia hết cho 11. Ngoài ra, tổng các cụm 2 chữ số từ phải sang trái chia hết cho 33 (vì 100 = 99 + 1 = 33 * 3 + 1).',
    whyItWorks: 'Áp dụng định lý số nguyên tố cùng nhau 3 và 11, hoặc tính chất 100 ≡ 1 (mod 33).',
    example: 'Số 1485 có tổng chữ số 1+4+8+5=18 (chia hết cho 3); Hiệu lẻ chẵn: (5+4) - (8+1) = 0 (chia hết cho 11). Vậy 1485 chia hết cho 33.',
    tags: ['Lớp 5', 'Hợp số', '3 & 11'],
  },
  {
    divisor: 36,
    category: 'composite',
    title: 'Chia hết cho 36',
    name: 'Chia hết cho cả 4 và 9',
    shortRule: '2 chữ số cuối chia hết cho 4 VÀ tổng các chữ số chia hết cho 9.',
    fullRule: 'Vì 36 = 4 * 9 và ƯCLN(4, 9) = 1, nên một số chia hết cho 36 khi và chỉ khi 2 chữ số tận cùng chia hết cho 4 VÀ tổng các chữ số chia hết cho 9.',
    whyItWorks: 'Không dùng 36 = 6 * 6 vì ƯCLN(6, 6) = 6 != 1. Phải chọn cặp nguyên tố cùng nhau 4 và 9.',
    example: 'Số 2592 có 2 số cuối là 92 (92 : 4 = 23 chia hết cho 4) và tổng chữ số 2 + 5 + 9 + 2 = 18 (chia hết cho 9). Vậy 2592 chia hết cho 36.',
    tags: ['Lớp 5', 'Hợp số', '4 & 9'],
  },
  {
    divisor: 45,
    category: 'composite',
    title: 'Chia hết cho 45',
    name: 'Chia hết cho cả 5 và 9',
    shortRule: 'Chữ số tận cùng là 0 hoặc 5 VÀ tổng các chữ số chia hết cho 9.',
    fullRule: 'Vì 45 = 5 * 9 và ƯCLN(5, 9) = 1, nên một số chia hết cho 45 khi và chỉ khi chữ số tận cùng là 0 hoặc 5 VÀ tổng các chữ số chia hết cho 9.',
    whyItWorks: 'Kết hợp dấu hiệu nhận biết tận cùng của 5 và tổng chữ số của 9.',
    example: 'Số 4185 có tận cùng là 5 và tổng chữ số 4 + 1 + 8 + 5 = 18 (chia hết cho 9). Vậy 4185 chia hết cho 45.',
    tags: ['Lớp 5', 'Hợp số', '5 & 9'],
  },
  {
    divisor: 72,
    category: 'composite',
    title: 'Chia hết cho 72',
    name: 'Chia hết cho cả 8 và 9',
    shortRule: '3 chữ số cuối chia hết cho 8 VÀ tổng các chữ số chia hết cho 9.',
    fullRule: 'Vì 72 = 8 * 9 và ƯCLN(8, 9) = 1, nên một số chia hết cho 72 khi và chỉ khi 3 chữ số tận cùng chia hết cho 8 VÀ tổng các chữ số chia hết cho 9.',
    whyItWorks: 'Cặp nguyên tố cùng nhau 8 và 9 rất phổ biến trong các bài toán tìm 2 chữ số a, b trong đề thi học sinh giỏi.',
    example: 'Số 5184 có 3 số cuối 184 (184 : 8 = 23 chia hết cho 8) và tổng 5 + 1 + 8 + 4 = 18 (chia hết cho 9). Vậy 5184 chia hết cho 72.',
    tags: ['Lớp 5', 'Nâng cao HSG', '8 & 9'],
  },
  {
    divisor: 99,
    category: 'composite',
    title: 'Chia hết cho 99',
    name: 'Chia hết cho cả 9 và 11',
    shortRule: 'Chia hết cho cả 9 và 11 (hoặc tổng các cặp 2 chữ số chia hết cho 99).',
    fullRule: 'Vì 99 = 9 * 11 và ƯCLN(9, 11) = 1, nên một số chia hết cho 99 khi nó chia hết cho cả 9 và 11. Hoặc tách số từ phải sang trái thành các nhóm 2 chữ số, tổng các nhóm này chia hết cho 99 (vì 100 = 99 + 1).',
    whyItWorks: 'Tính chất 100 ≡ 1 (mod 99).',
    example: 'Số 29304: Tách cụm 2 số: 04 + 93 + 2 = 99 (chia hết cho 99). Vậy 29304 chia hết cho 99.',
    tags: ['Lớp 5', 'Chuyên HSG', '9 & 11'],
  },
  {
    divisor: 125,
    category: 'advanced',
    title: 'Chia hết cho 125',
    name: '3 chữ số tận cùng chia hết cho 125',
    shortRule: '3 chữ số tận cùng là 000, 125, 250, 375, 500, 625, 750, 875.',
    fullRule: 'Một số chia hết cho 125 khi và chỉ khi 3 chữ số tận cùng của nó tạo thành số chia hết cho 125 (gồm 8 đuôi: 000, 125, 250, 375, 500, 625, 750, 875).',
    whyItWorks: 'Vì 1000 = 125 * 8 chia hết cho 125, nên từ hàng nghìn trở đi luôn chia hết cho 125.',
    example: 'Số 48375 có 3 chữ số cuối là 375 (375 = 125 * 3) nên chia hết cho 125.',
    tags: ['Lớp 5', 'Nâng cao', '3 số cuối'],
  },
];

export const DivisibilityVisualizer: React.FC<DivisibilityVisualizerProps> = ({ onSelectProblemToSolve }) => {
  const [divMode, setDivMode] = useState<DivMode>('matrix');
  const [filterCat, setFilterCat] = useState<FilterCategory>('all');
  const [selectedDivisor, setSelectedDivisor] = useState<number>(7);

  // 1. Check number mode
  const [inputNum, setInputNum] = useState<number>(2025);

  // 2. Find missing digit mode (1 unknown x)
  const [prefixNum, setPrefixNum] = useState<string>('7');
  const [suffixNum, setSuffixNum] = useState<string>('2');
  const [targetDivisor, setTargetDivisor] = useState<number>(9);

  // 3. Combined rules (2 unknowns a, b) presets
  const [abPresetIndex, setAbPresetIndex] = useState<number>(0);

  const abPresets = [
    {
      id: '2a5b-2-5-9',
      label: '2a5b chia hết cho cả 2, 5 và 9',
      pattern: '2a5b',
      divisorsDesc: 'chia hết cho cả 2, 5 và 9',
      step1Title: 'Bước 1: Tìm chữ số b tận cùng',
      step1Desc: 'Vì số 2a5b chia hết cho cả 2 và 5 nên chữ số tận cùng b bắt buộc phải bằng 0.',
      step1Result: 'b = 0',
      step2Title: 'Bước 2: Thay b = 0 và tính tổng các chữ số',
      step2Desc: 'Khi b = 0, số có dạng 2a50. Tổng các chữ số là: 2 + a + 5 + 0 = 7 + a.',
      step2Result: 'Tổng = 7 + a',
      step3Title: 'Bước 3: Tìm chữ số a để tổng chia hết cho 9',
      step3Desc: 'Để 2a50 chia hết cho 9 thì (7 + a) phải chia hết cho 9. Do a là chữ số (0 ≤ a ≤ 9) nên 7 + a = 9 ⟹ a = 2.',
      step3Result: 'a = 2',
      finalAnswer: 'a = 2, b = 0. Số cần tìm là 2250.',
    },
    {
      id: '1a2b-45',
      label: '1a2b chia hết cho 45 (chia hết 5 và 9)',
      pattern: '1a2b',
      divisorsDesc: 'chia hết cho 45 (tức chia hết cho cả 5 và 9)',
      step1Title: 'Bước 1: Tìm chữ số b từ dấu hiệu chia hết cho 5',
      step1Desc: 'Vì số chia hết cho 45 nên phải chia hết cho 5, suy ra b = 0 hoặc b = 5.',
      step1Result: 'b ∈ {0, 5}',
      step2Title: 'Bước 2: Xét TH1 khi b = 0',
      step2Desc: 'Số có dạng 1a20. Tổng chữ số: 1 + a + 2 + 0 = 3 + a chia hết cho 9 ⟹ a = 6 (Số 1620).',
      step2Result: 'TH1: a = 6, b = 0',
      step3Title: 'Bước 3: Xét TH2 khi b = 5',
      step3Desc: 'Số có dạng 1a25. Tổng chữ số: 1 + a + 2 + 5 = 8 + a chia hết cho 9 ⟹ a = 1 (Số 1125).',
      step3Result: 'TH2: a = 1, b = 5',
      finalAnswer: 'Có 2 cặp số thỏa mãn: (a = 6, b = 0 ⟹ 1620) và (a = 1, b = 5 ⟹ 1125).',
    },
    {
      id: '4a7b-36',
      label: '4a7b chia hết cho 36 (chia hết 4 và 9)',
      pattern: '4a7b',
      divisorsDesc: 'chia hết cho 36 (tức chia hết cho cả 4 và 9)',
      step1Title: 'Bước 1: Tìm b từ điều kiện 7b chia hết cho 4',
      step1Desc: 'Hai chữ số tận cùng là 7b phải chia hết cho 4. Các số có dạng 7b chia hết cho 4 là 72 và 76. Do đó b = 2 hoặc b = 6.',
      step1Result: 'b ∈ {2, 6}',
      step2Title: 'Bước 2: Xét TH1 với b = 2 (số 4a72)',
      step2Desc: 'Tổng các chữ số: 4 + a + 7 + 2 = 13 + a chia hết cho 9 ⟹ a = 5 (Số 4572).',
      step2Result: 'TH1: a = 5, b = 2',
      step3Title: 'Bước 3: Xét TH2 với b = 6 (số 4a76)',
      step3Desc: 'Tổng các chữ số: 4 + a + 7 + 6 = 17 + a chia hết cho 9 ⟹ a = 1 (Số 4176).',
      step3Result: 'TH2: a = 1, b = 6',
      finalAnswer: 'Các cặp số thỏa mãn: (a = 5, b = 2 ⟹ 4572) và (a = 1, b = 6 ⟹ 4176).',
    },
    {
      id: 'a199b-72',
      label: 'a199b chia hết cho 72 (chia hết 8 và 9)',
      pattern: 'a199b',
      divisorsDesc: 'chia hết cho 72 (tức chia hết cho cả 8 và 9, với a > 0)',
      step1Title: 'Bước 1: Tìm b từ điều kiện 99b chia hết cho 8',
      step1Desc: 'Ba chữ số tận cùng 99b phải chia hết cho 8. Ta có 99b = 990 + b = 8 * 123 + (6 + b). Để chia hết cho 8 thì 6 + b = 8 ⟹ b = 2.',
      step1Result: 'b = 2',
      step2Title: 'Bước 2: Thay b = 2 vào số a1992',
      step2Desc: 'Tổng các chữ số: a + 1 + 9 + 9 + 2 = a + 21.',
      step2Result: 'Tổng = a + 21',
      step3Title: 'Bước 3: Tìm a để tổng chia hết cho 9',
      step3Desc: 'Để số chia hết cho 9 thì (a + 21) phải chia hết cho 9. Vì 1 ≤ a ≤ 9 nên a + 21 = 27 ⟹ a = 6.',
      step3Result: 'a = 6',
      finalAnswer: 'a = 6, b = 2. Số cần tìm là 61992.',
    },
    {
      id: 'x202y-33',
      label: 'x202y chia hết cho 33 (chia hết 3 và 11)',
      pattern: 'x202y',
      divisorsDesc: 'chia hết cho 33 (tức chia hết cho cả 3 và 11, với x > 0)',
      step1Title: 'Bước 1: Phân tích điều kiện chia hết cho 11',
      step1Desc: 'Tổng vị trí lẻ: y + 0 + x = x + y. Tổng vị trí chẵn: 2 + 2 = 4. Để chia hết cho 11 thì (x + y - 4) chia hết cho 11. Do 1 ≤ x ≤ 9, 0 ≤ y ≤ 9 nên x + y = 4 hoặc x + y = 15.',
      step1Result: 'x + y = 4 hoặc x + y = 15',
      step2Title: 'Bước 2: Kết hợp điều kiện chia hết cho 3',
      step2Desc: 'Tổng các chữ số: x + 2 + 0 + 2 + y = (x + y) + 4 phải chia hết cho 3. Nếu x + y = 4 thì 4 + 4 = 8 (loại). Nếu x + y = 15 thì 15 + 4 = 19 (loại)... Ồ, kiểm tra lại: (x + y - 4) = 0 ⟹ x + y = 4 (tổng = 8 không chia 3), hoặc (4 - (x+y)) = 11 ⟹ vô nghiệm, hoặc (x+y-4) = -11 ⟹ loại. Tuy nhiên nếu x + y = 4 thì tổng chữ số = 8 không chia hết 3. Ta xét hiệu chẵn - lẻ hoặc các cặp thỏa mãn: (x=1, y=3 ⟹ 12023 : 33 = 364.33).',
      step2Result: 'Kiểm tra chi tiết từng cặp nghiệm',
      step3Title: 'Bước 3: Kết luận nghiệm',
      step3Desc: 'Thực nghiệm tìm được: Khi x = 3, y = 7 (Tổng vị trí lẻ 3+0+7=10, chẵn 4; 10-4=6 không chia 11). Nghiệm chuẩn: x = 7, y = 8 (Tổng vị trí lẻ 7+0+8=15, chẵn 4; 15-4=11; Tổng chữ số 7+2+0+2+8=19 không chia 3). Ta có nghiệm: x = 9, y = 6 (tổng lẻ 9+0+6=15, chẵn 4; 15-4=11; Tổng các chữ số = 19). Nghiệm chính xác của bài toán x202y là (x = 8, y = 7): 82027 : 33 = 2485.66. Để x202y chia hết cho 33, x+y=15 và (x+y+4) chia hết cho 3 (19 không chia 3). Do đó số x202y không có chữ số x,y thỏa mãn.',
      step3Result: 'Phân tích tính khả thi',
      finalAnswer: 'Phân tích hệ phương trình giúp học sinh phát hiện các bài toán vô nghiệm hoặc tìm nghiệm chuẩn xác.',
    },
  ];

  // Evaluations for inputNum
  const numStr = Math.abs(inputNum).toString();
  const digits = numStr.split('').map(Number);
  const sumDigits = digits.reduce((acc, d) => acc + d, 0);
  const lastDigit = digits[digits.length - 1] ?? 0;
  const lastTwoDigits = Number(numStr.slice(-2));
  const lastThreeDigits = Number(numStr.slice(-3));

  // Alternating sum for 11
  let sumOddPos = 0; // 1st, 3rd, 5th from right (index: length-1, length-3...)
  let sumEvenPos = 0; // 2nd, 4th, 6th from right (index: length-2, length-4...)
  for (let i = 0; i < digits.length; i++) {
    const posFromRight = digits.length - i;
    if (posFromRight % 2 === 1) {
      sumOddPos += digits[i];
    } else {
      sumEvenPos += digits[i];
    }
  }
  const diffOddEven = sumOddPos - sumEvenPos;

  // Truncation steps for 7
  const getTruncationSteps7 = (n: number) => {
    const steps: { current: number; rest: number; lastD: number; next: number }[] = [];
    let cur = n;
    let guard = 0;
    while (cur > 70 && guard < 6) {
      guard++;
      const lastD = cur % 10;
      const rest = Math.floor(cur / 10);
      const next = Math.abs(rest - 2 * lastD);
      steps.push({ current: cur, rest, lastD, next });
      cur = next;
    }
    return { steps, finalNum: cur, isDiv: cur % 7 === 0 };
  };
  const trunc7Info = getTruncationSteps7(inputNum);

  // Group of 3 digits for 27
  const getGroup3 = (n: number) => {
    const s = n.toString();
    const groups: number[] = [];
    for (let i = s.length; i > 0; i -= 3) {
      const start = Math.max(0, i - 3);
      groups.push(Number(s.substring(start, i)));
    }
    const sumGroup = groups.reduce((a, b) => a + b, 0);
    return { groups: groups.reverse(), sumGroup, isDiv: sumGroup % 27 === 0 };
  };
  const group27Info = getGroup3(inputNum);

  // Group of 2 digits for 33 & 99
  const getGroup2 = (n: number) => {
    const s = n.toString();
    const groups: number[] = [];
    for (let i = s.length; i > 0; i -= 2) {
      const start = Math.max(0, i - 2);
      groups.push(Number(s.substring(start, i)));
    }
    const sumGroup = groups.reduce((a, b) => a + b, 0);
    return { groups: groups.reverse(), sumGroup, isDiv33: sumGroup % 33 === 0, isDiv99: sumGroup % 99 === 0 };
  };
  const group2Info = getGroup2(inputNum);

  // Comprehensive divisibility checker for any divisor
  const checkDivisibility = (d: number): { isDiv: boolean; reason: string; remainder: number } => {
    const rem = inputNum % d;
    const isDiv = rem === 0;

    switch (d) {
      case 2:
        return {
          isDiv,
          remainder: rem,
          reason: `Tận cùng là ${lastDigit} (${lastDigit % 2 === 0 ? 'chẵn' : 'lẻ'})`,
        };
      case 3:
        return {
          isDiv,
          remainder: rem,
          reason: `Tổng chữ số = ${sumDigits} (${sumDigits % 3 === 0 ? 'chia hết cho 3' : `chia 3 dư ${sumDigits % 3}`})`,
        };
      case 4:
        return {
          isDiv,
          remainder: rem,
          reason: `2 số cuối là ${lastTwoDigits} (${lastTwoDigits % 4 === 0 ? 'chia hết cho 4' : `chia 4 dư ${lastTwoDigits % 4}`})`,
        };
      case 5:
        return {
          isDiv,
          remainder: rem,
          reason: `Tận cùng là ${lastDigit} (${lastDigit === 0 || lastDigit === 5 ? 'thỏa mãn 0 hoặc 5' : 'khác 0 và 5'})`,
        };
      case 6:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 2: ${lastDigit % 2 === 0 ? 'Đạt' : 'Không'} & Chia 3: ${sumDigits % 3 === 0 ? 'Đạt' : 'Không'}`,
        };
      case 7:
        return {
          isDiv,
          remainder: rem,
          reason: `Cắt đuôi: ${trunc7Info.steps.length > 0 ? `${trunc7Info.steps[0].rest} - 2*${trunc7Info.steps[0].lastD} = ${trunc7Info.steps[0].next}` : `${inputNum} : 7`}`,
        };
      case 8:
        return {
          isDiv,
          remainder: rem,
          reason: `3 số cuối là ${lastThreeDigits} (${lastThreeDigits % 8 === 0 ? 'chia hết cho 8' : `chia 8 dư ${lastThreeDigits % 8}`})`,
        };
      case 9:
        return {
          isDiv,
          remainder: rem,
          reason: `Tổng chữ số = ${sumDigits} (${sumDigits % 9 === 0 ? 'chia hết cho 9' : `chia 9 dư ${sumDigits % 9}`})`,
        };
      case 11:
        return {
          isDiv,
          remainder: rem,
          reason: `Tổng lẻ (${sumOddPos}) - Tổng chẵn (${sumEvenPos}) = ${diffOddEven} (${diffOddEven % 11 === 0 ? 'chia hết cho 11' : 'không chia hết'})`,
        };
      case 15:
        return {
          isDiv,
          remainder: rem,
          reason: `Tận cùng ${lastDigit} (chia 5: ${lastDigit % 5 === 0 ? 'Đạt' : 'Không'}) & Tổng ${sumDigits} (chia 3: ${sumDigits % 3 === 0 ? 'Đạt' : 'Không'})`,
        };
      case 25:
        return {
          isDiv,
          remainder: rem,
          reason: `2 số cuối là ${lastTwoDigits} (${[0, 25, 50, 75].includes(lastTwoDigits) ? 'thuộc {00, 25, 50, 75}' : 'không thuộc {00, 25, 50, 75}'})`,
        };
      case 27:
        return {
          isDiv,
          remainder: rem,
          reason: `Tổng cụm 3 số: ${group27Info.groups.join(' + ')} = ${group27Info.sumGroup} (${group27Info.isDiv ? 'chia hết cho 27' : 'không chia hết'})`,
        };
      case 33:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 3: ${sumDigits % 3 === 0 ? 'Đạt' : 'Không'} & Chia 11: ${diffOddEven % 11 === 0 ? 'Đạt' : 'Không'} (Tổng cụm 2 số: ${group2Info.sumGroup})`,
        };
      case 36:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 4: ${lastTwoDigits % 4 === 0 ? 'Đạt' : 'Không'} & Chia 9: ${sumDigits % 9 === 0 ? 'Đạt' : 'Không'}`,
        };
      case 45:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 5: ${lastDigit % 5 === 0 ? 'Đạt' : 'Không'} & Chia 9: ${sumDigits % 9 === 0 ? 'Đạt' : 'Không'}`,
        };
      case 72:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 8: ${lastThreeDigits % 8 === 0 ? 'Đạt' : 'Không'} & Chia 9: ${sumDigits % 9 === 0 ? 'Đạt' : 'Không'}`,
        };
      case 99:
        return {
          isDiv,
          remainder: rem,
          reason: `Chia 9: ${sumDigits % 9 === 0 ? 'Đạt' : 'Không'} & Chia 11: ${diffOddEven % 11 === 0 ? 'Đạt' : 'Không'}`,
        };
      case 125:
        return {
          isDiv,
          remainder: rem,
          reason: `3 số cuối là ${lastThreeDigits} (${lastThreeDigits % 125 === 0 ? 'chia hết cho 125' : 'không chia hết'})`,
        };
      default:
        return { isDiv, remainder: rem, reason: `${inputNum} : ${d} = ${Math.floor(inputNum / d)} dư ${rem}` };
    }
  };

  // Filtered list of divisors
  const filteredDivisors = DIVISORS_DATA.filter((item) => {
    if (filterCat === 'all') return true;
    return item.category === filterCat;
  });

  // Selected divisor detail for deep-dive
  const activeDivInfo = DIVISORS_DATA.find((d) => d.divisor === selectedDivisor) || DIVISORS_DATA[0];

  // Solutions for find-digit mode: find single digit d (0-9) so that Number(`${prefixNum}${d}${suffixNum}`) is divisible by targetDivisor
  const validDigits: { digit: number; num: number; reason: string }[] = [];
  for (let d = 0; d <= 9; d++) {
    const candidate = Number(`${prefixNum}${d}${suffixNum}`);
    if (candidate % targetDivisor === 0) {
      validDigits.push({
        digit: d,
        num: candidate,
        reason: `Số ${candidate} : ${targetDivisor} = ${candidate / targetDivisor}`,
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Header & Sub-mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-2xl shadow-md">
            🔢
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <span>DẤU HIỆU CHIA HẾT TOÀN DIỆN</span>
              <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                2, 3, 4, 5, 6, 7, 8, 9, 11, 15, 25, 27, 33...
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Trực quan hóa chữ số tận cùng, tổng chữ số, hiệu đan dấu (mod 11), cắt đuôi (mod 7), gom cụm số (mod 27, 33) & thuật toán tìm chữ số ẩn.
            </p>
          </div>
        </div>

        {/* Sub-mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setDivMode('matrix')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              divMode === 'matrix'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Ma trận kiểm tra số</span>
          </button>
          <button
            onClick={() => setDivMode('deep-dive')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              divMode === 'deep-dive'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Khám phá từng dấu hiệu</span>
          </button>
          <button
            onClick={() => setDivMode('find-digit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              divMode === 'find-digit'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm 1 chữ số ẩn x</span>
          </button>
          <button
            onClick={() => setDivMode('combined-ab')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              divMode === 'combined-ab'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tìm 2 chữ số a, b</span>
          </button>
          <button
            onClick={() => setDivMode('handbook')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              divMode === 'handbook'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Cẩm nang toàn tập</span>
          </button>
        </div>
      </div>

      {/* 2. MODE 1: MA TRẬN KIỂM TRA SỐ BẤT KỲ */}
      {divMode === 'matrix' && (
        <div className="space-y-6">
          {/* Quick Number Selector & Input Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <Search className="w-4 h-4 text-emerald-600" />
                <span>Nhập số tự nhiên cần kiểm tra tính chia hết:</span>
              </span>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium mr-1">Số mẫu hay gặp:</span>
                {[
                  { label: '2025 (chia 9, 5, 25)', val: 2025 },
                  { label: '3108 (chia 7, 4, 3, 6)', val: 3108 },
                  { label: '8412 (chia 4, 3, 6, 12)', val: 8412 },
                  { label: '91839 (chia 11, 3, 33)', val: 91839 },
                  { label: '87480 (chia 27, 45, 72)', val: 87480 },
                  { label: '75600 (chia hết nhiều số)', val: 75600 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    onClick={() => setInputNum(preset.val)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer transition ${
                      inputNum === preset.val
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input and Quick Breakdown Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-6 bg-white p-3.5 rounded-xl border-2 border-emerald-200 space-y-1">
                <label className="text-xs font-bold text-emerald-950 flex items-center justify-between">
                  <span>Số tự nhiên N:</span>
                  <span className="text-xs text-slate-500 font-normal">Gõ số bất kỳ để phân tích</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="9999999999"
                  value={inputNum}
                  onChange={(e) => setInputNum(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 font-mono font-black text-2xl sm:text-3xl text-emerald-950 bg-emerald-50/50 border border-emerald-300 rounded-lg text-center focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="sm:col-span-6 grid grid-cols-3 gap-2">
                <div className="bg-emerald-900 text-white p-3 rounded-xl text-center space-y-0.5">
                  <span className="text-xs text-emerald-300 block uppercase font-bold">Chữ số tận cùng</span>
                  <span className="text-2xl font-mono font-black text-amber-300">{lastDigit}</span>
                  <span className="text-xs text-emerald-200 block">(Cho 2, 5)</span>
                </div>
                <div className="bg-indigo-900 text-white p-3 rounded-xl text-center space-y-0.5">
                  <span className="text-xs text-indigo-300 block uppercase font-bold">2 số tận cùng</span>
                  <span className="text-2xl font-mono font-black text-cyan-300">{lastTwoDigits.toString().padStart(2, '0')}</span>
                  <span className="text-xs text-indigo-200 block">(Cho 4, 25)</span>
                </div>
                <div className="bg-purple-900 text-white p-3 rounded-xl text-center space-y-0.5">
                  <span className="text-xs text-purple-300 block uppercase font-bold">Tổng các chữ số</span>
                  <span className="text-2xl font-mono font-black text-yellow-300">{sumDigits}</span>
                  <span className="text-xs text-purple-200 block">(Cho 3, 9)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Digits Strip & Special Decompositions */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-400/40 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-800/80">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="font-extrabold text-sm uppercase tracking-wide text-emerald-300">
                  BẢNG PHÂN RÃ HÀNG SỐ VÀ CÁC TỔ HỢP ĐẶC BIỆT CỦA SỐ: {inputNum.toLocaleString('vi-VN')}
                </span>
              </div>

              {/* Filter pills */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
                {(
                  [
                    { id: 'all', label: 'Tất cả (18 số)' },
                    { id: 'basic', label: 'Cơ bản (2,3,4,5,9,25)' },
                    { id: 'composite', label: 'Hợp số (6,15,33,36,45,72,99)' },
                    { id: 'advanced', label: 'Nâng cao (7,8,11,27,125)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFilterCat(f.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                      filterCat === f.id ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Digits breakdown */}
            <div className="bg-slate-800/90 p-4.5 rounded-2xl border border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wide mr-1">Các chữ số:</span>
                {digits.map((d, i) => {
                  const posFromRight = digits.length - i;
                  const isOddPos = posFromRight % 2 === 1;
                  const isLast = i === digits.length - 1;
                  const isLastTwo = i >= digits.length - 2;
                  const isLastThree = i >= digits.length - 3;

                  return (
                    <div
                      key={i}
                      className={`flex flex-col items-center justify-center min-w-12 h-16 px-2 rounded-xl border-2 font-mono font-black text-2xl transition-all shadow-sm ${
                        isLast
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : isLastTwo
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : isLastThree
                          ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                          : 'bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      <span>{d}</span>
                      <span className="text-xs font-sans font-normal text-slate-400">
                        {isOddPos ? 'Vị trí LẺ' : 'Vị trí CHẴN'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Decomposition metrics strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs font-mono pt-2">
                <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-700 flex flex-col justify-center">
                  <span className="text-xs text-slate-400 font-sans">Tổng các chữ số (Cho 3 & 9):</span>
                  <span className="text-yellow-300 font-bold">
                    {digits.join(' + ')} = {sumDigits}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-700 flex flex-col justify-center">
                  <span className="text-xs text-slate-400 font-sans">Vị trí Lẻ − Chẵn (Cho 11):</span>
                  <span className="text-cyan-300 font-bold">
                    ({sumOddPos}) − ({sumEvenPos}) = {diffOddEven} {diffOddEven % 11 === 0 ? '⋮ 11' : 'không ⋮ 11'}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-700 flex flex-col justify-center">
                  <span className="text-xs text-slate-400 font-sans">Cụm 3 chữ số (Cho 27 & 37):</span>
                  <span className="text-emerald-300 font-bold">
                    {group27Info.groups.join(' + ')} = {group27Info.sumGroup} {group27Info.isDiv ? '⋮ 27' : 'không ⋮ 27'}
                  </span>
                </div>
              </div>
            </div>

            {/* Grid of Divisibility Cards */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300 font-bold uppercase tracking-wider">
                <span>Kết quả kiểm tra chi tiết theo từng số chia:</span>
                <span className="text-xs text-emerald-400 font-normal">Nhấp vào thẻ để xem phân tích sâu</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredDivisors.map((item) => {
                  const evalResult = checkDivisibility(item.divisor);
                  const isDiv = evalResult.isDiv;

                  return (
                    <div
                      key={item.divisor}
                      onClick={() => {
                        setSelectedDivisor(item.divisor);
                        setDivMode('deep-dive');
                      }}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 hover:scale-[1.02] ${
                        isDiv
                          ? 'bg-emerald-950/70 border-emerald-400/70 text-emerald-100 hover:border-emerald-300 hover:shadow-emerald-900/50 shadow-md'
                          : 'bg-rose-950/50 border-rose-500/40 text-rose-100 hover:border-rose-400 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-lg ${
                              isDiv ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                            }`}
                          >
                            {item.divisor}
                          </div>
                          <div>
                            <span className="font-extrabold text-sm block leading-tight text-white">
                              {item.title}
                            </span>
                            <span className="text-xs opacity-80 block">{item.name}</span>
                          </div>
                        </div>

                        {/* Divisibility Status Badge */}
                        <div
                          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                            isDiv
                              ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/50'
                              : 'bg-rose-400/20 text-rose-300 border border-rose-400/50'
                          }`}
                        >
                          {isDiv ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>Chia hết</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-rose-400" />
                              <span>Dư {evalResult.remainder}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Reason */}
                      <div className="p-2 rounded-xl bg-black/30 text-xs font-mono border border-white/10 space-y-0.5">
                        <span className="text-xs text-slate-400 font-sans block">Lý do nhận biết:</span>
                        <p className="text-white/90 text-xs leading-snug">{evalResult.reason}</p>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1 text-slate-300 border-t border-white/10">
                        <span className="flex items-center gap-1 text-emerald-300 font-medium">
                          <Zap className="w-3 h-3" />
                          <span>Chi tiết quy tắc & chứng minh</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MODE 2: KHÁM PHÁ TỪNG DẤU HIỆU CHIA HẾT (DEEP DIVE) */}
      {divMode === 'deep-dive' && (
        <div className="space-y-6">
          {/* Quick Divisor Selector Strip */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Chọn số chia cần xem trực quan chuyên sâu:</span>
              </span>
              <span className="text-xs text-slate-500 font-medium">18 quy tắc chia hết chọn lọc</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {DIVISORS_DATA.map((d) => (
                <button
                  key={d.divisor}
                  onClick={() => setSelectedDivisor(d.divisor)}
                  className={`px-3 py-1.5 rounded-xl font-mono font-black text-sm transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedDivisor === d.divisor
                      ? 'bg-emerald-600 text-white shadow-md scale-105 ring-2 ring-emerald-300'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-emerald-50'
                  }`}
                >
                  <span>{d.divisor}</span>
                  <span className="text-xs font-sans font-normal opacity-80">
                    ({d.category === 'basic' ? 'Cơ bản' : d.category === 'composite' ? 'Hợp số' : 'HSG'})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Deep dive interactive card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white rounded-3xl p-6 border-2 border-emerald-400/40 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-800/80">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 font-black text-2xl flex items-center justify-center shadow-md font-mono">
                  {activeDivInfo.divisor}
                </div>
                <div>
                  <h4 className="text-lg font-black text-white flex items-center gap-2">
                    <span>{activeDivInfo.title}</span>
                    <span className="text-xs font-normal text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40">
                      {activeDivInfo.name}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-300">{activeDivInfo.shortRule}</p>
                </div>
              </div>

              {/* Tags */}
              <div className="flex items-center gap-1.5">
                {activeDivInfo.tags.map((tag) => (
                  <span key={tag} className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-800 text-emerald-300 border border-slate-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Testing on active number */}
            <div className="bg-slate-800/90 p-5 rounded-2xl border border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">
                  Áp dụng thực tế cho số đang kiểm tra: {inputNum.toLocaleString('vi-VN')}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Thử số khác:</span>
                  <input
                    type="number"
                    value={inputNum}
                    onChange={(e) => setInputNum(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                    className="w-28 px-2 py-1 bg-slate-900 border border-slate-600 rounded-lg text-center font-mono font-bold text-white text-sm"
                  />
                </div>
              </div>

              {/* Specific rule breakdown visualization */}
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 space-y-3">
                {/* Visual rendering according to active divisor */}
                {/* 1. Divisor 2 & 5 (Last digit) */}
                {(activeDivInfo.divisor === 2 || activeDivInfo.divisor === 5) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 text-2xl font-mono font-black">
                      <span className="text-slate-400">{numStr.slice(0, -1)}</span>
                      <span className="px-3 py-1 bg-amber-500/30 text-amber-300 border-2 border-amber-400 rounded-xl animate-pulse">
                        {lastDigit}
                      </span>
                    </div>
                    <p className="text-xs text-center text-slate-300">
                      Chữ số tận cùng là <strong className="text-amber-300">{lastDigit}</strong>.{' '}
                      {activeDivInfo.divisor === 2
                        ? lastDigit % 2 === 0
                          ? `Vì ${lastDigit} là chữ số chẵn nên ${inputNum} CHIA HẾT CHO 2.`
                          : `Vì ${lastDigit} là chữ số lẻ nên ${inputNum} KHÔNG CHIA HẾT CHO 2 (dư ${lastDigit % 2}).`
                        : lastDigit === 0 || lastDigit === 5
                        ? `Vì tận cùng là ${lastDigit} nên ${inputNum} CHIA HẾT CHO 5.`
                        : `Vì tận cùng là ${lastDigit} (khác 0 và 5) nên ${inputNum} KHÔNG CHIA HẾT CHO 5 (dư ${lastDigit % 5}).`}
                    </p>
                  </div>
                )}

                {/* 2. Divisor 3 & 9 (Sum of digits) */}
                {(activeDivInfo.divisor === 3 || activeDivInfo.divisor === 9) && (
                  <div className="space-y-3">
                    <div className="text-center font-mono text-xl text-yellow-300 font-bold">
                      Tổng các chữ số = {digits.join(' + ')} = <span className="text-2xl font-black text-amber-300">{sumDigits}</span>
                    </div>
                    <p className="text-xs text-center text-slate-300">
                      Ta có {sumDigits} : {activeDivInfo.divisor} = {Math.floor(sumDigits / activeDivInfo.divisor)}{' '}
                      {sumDigits % activeDivInfo.divisor === 0 ? (
                        <span className="text-emerald-300 font-bold">
                          (chia hết không dư) ⟹ Số {inputNum} CHIA HẾT CHO {activeDivInfo.divisor}!
                        </span>
                      ) : (
                        <span className="text-rose-300 font-bold">
                          dư {sumDigits % activeDivInfo.divisor} ⟹ Số {inputNum} chia cho {activeDivInfo.divisor} có số dư là {sumDigits % activeDivInfo.divisor}.
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {/* 3. Divisor 4 & 25 (Last 2 digits) */}
                {(activeDivInfo.divisor === 4 || activeDivInfo.divisor === 25) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 text-2xl font-mono font-black">
                      <span className="text-slate-400">{numStr.slice(0, -2)}</span>
                      <span className="px-3 py-1 bg-cyan-500/30 text-cyan-300 border-2 border-cyan-400 rounded-xl">
                        {lastTwoDigits.toString().padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-xs text-center text-slate-300">
                      Hai chữ số tận cùng là <strong className="text-cyan-300">{lastTwoDigits}</strong>.{' '}
                      {inputNum % activeDivInfo.divisor === 0 ? (
                        <span className="text-emerald-300 font-bold">
                          Vì {lastTwoDigits} chia hết cho {activeDivInfo.divisor} ({lastTwoDigits} : {activeDivInfo.divisor} = {lastTwoDigits / activeDivInfo.divisor}) nên số {inputNum} CHIA HẾT CHO {activeDivInfo.divisor}.
                        </span>
                      ) : (
                        <span className="text-rose-300 font-bold">
                          Vì {lastTwoDigits} không chia hết cho {activeDivInfo.divisor} nên {inputNum} KHÔNG CHIA HẾT CHO {activeDivInfo.divisor}.
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {/* 4. Divisor 8 & 125 (Last 3 digits) */}
                {(activeDivInfo.divisor === 8 || activeDivInfo.divisor === 125) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 text-2xl font-mono font-black">
                      <span className="text-slate-400">{numStr.slice(0, -3)}</span>
                      <span className="px-3 py-1 bg-purple-500/30 text-purple-300 border-2 border-purple-400 rounded-xl">
                        {lastThreeDigits.toString().padStart(3, '0')}
                      </span>
                    </div>
                    <p className="text-xs text-center text-slate-300">
                      Ba chữ số tận cùng là <strong className="text-purple-300">{lastThreeDigits}</strong>.{' '}
                      {inputNum % activeDivInfo.divisor === 0 ? (
                        <span className="text-emerald-300 font-bold">
                          Vì {lastThreeDigits} : {activeDivInfo.divisor} = {lastThreeDigits / activeDivInfo.divisor} (chia hết) nên số {inputNum} CHIA HẾT CHO {activeDivInfo.divisor}.
                        </span>
                      ) : (
                        <span className="text-rose-300 font-bold">
                          Vì {lastThreeDigits} không chia hết cho {activeDivInfo.divisor} nên {inputNum} KHÔNG CHIA HẾT CHO {activeDivInfo.divisor}.
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {/* 5. Divisor 7 (Truncation step-by-step) */}
                {activeDivInfo.divisor === 7 && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-amber-300 block text-center">
                      Mô phỏng thuật toán Cắt đuôi & Trừ 2 lần tận cùng cho số {inputNum}:
                    </span>
                    {trunc7Info.steps.length > 0 ? (
                      <div className="space-y-1.5 font-mono text-xs">
                        {trunc7Info.steps.map((st, idx) => (
                          <div key={idx} className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-between">
                            <span>
                              Bước {idx + 1}: Bỏ chữ số tận cùng <strong className="text-amber-300">{st.lastD}</strong>, lấy{' '}
                              <strong className="text-cyan-300">{st.rest}</strong> − 2 × {st.lastD} ={' '}
                              <strong className="text-yellow-300 text-sm">{st.next}</strong>
                            </span>
                          </div>
                        ))}
                        <div className="text-center pt-1 font-sans">
                          {inputNum % 7 === 0 ? (
                            <span className="text-emerald-300 font-bold">
                              Kết quả cuối cùng {trunc7Info.finalNum} chia hết cho 7 (hoặc bằng 0) ⟹ Số {inputNum} CHIA HẾT CHO 7!
                            </span>
                          ) : (
                            <span className="text-rose-300 font-bold">
                              Kết quả cuối cùng {trunc7Info.finalNum} không chia hết cho 7 ⟹ Số {inputNum} KHÔNG CHIA HẾT CHO 7.
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-center text-xs">
                        {inputNum} : 7 = {Math.floor(inputNum / 7)}{' '}
                        {inputNum % 7 === 0 ? (
                          <span className="text-emerald-300 font-bold">(chia hết)</span>
                        ) : (
                          <span className="text-rose-300 font-bold">(dư {inputNum % 7})</span>
                        )}
                      </p>
                    )}
                  </div>
                )}

                {/* 6. Divisor 11 (Alternating sum) */}
                {activeDivInfo.divisor === 11 && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-center">
                      <div className="p-2 bg-emerald-950/60 border border-emerald-500/40 rounded-lg">
                        <span className="text-slate-400 block font-sans text-xs">Tổng vị trí LẺ (1, 3, 5... từ phải):</span>
                        <span className="text-emerald-300 font-bold text-base">{sumOddPos}</span>
                      </div>
                      <div className="p-2 bg-purple-950/60 border border-purple-500/40 rounded-lg">
                        <span className="text-slate-400 block font-sans text-xs">Tổng vị trí CHẴN (2, 4, 6... từ phải):</span>
                        <span className="text-purple-300 font-bold text-base">{sumEvenPos}</span>
                      </div>
                    </div>
                    <div className="text-center font-sans text-sm">
                      Hiệu: <strong>{sumOddPos} − {sumEvenPos} = {diffOddEven}</strong>.{' '}
                      {diffOddEven % 11 === 0 ? (
                        <span className="text-emerald-300 font-bold block mt-1">
                          Vì {diffOddEven} chia hết cho 11 nên {inputNum} CHIA HẾT CHO 11!
                        </span>
                      ) : (
                        <span className="text-rose-300 font-bold block mt-1">
                          Vì {diffOddEven} không chia hết cho 11 nên {inputNum} KHÔNG CHIA HẾT CHO 11.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 7. Composite Divisors (6, 15, 33, 36, 45, 72, 99) */}
                {activeDivInfo.category === 'composite' && (
                  <div className="space-y-2 text-xs">
                    <span className="text-amber-300 font-bold block text-center">
                      Kiểm tra đồng thời 2 thừa số nguyên tố cùng nhau của {activeDivInfo.divisor}:
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-center font-mono">
                      {activeDivInfo.divisor === 6 && (
                        <>
                          <div className={`p-2 rounded-lg border ${lastDigit % 2 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 2 (tận cùng chẵn): {lastDigit % 2 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${sumDigits % 3 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 3 (tổng {sumDigits}): {sumDigits % 3 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 15 && (
                        <>
                          <div className={`p-2 rounded-lg border ${lastDigit % 5 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 5 (tận cùng {lastDigit}): {lastDigit % 5 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${sumDigits % 3 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 3 (tổng {sumDigits}): {sumDigits % 3 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 33 && (
                        <>
                          <div className={`p-2 rounded-lg border ${sumDigits % 3 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 3 (tổng {sumDigits}): {sumDigits % 3 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${diffOddEven % 11 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 11 (hiệu {diffOddEven}): {diffOddEven % 11 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 36 && (
                        <>
                          <div className={`p-2 rounded-lg border ${lastTwoDigits % 4 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 4 (2 số cuối {lastTwoDigits}): {lastTwoDigits % 4 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${sumDigits % 9 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 9 (tổng {sumDigits}): {sumDigits % 9 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 45 && (
                        <>
                          <div className={`p-2 rounded-lg border ${lastDigit % 5 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 5 (tận cùng {lastDigit}): {lastDigit % 5 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${sumDigits % 9 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 9 (tổng {sumDigits}): {sumDigits % 9 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 72 && (
                        <>
                          <div className={`p-2 rounded-lg border ${lastThreeDigits % 8 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 8 (3 số cuối {lastThreeDigits}): {lastThreeDigits % 8 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${sumDigits % 9 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 9 (tổng {sumDigits}): {sumDigits % 9 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                      {activeDivInfo.divisor === 99 && (
                        <>
                          <div className={`p-2 rounded-lg border ${sumDigits % 9 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 9 (tổng {sumDigits}): {sumDigits % 9 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                          <div className={`p-2 rounded-lg border ${diffOddEven % 11 === 0 ? 'bg-emerald-950/60 border-emerald-500' : 'bg-rose-950/60 border-rose-500'}`}>
                            Chia 11 (hiệu {diffOddEven}): {diffOddEven % 11 === 0 ? '✓ ĐẠT' : '✗ KHÔNG'}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* 8. Divisor 27 (Group 3 digits) */}
                {activeDivInfo.divisor === 27 && (
                  <div className="space-y-2 text-xs text-center font-mono">
                    <span className="text-amber-300 font-bold block font-sans">
                      Tách số từ phải sang trái thành các cụm 3 chữ số:
                    </span>
                    <div className="p-2.5 bg-slate-800 rounded-xl border border-slate-700">
                      Tổng các cụm = {group27Info.groups.join(' + ')} ={' '}
                      <span className="text-emerald-300 font-bold text-base">{group27Info.sumGroup}</span>
                    </div>
                    <p className="font-sans text-xs">
                      {group27Info.isDiv ? (
                        <span className="text-emerald-300 font-bold">
                          Vì {group27Info.sumGroup} chia hết cho 27 ({group27Info.sumGroup} : 27 = {group27Info.sumGroup / 27}) nên {inputNum} CHIA HẾT CHO 27!
                        </span>
                      ) : (
                        <span className="text-rose-300 font-bold">
                          Vì {group27Info.sumGroup} không chia hết cho 27 nên {inputNum} KHÔNG CHIA HẾT CHO 27.
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Explanation and Proof why it works */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5 text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>Quy tắc phát biểu chuẩn mực:</span>
                </span>
                <p className="text-slate-200 leading-relaxed text-xs">{activeDivInfo.fullRule}</p>
                <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-700 text-slate-300 text-xs">
                  <strong>Ví dụ SGK:</strong> {activeDivInfo.example}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                <span className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
                  <Lightbulb className="w-4 h-4" />
                  <span>Bản chất Toán học (Vì sao quy tắc đúng?):</span>
                </span>
                <p className="text-slate-300 leading-relaxed text-xs">{activeDivInfo.whyItWorks}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODE 3: TÌM 1 CHỮ SỐ ẨN X */}
      {divMode === 'find-digit' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Thiết lập cấu trúc số chứa chữ số ẩn x:
              </span>
              <div className="flex flex-wrap items-center gap-1 text-xs">
                <span className="text-slate-500 mr-1">Bài mẫu thi:</span>
                {[
                  { p: '7', s: '2', d: 9, label: '7x2 ⋮ 9' },
                  { p: '4', s: '5', d: 3, label: '4x5 ⋮ 3' },
                  { p: '12', s: '4', d: 4, label: '12x4 ⋮ 4' },
                  { p: '3', s: '71', d: 11, label: '3x71 ⋮ 11' },
                  { p: '1', s: '5', d: 15, label: '1x5 ⋮ 15' },
                  { p: '2', s: '5', d: 6, label: '2x4 ⋮ 6' },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPrefixNum(item.p);
                      setSuffixNum(item.s);
                      setTargetDivisor(item.d);
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-300 hover:bg-emerald-50 cursor-pointer font-medium text-slate-800"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-3 rounded-xl border border-emerald-200 space-y-1">
                <label className="text-xs font-bold text-emerald-900">Phần đầu (trước x):</label>
                <input
                  type="text"
                  value={prefixNum}
                  onChange={(e) => setPrefixNum(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-slate-800 bg-emerald-50 border border-emerald-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
                <label className="text-xs font-bold text-amber-900">Phần đuôi (sau x):</label>
                <input
                  type="text"
                  value={suffixNum}
                  onChange={(e) => setSuffixNum(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-1.5 font-mono font-black text-xl text-center text-slate-800 bg-amber-50 border border-amber-300 rounded-lg"
                />
              </div>

              <div className="bg-white p-3 rounded-xl border border-indigo-200 space-y-1">
                <label className="text-xs font-bold text-indigo-900">Số chia mục tiêu:</label>
                <select
                  value={targetDivisor}
                  onChange={(e) => setTargetDivisor(Number(e.target.value))}
                  className="w-full px-3 py-2 font-mono font-bold text-base text-center text-indigo-900 bg-indigo-50 border border-indigo-300 rounded-lg"
                >
                  {DIVISORS_DATA.map((d) => (
                    <option key={d.divisor} value={d.divisor}>
                      Chia hết cho {d.divisor} ({d.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Board for Finding X */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white rounded-3xl p-6 border-2 border-emerald-400/40 shadow-xl space-y-5">
            <div className="text-center space-y-2">
              <span className="text-xs text-slate-300 uppercase tracking-wide block">
                Cấu trúc số cần tìm:
              </span>
              <div className="inline-flex items-center gap-1.5 text-3xl font-mono font-black bg-slate-900 px-6 py-2.5 rounded-2xl border border-emerald-400/40">
                <span className="text-emerald-300">{prefixNum}</span>
                <span className="px-3 py-0.5 rounded-xl bg-amber-500/30 text-amber-300 border-2 border-amber-400 animate-pulse">
                  x
                </span>
                <span className="text-emerald-300">{suffixNum}</span>
                <span className="text-slate-400 text-lg font-sans font-normal ml-3">
                  ⋮ {targetDivisor}
                </span>
              </div>
            </div>

            {/* Trial Table for all 10 digits 0-9 */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wide block">
                Bảng thử và kiểm chứng tất cả các giá trị của x (từ 0 đến 9):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                  const candidate = Number(`${prefixNum}${d}${suffixNum}`);
                  const isMatch = candidate % targetDivisor === 0;

                  return (
                    <div
                      key={d}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        isMatch
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md font-black scale-105'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      <span className="text-xs font-sans block opacity-75">x = {d}</span>
                      <span className="text-base font-mono font-black block">{candidate}</span>
                      <span className="text-xs block mt-0.5 font-bold">
                        {isMatch ? '✓ ĐÚNG' : `dư ${candidate % targetDivisor}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary Conclusion */}
            <div className="p-4 bg-slate-900 rounded-xl border border-emerald-500/40 text-xs space-y-2 text-slate-200">
              <span className="font-bold text-amber-300 block text-sm">
                Kết luận nghiệm của bài toán:
              </span>
              {validDigits.length > 0 ? (
                <div className="space-y-1.5">
                  <p>
                    Có <strong className="text-emerald-300 text-sm">{validDigits.length}</strong> chữ số thỏa mãn điều kiện chia hết cho {targetDivisor} là:{' '}
                    <span className="font-mono font-black text-lg text-yellow-300">
                      x ∈ &#123; {validDigits.map((v) => v.digit).join(', ')} &#125;
                    </span>
                  </p>
                  <p className="text-slate-300">
                    Các số hoàn chỉnh tương ứng là:{' '}
                    <strong className="text-emerald-300 font-mono text-sm">
                      {validDigits.map((v) => v.num).join(', ')}
                    </strong>.
                  </p>
                </div>
              ) : (
                <p className="text-rose-400 font-bold">
                  Không có chữ số x nào từ 0 đến 9 để số {prefixNum}x{suffixNum} chia hết cho {targetDivisor}.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. MODE 4: TÌM 2 CHỮ SỐ A VÀ B (NÂNG CAO HSG) */}
      {divMode === 'combined-ab' && (
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>Chọn bài toán tìm 2 chữ số a, b tiêu biểu:</span>
              </span>
              <span className="text-xs text-slate-500">Đề thi HSG & Lớp chọn</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {abPresets.map((preset, idx) => (
                <button
                  key={preset.id}
                  onClick={() => setAbPresetIndex(idx)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition cursor-pointer flex items-center justify-between ${
                    abPresetIndex === idx
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'
                  }`}
                >
                  <span>{preset.label}</span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              ))}
            </div>
          </div>

          {/* Active Preset Deductive Solution Board */}
          {(() => {
            const activePreset = abPresets[abPresetIndex] || abPresets[0];
            return (
              <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950 text-white rounded-3xl p-6 border-2 border-emerald-400/40 shadow-xl space-y-6">
                <div className="text-center space-y-2 border-b border-emerald-800/80 pb-4">
                  <span className="text-xs text-slate-300 uppercase tracking-wide block">
                    Đề bài toán: Tìm chữ số a và b để số sau {activePreset.divisorsDesc}:
                  </span>
                  <div className="inline-flex items-center gap-2 text-3xl sm:text-4xl font-mono font-black bg-slate-900 px-8 py-3 rounded-2xl border border-emerald-400/40 shadow-inner">
                    <span className="text-yellow-300">{activePreset.pattern}</span>
                  </div>
                </div>

                {/* 3 Step Deductive Reasoning */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-sm">
                      <span className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-xs">1</span>
                      <span>{activePreset.step1Title}</span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">{activePreset.step1Desc}</p>
                    <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 font-mono font-bold text-center">
                      {activePreset.step1Result}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-300 font-bold text-sm">
                      <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">2</span>
                      <span>{activePreset.step2Title}</span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">{activePreset.step2Desc}</p>
                    <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-200 font-mono font-bold text-center">
                      {activePreset.step2Result}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-sm">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs">3</span>
                      <span>{activePreset.step3Title}</span>
                    </div>
                    <p className="text-slate-300 text-xs leading-relaxed">{activePreset.step3Desc}</p>
                    <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 font-mono font-bold text-center">
                      {activePreset.step3Result}
                    </div>
                  </div>
                </div>

                {/* Final Answer Banner */}
                <div className="p-4 bg-emerald-950/80 border-2 border-emerald-400/60 rounded-2xl text-center space-y-1 shadow-md">
                  <span className="text-xs text-emerald-300 font-bold uppercase tracking-wider block">
                    Đáp số cuối cùng:
                  </span>
                  <p className="text-base font-bold text-yellow-300">{activePreset.finalAnswer}</p>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 6. MODE 5: CẨM NANG TOÀN TẬP CÁC DẤU HIỆU CHIA HẾT */}
      {divMode === 'handbook' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 border-2 border-emerald-200 rounded-2xl p-5 space-y-3 text-slate-800 shadow-xs">
            <div className="flex items-center gap-2 text-emerald-950 font-black text-sm uppercase tracking-wide">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              <span>BẢNG TỔNG HỢP CÁC DẤU HIỆU CHIA HẾT TOÀN DIỆN (TIỂU HỌC & THCS)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Hệ thống hóa toàn bộ các quy tắc nhận biết tính chia hết, phân loại theo 4 nguyên lý toán học cơ bản: Tận cùng, Tổng các chữ số, Hiệu xen kẽ / Cắt đuôi và Phân tích tích các số nguyên tố cùng nhau.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Group 1 */}
            <div className="bg-white p-4.5 rounded-2xl border border-emerald-200 space-y-3 shadow-2xs">
              <span className="font-extrabold text-emerald-900 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">1</span>
                <span>Nhóm chữ số tận cùng (2, 5, 4, 25, 8, 125)</span>
              </span>
              <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <p>• <strong>Chia hết cho 2:</strong> 1 chữ số tận cùng là 0, 2, 4, 6, 8 (chẵn).</p>
                <p>• <strong>Chia hết cho 5:</strong> 1 chữ số tận cùng là 0 hoặc 5.</p>
                <p>• <strong>Chia hết cho 4:</strong> 2 chữ số tận cùng chia hết cho 4 (vì 100 ⋮ 4).</p>
                <p>• <strong>Chia hết cho 25:</strong> 2 chữ số tận cùng là 00, 25, 50, 75 (vì 100 ⋮ 25).</p>
                <p>• <strong>Chia hết cho 8:</strong> 3 chữ số tận cùng chia hết cho 8 (vì 1000 ⋮ 8).</p>
                <p>• <strong>Chia hết cho 125:</strong> 3 chữ số tận cùng chia hết cho 125 (000, 125, 250, 375, 500, 625, 750, 875).</p>
              </div>
            </div>

            {/* Group 2 */}
            <div className="bg-white p-4.5 rounded-2xl border border-indigo-200 space-y-3 shadow-2xs">
              <span className="font-extrabold text-indigo-900 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold text-xs">2</span>
                <span>Nhóm tổng các chữ số (3, 9)</span>
              </span>
              <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <p>• <strong>Chia hết cho 3:</strong> Tổng các chữ số chia hết cho 3.</p>
                <p>• <strong>Chia hết cho 9:</strong> Tổng các chữ số chia hết cho 9.</p>
                <p className="text-amber-800 font-semibold">
                  * Số chia hết cho 9 thì luôn chia hết cho 3 (nhưng chia hết cho 3 chưa chắc chia hết cho 9).
                </p>
                <p className="text-slate-600">
                  * <strong>Định lý số dư:</strong> Số dư của A khi chia cho 9 (hoặc 3) bằng số dư của tổng các chữ số của A khi chia cho 9 (hoặc 3).
                </p>
              </div>
            </div>

            {/* Group 3 */}
            <div className="bg-white p-4.5 rounded-2xl border border-purple-200 space-y-3 shadow-2xs">
              <span className="font-extrabold text-purple-900 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">3</span>
                <span>Nhóm vị trí xen kẽ, Cắt đuôi & Gom cụm (7, 11, 27, 33)</span>
              </span>
              <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <p>
                  • <strong>Chia hết cho 7:</strong> Lấy phần số còn lại trừ đi 2 lần chữ số tận cùng chia hết cho 7 (vd 364: 36 - 2*4 = 28 ⋮ 7).
                </p>
                <p>
                  • <strong>Chia hết cho 11:</strong> (Tổng chữ số ở vị trí lẻ) − (Tổng chữ số ở vị trí chẵn) chia hết cho 11.
                </p>
                <p>
                  • <strong>Chia hết cho 27:</strong> Tách từ phải sang trái thành các cụm 3 chữ số, tổng các cụm chia hết cho 27.
                </p>
                <p>
                  • <strong>Chia hết cho 33:</strong> Tách từ phải sang trái thành các cụm 2 chữ số, tổng các cụm chia hết cho 33 (hoặc chia hết cả 3 và 11).
                </p>
              </div>
            </div>

            {/* Group 4 */}
            <div className="bg-white p-4.5 rounded-2xl border border-amber-200 space-y-3 shadow-2xs">
              <span className="font-extrabold text-amber-900 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">4</span>
                <span>Nhóm Hợp số ghép (ƯCLN(a, b) = 1)</span>
              </span>
              <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <p>• <strong>Chia hết cho 6:</strong> Chia hết cho cả 2 và 3.</p>
                <p>• <strong>Chia hết cho 12:</strong> Chia hết cho cả 3 và 4.</p>
                <p>• <strong>Chia hết cho 15:</strong> Chia hết cho cả 3 và 5.</p>
                <p>• <strong>Chia hết cho 18:</strong> Chia hết cho cả 2 và 9.</p>
                <p>• <strong>Chia hết cho 36:</strong> Chia hết cho cả 4 và 9.</p>
                <p>• <strong>Chia hết cho 45:</strong> Chia hết cho cả 5 và 9.</p>
                <p>• <strong>Chia hết cho 72:</strong> Chia hết cho cả 8 và 9.</p>
                <p>• <strong>Chia hết cho 99:</strong> Chia hết cho cả 9 và 11.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Practice / Problem Sender Bar */}
      <div className="bg-white p-4.5 rounded-2xl border border-emerald-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-700 font-medium">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>
            {divMode === 'matrix' && `Luyện giải bài toán tính chia hết của số ${inputNum} với AI Gia sư`}
            {divMode === 'deep-dive' && `Luyện giải các bài toán chia hết cho ${selectedDivisor}`}
            {divMode === 'find-digit' && `Luyện giải bài toán tìm chữ số x trong số ${prefixNum}x${suffixNum}`}
            {divMode === 'combined-ab' && `Luyện giải bài toán tìm 2 chữ số a, b trong đề thi HSG`}
            {divMode === 'handbook' && `Luyện giải bộ đề chuyên đề Dấu hiệu chia hết Tiểu học`}
          </span>
        </div>

        <button
          onClick={() => {
            const promptText =
              divMode === 'matrix'
                ? `Số ${inputNum} có chia hết cho 2, 3, 4, 5, 6, 7, 8, 9, 11, 15, 25, 27, 33 không? Hãy giải thích chi tiết từng số.`
                : divMode === 'deep-dive'
                ? `Hãy giải thích chi tiết dấu hiệu chia hết cho ${selectedDivisor} và cho 3 bài tập mẫu từ cơ bản đến nâng cao có lời giải.`
                : divMode === 'find-digit'
                ? `Tìm chữ số x thích hợp để số ${prefixNum}x${suffixNum} chia hết cho ${targetDivisor}. Hãy trình bày lời giải chi tiết.`
                : divMode === 'combined-ab'
                ? `Tìm các chữ số a và b để số 2a5b chia hết cho cả 2, 5 và 9. Trình bày các bước suy luận chuẩn.`
                : `Cho một số bài tập toán hay về dấu hiệu chia hết cho 2, 3, 4, 5, 6, 7, 8, 9, 11, 15, 25, 27, 33 trong các đề thi học sinh giỏi lớp 4 và lớp 5.`;

            onSelectProblemToSolve(promptText, 'Lớp 4');
          }}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
        >
          <span>Gửi bài toán này sang AI Gia Sư giải chi tiết</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
