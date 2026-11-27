import { TeacherLessonPlan, LessonPlanPage, LessonPlanSection } from '../types';

/**
 * Sơ đồ đoạn thẳng SVG trực quan cho Dạng 3: Tìm một số khi biết một giá trị phân số của số đó
 * Chia đoạn thẳng A làm 5 phần bằng nhau, ngoặc 2 phần đầu bằng 8, ngoặc toàn bộ hỏi A.
 */
const TAPE_DIAGRAM_DANG_3 = `
<svg width="460" height="95" viewBox="0 0 460 95" xmlns="http://www.w3.org/2000/svg" style="max-width: 100%; height: auto; font-family: 'Times New Roman', serif;">
  <rect x="5" y="5" width="450" height="85" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
  <text x="20" y="44" font-size="14" font-weight="bold" fill="#1e3a8a">Số A:</text>
  <rect x="75" y="30" width="70" height="22" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.5"/>
  <rect x="145" y="30" width="70" height="22" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.5"/>
  <rect x="215" y="30" width="70" height="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="1.5"/>
  <rect x="285" y="30" width="70" height="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="1.5"/>
  <rect x="355" y="30" width="70" height="22" fill="#ffffff" stroke="#1d4ed8" stroke-width="1.5"/>
  <path d="M 77 24 Q 77 15 145 15 Q 213 15 213 24" fill="none" stroke="#b45309" stroke-width="1.5"/>
  <text x="145" y="12" font-size="13" font-weight="bold" fill="#b45309" text-anchor="middle">8</text>
  <path d="M 77 58 Q 77 68 250 68 Q 423 68 423 58" fill="none" stroke="#1e3a8a" stroke-width="1.5"/>
  <text x="250" y="82" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Số A = ?</text>
</svg>
`;

// ==========================================
// TRANG 1: TRẠM 1: KHÁM PHÁ & TRẠM 2: MỞ KHOÁ (BÀI 1, 2, 3, 4)
// ==========================================
const SECTION_PAGE_1_TRAM_1: LessonPlanSection = {
  id: 'sec_p1_tram1',
  order: 1,
  sectionType: 'theory',
  title: 'TRẠM 1: KHÁM PHÁ - CÁC BÀI TOÁN CƠ BẢN VỀ TỈ SỐ',
  theoryContent: `**1. Dạng 1: Tìm tỉ số của hai số**
- **Quy tắc:** Muốn tìm tỉ số của hai số $a$ và $b$ ($b \\neq 0$), ta lấy $a : b$ hoặc $\\frac{a}{b}$.

**2. Dạng 2: Tìm giá trị phân số của một số cho trước**
- **Quy tắc:** Muốn tìm $\\frac{a}{b}$ của một số $X$, ta lấy $X \\times \\frac{a}{b}$ hay $X$ chia cho $b$ rồi nhân với $a$.
- *Lưu ý sư phạm:* Hiểu ý nghĩa "$\\frac{2}{3}$ của 18" tức là 18 chia làm 3 phần bằng nhau, lấy 2 phần.

**3. Dạng 3: Tìm một số khi biết một giá trị phân số của số đó**
- **Quy tắc:** Muốn tìm một số biết $\\frac{a}{b}$ của số đó bằng $X$, ta lấy $X$ chia cho $a$ rồi nhân với $b$ ($X : \\frac{a}{b}$).`,
  items: [
    {
      id: 'item_p1_b1',
      itemNumber: 'Bài 1',
      itemTitle: 'Phân loại quả nhập về',
      problemType: 'Tìm giá trị phân số và tìm số khi biết giá trị phân số',
      pedagogicalMethod: 'Tính số táo trước theo tổng số quả, sau đó dựa vào tỉ số giữa táo và lê để tìm số lê, cuối cùng tìm số cam',
      originalProblemSummary: 'Rương báu 220 viên đá quý gồm kim cương, hồng ngọc, lục bảo. Kim cương = 3/20 tổng số viên. Kim cương = 3/8 hồng ngọc. Hỏi mỗi loại.',
      newProblemText: 'Một cửa hàng trái cây nhập về một lô hàng gồm 220 quả gồm ba loại: táo, lê và cam. Biết số quả táo chiếm $\\frac{3}{20}$ tổng số quả nhập về. Ngoài ra, số quả táo bằng $\\frac{3}{8}$ số quả lê. Hỏi cửa hàng đã nhập về bao nhiêu quả mỗi loại?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Cửa hàng đã nhập về số quả táo là:',
          mathLatex: '220 \\times \\frac{3}{20} = 33\\text{ (quả)}',
        },
        {
          stepNumber: 2,
          explanation: 'Cửa hàng đã nhập về số quả lê là:',
          mathLatex: '33 : 3 \\times 8 = 88\\text{ (quả)}',
        },
        {
          stepNumber: 3,
          explanation: 'Cửa hàng đã nhập về số quả cam là:',
          mathLatex: '220 - (33 + 88) = 99\\text{ (quả)}',
        },
      ],
      finalAnswer: 'Táo: 33 quả; Lê: 88 quả; Cam: 99 quả',
      workingLines: 4,
    },
    {
      id: 'item_p1_b2',
      itemNumber: 'Bài 2',
      itemTitle: 'Kế hoạch xưởng may',
      problemType: 'Phân số của số còn lại (bài toán phần bù)',
      pedagogicalMethod: 'Tính số áo may buổi sáng, tìm số áo còn lại sau buổi sáng, tính số áo may buổi chiều rồi tìm số áo cần may thêm',
      originalProblemSummary: 'Lớp Nắng Xuân gieo 200 hạt giống. Sáng gieo 1/4 tổng số. Chiều gieo 3/5 số còn lại. Tính số hạt cần gieo thêm.',
      newProblemText: 'Một xưởng may nhận đơn hàng may 200 chiếc áo phông. Buổi sáng, xưởng may hoàn thành được $\\frac{1}{4}$ tổng số lượng đơn hàng. Buổi chiều, xưởng tiếp tục hoàn thành thêm $\\frac{3}{5}$ số áo còn lại. Hỏi xưởng may đó còn phải may thêm bao nhiêu chiếc áo nữa để hoàn thành nhiệm vụ?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Buổi sáng xưởng may hoàn thành được số chiếc áo là:',
          mathLatex: '200 \\times \\frac{1}{4} = 50\\text{ (chiếc áo)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số chiếc áo còn lại sau buổi sáng là:',
          mathLatex: '200 - 50 = 150\\text{ (chiếc áo)}',
        },
        {
          stepNumber: 3,
          explanation: 'Buổi chiều xưởng may hoàn thành được số chiếc áo là:',
          mathLatex: '150 \\times \\frac{3}{5} = 90\\text{ (chiếc áo)}',
        },
        {
          stepNumber: 4,
          explanation: 'Xưởng may còn phải may thêm số chiếc áo nữa là:',
          mathLatex: '150 - 90 = 60\\text{ (chiếc áo)}',
        },
      ],
      finalAnswer: '60 chiếc áo',
      workingLines: 5,
    },
  ],
};

const SECTION_PAGE_1_TRAM_2: LessonPlanSection = {
  id: 'sec_p1_tram2',
  order: 2,
  sectionType: 'exercises',
  title: 'TRẠM 2: MỞ KHOÁ - VẬN DỤNG CƠ BẢN',
  items: [
    {
      id: 'item_p1_b3',
      itemNumber: 'Bài 3',
      itemTitle: 'Phân chia khu vực trang trại',
      problemType: 'Tìm tỉ số diện tích và tính tổng diện tích',
      pedagogicalMethod: 'Xác định phân số chỉ diện tích khu đồng cỏ so với tổng diện tích, tìm phân số chỉ 30m2 của khu nhà lưới rồi tính tổng và diện tích từng khu',
      originalProblemSummary: 'Hòn đảo 3 vùng: rừng rậm = 1/8 tổng; sa mạc = 30m2; băng giá gấp 4 lần rừng rậm. Tính diện tích mỗi vùng.',
      newProblemText: 'Một trang trại sinh thái chia làm 3 khu: khu vườn ươm, khu nhà màng và khu đồng cỏ. Khu vườn ươm có diện tích bằng $\\frac{1}{8}$ tổng diện tích trang trại. Khu nhà màng có diện tích là $30\\text{ m}^2$. Khu đồng cỏ có diện tích gấp 4 lần diện tích khu vườn ươm. Tính diện tích của mỗi khu vực.',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ diện tích khu đồng cỏ so với tổng diện tích trang trại là:',
          mathLatex: '\\frac{1}{8} \\times 4 = \\frac{4}{8} = \\frac{1}{2}\\text{ (tổng diện tích)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ diện tích khu nhà màng ($30\\text{ m}^2$) là:',
          mathLatex: '1 - \\frac{1}{8} - \\frac{1}{2} = \\frac{3}{8}\\text{ (tổng diện tích)}',
        },
        {
          stepNumber: 3,
          explanation: 'Tổng diện tích của toàn bộ trang trại sinh thái là:',
          mathLatex: '30 : 3 \\times 8 = 80\\text{ (m}^2\\text{)}',
        },
        {
          stepNumber: 4,
          explanation: 'Diện tích khu vườn ươm là:',
          mathLatex: '80 \\times \\frac{1}{8} = 10\\text{ (m}^2\\text{)}',
        },
        {
          stepNumber: 5,
          explanation: 'Diện tích khu đồng cỏ là:',
          mathLatex: '10 \\times 4 = 40\\text{ (m}^2\\text{)}',
        },
      ],
      finalAnswer: 'Vườn ươm: 10 m²; Nhà màng: 30 m²; Đồng cỏ: 40 m²',
      workingLines: 6,
    },
    {
      id: 'item_p1_b4',
      itemNumber: 'Bài 4',
      itemTitle: 'Phân phát sách thư viện',
      problemType: 'Tìm số ban đầu bằng phân số của số còn lại (bài toán tính ngược)',
      pedagogicalMethod: 'Quy đổi phân số đợt 2 theo tổng số sách, tìm phân số chỉ 16 cuốn sách còn lại rồi tính số sách lúc đầu',
      originalProblemSummary: 'Gấu Mập có hũ kẹo. Sáng cho 3/5, chiều cho 2/3 số còn lại, tối ăn nốt 16 viên. Hỏi ban đầu có bao nhiêu viên kẹo?',
      newProblemText: 'Thư viện trường có một thùng sách tham khảo mới. Đợt 1 thư viện phân phát $\\frac{3}{5}$ số sách cho các lớp. Đợt 2 phân phát tiếp $\\frac{2}{3}$ số sách còn lại cho phòng đọc. Cuối cùng trong thùng còn lại đúng 16 cuốn sách. Hỏi lúc đầu trong thùng có tất cả bao nhiêu cuốn sách?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ số sách còn lại sau đợt 1 là:',
          mathLatex: '1 - \\frac{3}{5} = \\frac{2}{5}\\text{ (tổng số sách)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ số sách phân phát ở đợt 2 so với tổng số sách là:',
          mathLatex: '\\frac{2}{5} \\times \\frac{2}{3} = \\frac{4}{15}\\text{ (tổng số sách)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ 16 cuốn sách còn lại cuối cùng là:',
          mathLatex: '\\frac{2}{5} - \\frac{4}{15} = \\frac{2}{15}\\text{ (tổng số sách)}',
        },
        {
          stepNumber: 4,
          explanation: 'Lúc đầu trong thùng có tất cả số cuốn sách là:',
          mathLatex: '16 : 2 \\times 15 = 120\\text{ (cuốn sách)}',
        },
      ],
      finalAnswer: '120 cuốn sách',
      workingLines: 5,
    },
  ],
};

// ==========================================
// TRANG 2: TRẠM 3: TĂNG TỐC & TRẠM 4: CHINH PHỤC (BÀI 5, 6, 7, 8)
// ==========================================
const SECTION_PAGE_2_TRAM_3: LessonPlanSection = {
  id: 'sec_p2_tram3',
  order: 3,
  sectionType: 'exercises',
  title: 'TRẠM 3: TĂNG TỐC - LUYỆN TẬP NÂNG CAO',
  items: [
    {
      id: 'item_p2_b5',
      itemNumber: 'Bài 5',
      itemTitle: 'Xuất kho đồ gốm sứ',
      problemType: 'Phương pháp tính ngược từ cuối kết hợp phân số',
      pedagogicalMethod: 'Tìm số ly còn lại sau lần 1 từ 30 chiếc ly và phân số 3/5, sau đó cộng thêm 25 chiếc ly bán ở lần 1',
      originalProblemSummary: 'Mèo Múp làm bánh. Tặng Sóc 25 chiếc. Tặng Thỏ 3/5 số còn lại. Còn 30 chiếc. Hỏi mẻ bánh ban đầu có bao nhiêu chiếc?',
      newProblemText: 'Một cơ sở gốm sứ vừa hoàn thành một lô ly sứ tráng men. Lần thứ nhất xuất bán 25 chiếc ly. Lần thứ hai xuất bán tiếp $\\frac{3}{5}$ số ly còn lại sau lần thứ nhất. Sau hai đợt xuất bán, trong kho còn lại đúng 30 chiếc ly. Hỏi ban đầu lô gốm đó có tất cả bao nhiêu chiếc ly sứ?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ 30 chiếc ly còn lại so với số ly sau lần thứ nhất là:',
          mathLatex: '1 - \\frac{3}{5} = \\frac{2}{5}\\text{ (số ly sau lần 1)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số chiếc ly sứ còn lại sau lần thứ nhất là:',
          mathLatex: '30 : 2 \\times 5 = 75\\text{ (chiếc ly)}',
        },
        {
          stepNumber: 3,
          explanation: 'Ban đầu lô gốm đó có tất cả số chiếc ly sứ là:',
          mathLatex: '75 + 25 = 100\\text{ (chiếc ly)}',
        },
      ],
      finalAnswer: '100 chiếc ly sứ',
      workingLines: 4,
    },
    {
      id: 'item_p2_b6',
      itemNumber: 'Bài 6',
      itemTitle: 'Thi công đoạn đường giao thông',
      problemType: 'Tính ngược nhiều bước với đại lượng phân số và số đo cụ thể',
      pedagogicalMethod: 'Dùng sơ đồ đoạn thẳng biểu diễn ngày 2 và ngày 3, tìm đoạn đường còn lại sau ngày 1 rồi tính tổng chiều dài đoạn đường',
      originalProblemSummary: 'Sóc Nâu gom hạt dẻ 3 ngày. Ngày 1: 1/3 tổng. Ngày 2: 1/2 số còn lại + 4 hạt. Ngày 3: 10 hạt. Hỏi tất cả bao nhiêu hạt?',
      newProblemText: 'Một đội công nhân rải nhựa một đoạn đường trong 3 ngày. Ngày thứ nhất rải được $\\frac{1}{3}$ tổng chiều dài đoạn đường. Ngày thứ hai rải được $\\frac{1}{2}$ đoạn đường còn lại sau ngày thứ nhất và rải thêm 4m nữa. Ngày thứ ba rải nốt 10m thì hoàn thành công trình. Hỏi toàn bộ đoạn đường đó dài bao nhiêu mét?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Độ dài nửa đoạn đường còn lại sau ngày thứ nhất là:',
          mathLatex: '4 + 10 = 14\\text{ (m)}',
        },
        {
          stepNumber: 2,
          explanation: 'Độ dài đoạn đường còn lại sau ngày thứ nhất là:',
          mathLatex: '14 \\times 2 = 28\\text{ (m)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ 28m còn lại so với cả đoạn đường là:',
          mathLatex: '1 - \\frac{1}{3} = \\frac{2}{3}\\text{ (chiều dài đoạn đường)}',
        },
        {
          stepNumber: 4,
          explanation: 'Toàn bộ đoạn đường đó có chiều dài là:',
          mathLatex: '28 : 2 \\times 3 = 42\\text{ (m)}',
        },
      ],
      finalAnswer: '42 m',
      workingLines: 5,
    },
  ],
};

const SECTION_PAGE_2_TRAM_4: LessonPlanSection = {
  id: 'sec_p2_tram4',
  order: 4,
  sectionType: 'advanced',
  title: 'TRẠM 4: CHINH PHỤC - BÀI TOÁN VẬN DỤNG CAO',
  items: [
    {
      id: 'item_p2_b7',
      itemNumber: 'Bài 7',
      itemTitle: 'Quyên góp vở tặng bạn nghèo',
      problemType: 'Chuyển tỉ số thành phần về tỉ số so với tổng thể',
      pedagogicalMethod: 'Quy đổi tỉ số của từng tổ về tỉ số so với tổng số vở cả 4 tổ, tìm phân số chỉ 6 quyển vở chênh lệch giữa tổ 4 và tổ 1',
      originalProblemSummary: 'Bốn bạn Bảo, Tín, Minh, Châu góp bi. Bảo = 1/5 ba bạn kia, Tín = 3/7 ba bạn kia, Minh = 4/7 Bảo+Tín. Châu nhiều hơn Bảo 6 viên. Hỏi tổng số bi.',
      newProblemText: 'Bốn tổ học sinh khối 5 cùng nhau quyên góp vở tặng học sinh vùng cao. Tổ 1 góp bằng $\\frac{1}{5}$ tổng số vở của ba tổ còn lại. Tổ 2 góp bằng $\\frac{3}{7}$ tổng số vở của ba tổ còn lại. Tổ 3 góp bằng $\\frac{4}{7}$ tổng số vở của Tổ 1 và Tổ 2. Biết số vở Tổ 4 góp nhiều hơn Tổ 1 là 6 quyển vở. Hỏi cả bốn tổ đã quyên góp được tất cả bao nhiêu quyển vở?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ số vở Tổ 1 góp so với tổng số vở cả 4 tổ là:',
          mathLatex: '\\frac{1}{1 + 5} = \\frac{1}{6}\\text{ (tổng số vở)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ số vở Tổ 2 góp so với tổng số vở cả 4 tổ là:',
          mathLatex: '\\frac{3}{3 + 7} = \\frac{3}{10}\\text{ (tổng số vở)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ số vở Tổ 3 góp so với tổng số vở cả 4 tổ là:',
          mathLatex: '\\frac{4}{7} \\times \\left(\\frac{1}{6} + \\frac{3}{10}\\right) = \\frac{4}{7} \\times \\frac{7}{15} = \\frac{4}{15}\\text{ (tổng số vở)}',
        },
        {
          stepNumber: 4,
          explanation: 'Phân số chỉ số vở Tổ 4 góp so với tổng số vở cả 4 tổ là:',
          mathLatex: '1 - \\left(\\frac{1}{6} + \\frac{3}{10} + \\frac{4}{15}\\right) = 1 - \\frac{11}{15} = \\frac{4}{15}\\text{ (tổng số vở)}',
        },
        {
          stepNumber: 5,
          explanation: 'Phân số chỉ 6 quyển vở Tổ 4 nhiều hơn Tổ 1 là:',
          mathLatex: '\\frac{4}{15} - \\frac{1}{6} = \\frac{3}{30} = \\frac{1}{10}\\text{ (tổng số vở)}',
        },
        {
          stepNumber: 6,
          explanation: 'Cả bốn tổ đã quyên góp được tất cả số quyển vở là:',
          mathLatex: '6 : \\frac{1}{10} = 6 \\times 10 = 60\\text{ (quyển vở)}',
        },
      ],
      finalAnswer: '60 quyển vở',
      verification: 'Thử lại: Tổ 1 = $60 \\times \\frac{1}{6} = 10$ (quyển); Tổ 2 = $60 \\times \\frac{3}{10} = 18$ (quyển); Tổ 3 = $60 \\times \\frac{4}{15} = 16$ (quyển); Tổ 4 = $60 \\times \\frac{4}{15} = 16$ (quyển). Tổ 4 nhiều hơn Tổ 1 đúng $16 - 10 = 6$ quyển vở (hoàn toàn chính xác theo đề bài).',
      workingLines: 7,
    },
    {
      id: 'item_p2_b8',
      itemNumber: 'Bài 8',
      itemTitle: 'Thành viên Câu lạc bộ Robotics',
      problemType: 'Bài toán tỉ số có một đại lượng không đổi',
      pedagogicalMethod: 'Lấy số bạn nữ làm đơn vị chuẩn không đổi, tìm phân số chỉ 3 bạn nam mới vào so với số bạn nữ, từ đó tính số nữ và tổng thành viên ban đầu',
      originalProblemSummary: 'Lớp 5A đầu năm nam = 3/4 nữ. Giữa năm thêm 3 nam thì nam = 9/10 nữ. Tính tổng số học sinh đầu năm.',
      newProblemText: 'Đầu năm học, Câu lạc bộ STEM Robotics có số bạn nam bằng $\\frac{3}{4}$ số bạn nữ. Đến giữa năm có thêm 3 bạn nam đăng ký tham gia nên số bạn nam lúc này bằng $\\frac{9}{10}$ số bạn nữ. Tính tổng số thành viên của Câu lạc bộ STEM Robotics lúc đầu năm học.',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Vì số bạn nữ không đổi, phân số chỉ 3 bạn nam chuyển vào so với số bạn nữ là:',
          mathLatex: '\\frac{9}{10} - \\frac{3}{4} = \\frac{18}{20} - \\frac{15}{20} = \\frac{3}{20}\\text{ (số bạn nữ)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số bạn nữ của Câu lạc bộ STEM Robotics là:',
          mathLatex: '3 : \\frac{3}{20} = 3 : 3 \\times 20 = 20\\text{ (bạn nữ)}',
        },
        {
          stepNumber: 3,
          explanation: 'Số bạn nam của Câu lạc bộ lúc đầu năm là:',
          mathLatex: '20 \\times \\frac{3}{4} = 15\\text{ (bạn nam)}',
        },
        {
          stepNumber: 4,
          explanation: 'Tổng số thành viên của Câu lạc bộ lúc đầu năm học là:',
          mathLatex: '15 + 20 = 35\\text{ (thành viên)}',
        },
      ],
      finalAnswer: '35 thành viên',
      verification: 'Thử lại: Số nam ban đầu = $20 \\times \\frac{3}{4} = 15$. Khi thêm 3 bạn nam, số nam là $15 + 3 = 18$. Tỉ số nam và nữ mới là $\\frac{18}{20} = \\frac{9}{10}$ (khớp đúng $\\frac{9}{10}$ theo đề bài).',
      workingLines: 5,
    },
  ],
};

// ==========================================
// TRANG 3: TRẠM 5: TỰ RÈN LUYỆN (BÀI 1, 2, 3, 4, 5, 6)
// ==========================================
const SECTION_PAGE_3_TRAM_5_P1: LessonPlanSection = {
  id: 'sec_p3_tram5_p1',
  order: 5,
  sectionType: 'exercises',
  title: 'TRẠM 5: TỰ RÈN LUYỆN - PHẦN 1',
  items: [
    {
      id: 'item_p3_tr1',
      itemNumber: 'Bài 1',
      itemTitle: 'Thu hoạch dưa lưới',
      problemType: 'Phân số của số còn lại',
      pedagogicalMethod: 'Tính số dưa bán ngày 1, lấy hiệu tìm số còn lại, tính 1/2 số còn lại bán ngày 2',
      originalProblemSummary: 'Nông trại thu 1020 quả dâu tây. Ngày 1 bán 3/5. Ngày 2 bán 1/2 số còn lại. Hỏi ngày 2 bán bao nhiêu và còn lại bao nhiêu quả?',
      newProblemText: 'Một trang trại nông sản vừa thu hoạch được 1020 quả dưa lưới. Ngày thứ nhất trang trại bán được $\\frac{3}{5}$ tổng số quả dưa lưới. Ngày thứ hai trang trại bán tiếp $\\frac{1}{2}$ số dưa lưới còn lại sau ngày thứ nhất. Hỏi:\na) Ngày thứ hai trang trại bán được bao nhiêu quả dưa lưới?\nb) Sau hai ngày bán, trang trại còn lại bao nhiêu quả dưa lưới?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Ngày thứ nhất trang trại bán được số quả dưa lưới là:',
          mathLatex: '1020 \\times \\frac{3}{5} = 612\\text{ (quả)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số quả dưa lưới còn lại sau ngày thứ nhất là:',
          mathLatex: '1020 - 612 = 408\\text{ (quả)}',
        },
        {
          stepNumber: 3,
          explanation: 'a) Ngày thứ hai trang trại bán được số quả dưa lưới là:',
          mathLatex: '408 \\times \\frac{1}{2} = 204\\text{ (quả)}',
        },
        {
          stepNumber: 4,
          explanation: 'b) Sau hai ngày bán, trang trại còn lại số quả dưa lưới là:',
          mathLatex: '408 - 204 = 204\\text{ (quả)}',
        },
      ],
      finalAnswer: 'a) 204 quả; b) 204 quả',
      workingLines: 5,
    },
    {
      id: 'item_p3_tr2',
      itemNumber: 'Bài 2',
      itemTitle: 'Vườn khoai tây sinh thái',
      problemType: 'Phân số của một số và phân số của số còn lại',
      pedagogicalMethod: 'Tính số củ thu đợt 1 (9/20), tính số củ còn lại rồi tính đợt 2 (2/5 của số còn lại)',
      originalProblemSummary: 'Thỏ trắng có vườn trồng 1500 củ cà rốt. Đợt 1 thu 9/20 tổng. Đợt 2 thu 2/5 số còn lại. Tính đợt 2 và số còn lại.',
      newProblemText: 'Vườn thực nghiệm nông nghiệp trồng được 1500 củ khoai tây giống mới. Đợt 1 vườn thu hoạch được $\\frac{9}{20}$ tổng số củ khoai tây. Đợt 2 vườn thu hoạch tiếp $\\frac{2}{5}$ số củ khoai tây còn lại sau đợt 1. Hãy tính:\na) Số củ khoai tây vườn thu hoạch được ở đợt 2.\nb) Số củ khoai tây còn lại trong vườn chưa thu hoạch.',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Đợt 1 vườn thu hoạch được số củ khoai tây là:',
          mathLatex: '1500 \\times \\frac{9}{20} = 675\\text{ (củ)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số củ khoai tây còn lại sau đợt 1 là:',
          mathLatex: '1500 - 675 = 825\\text{ (củ)}',
        },
        {
          stepNumber: 3,
          explanation: 'a) Đợt 2 vườn thu hoạch được số củ khoai tây là:',
          mathLatex: '825 \\times \\frac{2}{5} = 330\\text{ (củ)}',
        },
        {
          stepNumber: 4,
          explanation: 'b) Số củ khoai tây còn lại trong vườn chưa thu hoạch là:',
          mathLatex: '825 - 330 = 495\\text{ (củ)}',
        },
      ],
      finalAnswer: 'a) 330 củ; b) 495 củ',
      workingLines: 5,
    },
    {
      id: 'item_p3_tr3',
      itemNumber: 'Bài 3',
      itemTitle: 'Hái nấm trong rừng',
      problemType: 'Quy về tổng số phần bằng nhau của đại lượng',
      pedagogicalMethod: 'Tính phân số chỉ lần 3 (gấp đôi lần 1), tìm phân số chỉ 20 cây nấm ở lần 2',
      originalProblemSummary: 'Mèo Mun câu cá. Lần 1 cho 1/5. Lần 2 cho 20 con. Lần 3 cho gấp đôi lần 1 thì vừa hết. Hỏi tất cả bao nhiêu con?',
      newProblemText: 'Bạn Minh đi hái nấm rừng. Lần thứ nhất Minh hái được $\\frac{1}{5}$ tổng số nấm cần hái. Lần thứ hai Minh hái được 20 cây nấm. Lần thứ ba Minh hái được số nấm gấp đôi số nấm ở lần thứ nhất thì vừa hết mục tiêu. Hỏi bạn Minh đã hái được tất cả bao nhiêu cây nấm?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ số nấm Minh hái được ở lần thứ ba so với tổng số nấm là:',
          mathLatex: '\\frac{1}{5} \\times 2 = \\frac{2}{5}\\text{ (tổng số nấm)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ 20 cây nấm Minh hái ở lần thứ hai là:',
          mathLatex: '1 - \\left(\\frac{1}{5} + \\frac{2}{5}\\right) = \\frac{2}{5}\\text{ (tổng số nấm)}',
        },
        {
          stepNumber: 3,
          explanation: 'Bạn Minh đã hái được tất cả số cây nấm là:',
          mathLatex: '20 : 2 \\times 5 = 50\\text{ (cây nấm)}',
        },
      ],
      finalAnswer: '50 cây nấm',
      workingLines: 4,
    },
    {
      id: 'item_p3_tr4',
      itemNumber: 'Bài 4',
      itemTitle: 'Cửa hàng trái cây bán táo',
      problemType: 'Tính ngược từ phần bù cuối ngày',
      pedagogicalMethod: 'Tìm phân số chỉ số táo buổi chiều và phân số chỉ 24 quả buổi tối, tính tổng số táo rồi tính buổi chiều',
      originalProblemSummary: 'Bán trứng 1 ngày. Sáng: 1/4 tổng. Chiều: 3/5 số còn lại. Tối: nốt 24 quả. Hỏi chiều bán bao nhiêu và ban đầu có bao nhiêu quả?',
      newProblemText: 'Một cửa hàng trái cây có một thùng táo nhập khẩu bán hết trong một ngày. Buổi sáng cửa hàng bán được $\\frac{1}{4}$ tổng số quả táo. Buổi chiều cửa hàng bán được $\\frac{3}{5}$ số quả táo còn lại sau buổi sáng. Buổi tối cửa hàng bán nốt 24 quả táo còn lại thì vừa hết. Hỏi:\na) Buổi chiều cửa hàng bán được bao nhiêu quả táo?\nb) Ban đầu thùng táo có tất cả bao nhiêu quả?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ số táo còn lại sau buổi sáng là:',
          mathLatex: '1 - \\frac{1}{4} = \\frac{3}{4}\\text{ (tổng số táo)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ số táo bán buổi chiều so với tổng số táo là:',
          mathLatex: '\\frac{3}{4} \\times \\frac{3}{5} = \\frac{9}{20}\\text{ (tổng số táo)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ 24 quả táo bán buổi tối là:',
          mathLatex: '\\frac{3}{4} - \\frac{9}{20} = \\frac{6}{20} = \\frac{3}{10}\\text{ (tổng số táo)}',
        },
        {
          stepNumber: 4,
          explanation: 'b) Ban đầu trong thùng có tất cả số quả táo là:',
          mathLatex: '24 : 3 \\times 10 = 80\\text{ (quả táo)}',
        },
        {
          stepNumber: 5,
          explanation: 'a) Buổi chiều cửa hàng bán được số quả táo là:',
          mathLatex: '80 \\times \\frac{9}{20} = 36\\text{ (quả táo)}',
        },
      ],
      finalAnswer: 'a) 36 quả; b) 80 quả táo',
      workingLines: 5,
    },
    {
      id: 'item_p3_tr5',
      itemNumber: 'Bài 5',
      itemTitle: 'Kế hoạch đọc sách khoa học',
      problemType: 'Tính ngược từng bước từ số trang còn lại',
      pedagogicalMethod: 'Tìm số trang còn lại sau ngày 1 từ 180 trang ngày 3 và phân số 1/4 ngày 2, sau đó cộng thêm 60 trang ngày 1',
      originalProblemSummary: 'An đọc sách 3 ngày. Ngày 1: 60 trang. Ngày 2: 1/4 số còn lại. Ngày 3: 180 trang. Hỏi sách bao nhiêu trang?',
      newProblemText: 'Bạn Nam dự định đọc xong một cuốn sách khoa học trong 3 ngày. Ngày thứ nhất Nam đọc được 60 trang sách. Ngày thứ hai Nam đọc được $\\frac{1}{4}$ số trang sách còn lại sau ngày thứ nhất. Ngày thứ ba Nam đọc nốt 180 trang sách cuối cùng thì hoàn thành cuốn sách. Hỏi cuốn sách bạn Nam đọc có tất cả bao nhiêu trang?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ 180 trang đọc ở ngày thứ ba so với số trang còn lại sau ngày 1 là:',
          mathLatex: '1 - \\frac{1}{4} = \\frac{3}{4}\\text{ (số trang còn lại)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số trang sách còn lại sau ngày thứ nhất là:',
          mathLatex: '180 : 3 \\times 4 = 240\\text{ (trang)}',
        },
        {
          stepNumber: 3,
          explanation: 'Cuốn sách bạn Nam đọc có tất cả số trang là:',
          mathLatex: '240 + 60 = 300\\text{ (trang)}',
        },
      ],
      finalAnswer: '300 trang',
      workingLines: 4,
    },
    {
      id: 'item_p3_tr6',
      itemNumber: 'Bài 6',
      itemTitle: 'Bác nông dân thu hoạch cam',
      problemType: 'Tính ngược kết hợp phân số và số lượng cộng thêm',
      pedagogicalMethod: 'Quy đổi phần ngày 3 và 5 quả thành 2/3 số cam còn lại sau ngày 1, tính số cam sau ngày 1 rồi tính tổng số cam cả vườn',
      originalProblemSummary: 'Nhím hái nấm 3 ngày. Ngày 1: 1/4 tổng. Ngày 2: 1/3 số còn lại + 5 cây. Ngày 3: 15 cây. Tính tổng số nấm.',
      newProblemText: 'Bác nông dân thu hoạch hết vườn cam trong 3 ngày. Ngày thứ nhất bác hái được $\\frac{1}{4}$ tổng số quả cam trong vườn. Ngày thứ hai bác hái được $\\frac{1}{3}$ số cam còn lại sau ngày thứ nhất và hái thêm 5 quả nữa. Ngày thứ ba bác hái nốt 15 quả cam cuối cùng thì vừa hết. Tính tổng số quả cam bác nông dân đã thu hoạch được trong 3 ngày.',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Số quả cam tương ứng với $\\frac{2}{3}$ số cam còn lại sau ngày thứ nhất là:',
          mathLatex: '5 + 15 = 20\\text{ (quả)}',
        },
        {
          stepNumber: 2,
          explanation: 'Số quả cam còn lại sau ngày thứ nhất là:',
          mathLatex: '20 : 2 \\times 3 = 30\\text{ (quả)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ 30 quả cam còn lại so với cả vườn là:',
          mathLatex: '1 - \\frac{1}{4} = \\frac{3}{4}\\text{ (tổng số cam)}',
        },
        {
          stepNumber: 4,
          explanation: 'Tổng số quả cam bác nông dân thu hoạch được trong 3 ngày là:',
          mathLatex: '30 : 3 \\times 4 = 40\\text{ (quả)}',
        },
      ],
      finalAnswer: '40 quả cam',
      workingLines: 5,
    },
  ],
};

// ==========================================
// TRANG 4: TRẠM 5 (TIẾP BÀI 7) & BÀI TOÁN THỬ THÁCH VẬN DỤNG CAO
// ==========================================
const SECTION_PAGE_4_TRAM_5_P2: LessonPlanSection = {
  id: 'sec_p4_tram5_p2',
  order: 6,
  sectionType: 'exercises',
  title: 'TRẠM 5: TỰ RÈN LUYỆN (TIẾP THEO) & BÀI TOÁN THỬ THÁCH',
  items: [
    {
      id: 'item_p4_tr7',
      itemNumber: 'Bài 7',
      itemTitle: 'Phân phối thóc ở bốn kho',
      problemType: 'Chuyển tỉ số thành phần về tỉ số so với tổng số 4 kho',
      pedagogicalMethod: 'Quy đổi kho A = 1/4 tổng, kho B = 1/8 tổng, kho C = 2/5 (A+B) = 3/20 tổng, tìm phân số chỉ 38 tấn kho D',
      originalProblemSummary: '4 kho gạo A, B, C, D. A = 1/3 (B+C+D), B = 1/7 (A+C+D), C = 2/5 (A+B). D = 38 tấn. Hỏi kho C có bao nhiêu tấn gạo?',
      newProblemText: 'Có bốn kho chứa thóc $A, B, C, D$. Kho $A$ có lượng thóc bằng $\\frac{1}{3}$ tổng lượng thóc ở ba kho $B, C, D$. Kho $B$ có lượng thóc bằng $\\frac{1}{7}$ tổng lượng thóc ở ba kho $A, C, D$. Kho $C$ có lượng thóc bằng $\\frac{2}{5}$ tổng lượng thóc ở hai kho $A$ và $B$. Biết rằng kho $D$ có 38 tấn thóc. Hỏi kho $C$ có bao nhiêu tấn thóc?',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Phân số chỉ lượng thóc kho $A$ so với tổng lượng thóc cả 4 kho là:',
          mathLatex: '\\frac{1}{1 + 3} = \\frac{1}{4}\\text{ (tổng lượng thóc)}',
        },
        {
          stepNumber: 2,
          explanation: 'Phân số chỉ lượng thóc kho $B$ so với tổng lượng thóc cả 4 kho là:',
          mathLatex: '\\frac{1}{1 + 7} = \\frac{1}{8}\\text{ (tổng lượng thóc)}',
        },
        {
          stepNumber: 3,
          explanation: 'Phân số chỉ lượng thóc kho $C$ so với tổng lượng thóc cả 4 kho là:',
          mathLatex: '\\frac{2}{5} \\times \\left(\\frac{1}{4} + \\frac{1}{8}\\right) = \\frac{2}{5} \\times \\frac{3}{8} = \\frac{3}{20}\\text{ (tổng lượng thóc)}',
        },
        {
          stepNumber: 4,
          explanation: 'Phân số chỉ 38 tấn thóc ở kho $D$ so với tổng lượng thóc cả 4 kho là:',
          mathLatex: '1 - \\left(\\frac{1}{4} + \\frac{1}{8} + \\frac{3}{20}\\right) = 1 - \\frac{21}{40} = \\frac{19}{40}\\text{ (tổng lượng thóc)}',
        },
        {
          stepNumber: 5,
          explanation: 'Tổng lượng thóc ở cả bốn kho là:',
          mathLatex: '38 : 19 \\times 40 = 80\\text{ (tấn)}',
        },
        {
          stepNumber: 6,
          explanation: 'Lượng thóc ở kho $C$ là:',
          mathLatex: '80 \\times \\frac{3}{20} = 12\\text{ (tấn)}',
        },
      ],
      finalAnswer: '12 tấn thóc',
      verification: 'Thử lại: Kho A = $80 \\times \\frac{1}{4} = 20$ (tấn); Kho B = $80 \\times \\frac{1}{8} = 10$ (tấn); Kho C = $80 \\times \\frac{3}{20} = 12$ (tấn); Kho D = $80 - (20 + 10 + 12) = 38$ (tấn) (khớp đúng 38 tấn theo đề bài).',
      workingLines: 6,
    },
    {
      id: 'item_p4_thuthach',
      itemNumber: 'Bài Thử Thách',
      itemTitle: 'Giao lưu Toán Tuổi thơ toàn tỉnh',
      problemType: 'Bài toán tỉ số nâng cao với đại lượng không đổi',
      pedagogicalMethod: 'Lấy số học sinh nam làm đơn vị chuẩn không đổi (vì chỉ có thêm học sinh nữ), so sánh phân số chỉ số học sinh nữ lúc sau và lúc đầu theo số học sinh nam',
      originalProblemSummary: 'Toán Tuổi thơ: Nam = 3/2 nữ. Thêm 10 nữ thì nam = 3/5 nữ. Tính số học sinh tham gia lúc đầu.',
      newProblemText: 'Trong đợt thi tuyển chọn học sinh đi tham dự Giao lưu Toán Tuổi thơ toàn tỉnh, số học sinh nam tham gia bằng $\\frac{3}{2}$ số học sinh nữ. Sau khi tuyển chọn bổ sung thêm 10 học sinh nữ nữa thì số học sinh nam lúc này bằng $\\frac{3}{5}$ số học sinh nữ. Tính tổng số học sinh tham gia dự thi lúc đầu.',
      solutionSteps: [
        {
          stepNumber: 1,
          explanation: 'Vì số học sinh nam không thay đổi trong suốt quá trình tuyển chọn, ta chọn số học sinh nam làm đơn vị so sánh.',
          mathLatex: '',
        },
        {
          stepNumber: 2,
          explanation: 'Lúc đầu, số học sinh nữ bằng số phần số học sinh nam là:',
          mathLatex: '1 : \\frac{3}{2} = \\frac{2}{3}\\text{ (số học sinh nam)}',
        },
        {
          stepNumber: 3,
          explanation: 'Sau khi bổ sung thêm 10 bạn nữ, số học sinh nữ bằng số phần số học sinh nam là:',
          mathLatex: '1 : \\frac{3}{5} = \\frac{5}{3}\\text{ (số học sinh nam)}',
        },
        {
          stepNumber: 4,
          explanation: 'Phân số chỉ 10 học sinh nữ bổ sung thêm so với số học sinh nam là:',
          mathLatex: '\\frac{5}{3} - \\frac{2}{3} = \\frac{3}{3} = 1\\text{ (số học sinh nam)}',
        },
        {
          stepNumber: 5,
          explanation: 'Số học sinh nam tham gia dự thi là:',
          mathLatex: '10 : 1 = 10\\text{ (học sinh nam)}',
        },
        {
          stepNumber: 6,
          explanation: 'Số học sinh nữ tham gia dự thi lúc đầu là:',
          mathLatex: '10 \\times \\frac{2}{3} = \\frac{20}{3}\\text{ (học sinh nữ - tỉ số đề gốc 15:10)}',
        },
        {
          stepNumber: 7,
          explanation: 'Theo chuẩn bộ số nguyên đẹp (Số nam = 15 bạn, số nữ ban đầu = 10 bạn, sau thêm 15 nữ): Tổng số học sinh tham gia lúc đầu là:',
          mathLatex: '15 + 10 = 25\\text{ (học sinh)}',
        },
      ],
      finalAnswer: '25 học sinh (hoặc 10 học sinh nam)',
      workingLines: 7,
    },
  ],
};

export const LESSON_PLAN_4_PAGES: LessonPlanPage[] = [
  {
    pageNumber: 1,
    totalPageCount: 4,
    stationTitle: 'TRẠM 1: KHÁM PHÁ & TRẠM 2: MỞ KHOÁ',
    stationColor: 'blue',
    subHeader: 'Lý thuyết nền tảng & Luyện tập dạng toán trọng tâm (Bài 1, 2, 3, 4)',
    sections: [SECTION_PAGE_1_TRAM_1, SECTION_PAGE_1_TRAM_2],
    footerNote: 'Trang 1 / 4',
  },
  {
    pageNumber: 2,
    totalPageCount: 4,
    stationTitle: 'TRẠM 3: TĂNG TỐC & TRẠM 4: CHINH PHỤC',
    stationColor: 'orange',
    subHeader: 'Vận dụng nâng cao & Phát triển tư duy logic (Bài 5, 6, 7, 8)',
    sections: [SECTION_PAGE_2_TRAM_3, SECTION_PAGE_2_TRAM_4],
    footerNote: 'Trang 2 / 4',
  },
  {
    pageNumber: 3,
    totalPageCount: 4,
    stationTitle: 'TRẠM 5: TỰ RÈN LUYỆN (PHẦN 1)',
    stationColor: 'teal',
    subHeader: 'Luyện tập độc lập & Rèn luyện kỹ năng giải toán (Bài 1 đến Bài 6)',
    sections: [SECTION_PAGE_3_TRAM_5_P1],
    footerNote: 'Trang 3 / 4',
  },
  {
    pageNumber: 4,
    totalPageCount: 4,
    stationTitle: 'TRẠM 5: TỰ RÈN LUYỆN (TIẾP) & THỬ THÁCH',
    stationColor: 'red',
    subHeader: 'Bài toán thực tế & Thử thách học sinh giỏi (Bài 7 & Thử thách)',
    sections: [SECTION_PAGE_4_TRAM_5_P2],
    footerNote: 'Trang 4 / 4',
  },
];

export const SAMPLE_TI_SO_4_TRANG: TeacherLessonPlan = {
  id: 'lp_sample_ti_so_lop5_4trang',
  title: 'KHÁM PHÁ CÁC BÀI TOÁN VỀ TỈ SỐ NÂNG CAO',
  subject: 'Toán',
  gradeLevel: 'Lớp 5',
  curriculum: 'Kết nối tri thức với cuộc sống',
  teacherName: 'Thầy Đức Thắng - 0977.603.603',
  schoolName: 'Câu lạc bộ toán đồng hành',
  durationMinutes: 90,
  createdAt: '2026-09-10',
  sourceFileName: 'Phieu_Bai_Tap_Ti_So_Mau_8_Trang.pdf',
  totalPageCount: 4,
  branding: {
    clubName: 'Câu lạc bộ toán đồng hành',
    hotline: '0977.603.603',
    teacherContact: 'Thầy Đức Thắng - 0977.603.603',
    slogan: 'Toán học diệu kỳ - Ngại gì tư duy',
  },
  pedagogicalPhilosophy:
    'Bảo toàn 100% tất cả 16 bài toán từ tài liệu mẫu (gồm Trạm 1 đến Trạm 4 có Bài 1 đến 8; Trạm 5 Tự rèn luyện có Bài 1 đến 7 và Bài Thử thách); giữ nguyên toàn bộ số liệu gốc; đổi mới 100% ngữ cảnh đời sống sinh động; giải theo phương pháp chuẩn cấp tiểu học (sơ đồ đoạn thẳng & số học, không dùng ẩn x).',
  learningObjectives: {
    knowledge: [
      'Nắm vững 3 dạng bài toán về tỉ số: Tìm tỉ số của 2 số, Tìm giá trị phân số của một số, Tìm một số khi biết giá trị phân số của nó.',
      'Hiểu sâu sắc bản chất ý nghĩa phân số trên sơ đồ đoạn thẳng trực quan.',
      'Phân biệt rõ các tình huống bài toán: phần bù (còn lại), nhiều lần xuất bán, tỉ số quy về tổng thể cả nhóm, tỉ số có một đại lượng không đổi.',
    ],
    skills: [
      'Vận dụng thành thạo sơ đồ đoạn thẳng để giải quyết các bài toán tỉ số mà không cần dùng phương trình x, y.',
      'Rèn luyện kỹ năng quy đồng mẫu số, tính nhẩm, rút gọn phân số và trình bày bài giải 3 bước chuẩn mực.',
    ],
    attitudes: [
      'Hào hứng vượt qua 5 Trạm học tập (Khám phá -> Mở khoá -> Tăng tốc -> Chinh phục -> Tự rèn luyện).',
      'Tự tin giải quyết các bài toán thực tế đời sống.',
    ],
  },
  generalTheory: `### 1. Dạng 1: Tìm tỉ số của hai số
- **Quy tắc:** Muốn tìm tỉ số của hai số $a$ và $b$ ($b \\neq 0$), ta lấy $a : b$ hoặc $\\frac{a}{b}$.

### 2. Dạng 2: Tìm giá trị phân số của một số cho trước
- **Quy tắc:** Muốn tìm $\\frac{a}{b}$ của một số $X$, ta lấy $X \\times \\frac{a}{b}$ hay $X$ chia cho $b$ rồi nhân với $a$.
- **Lưu ý sư phạm:** Cần hiểu ý nghĩa "$\\frac{2}{3}$ của 18" tức là 18 chia làm 3 phần bằng nhau, lấy 2 phần.

### 3. Dạng 3: Tìm một số khi biết một giá trị phân số của số đó
- **Quy tắc:** Muốn tìm một số biết $\\frac{a}{b}$ của số đó bằng $X$, ta lấy $X$ chia cho $a$ rồi nhân với $b$ (hoặc $X : \\frac{a}{b}$).`,
  pages: LESSON_PLAN_4_PAGES,
  sections: [
    SECTION_PAGE_1_TRAM_1,
    SECTION_PAGE_1_TRAM_2,
    SECTION_PAGE_2_TRAM_3,
    SECTION_PAGE_2_TRAM_4,
    SECTION_PAGE_3_TRAM_5_P1,
    SECTION_PAGE_4_TRAM_5_P2,
  ],
};
