import { CurriculumTopic, GradeLevel } from '../types';

export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  // CẤP 1 - TIỂU HỌC
  {
    id: 'g1-t1',
    grade: 'Lớp 1',
    category: 'Số học & Phép tính',
    level: 'Nhận biết',
    title: 'Đếm và so sánh số lượng trong phạm vi 20',
    description: 'Nhận biết thứ tự các số, so sánh lớn hơn, bé hơn, bằng nhau và nhận dạng các chữ số cơ bản.',
    keyFormulas: ['a < b', 'a > b', 'a = b', 'Số liền trước, số liền sau'],
    sampleProblem: 'Điền dấu >, <, = thích hợp vào chỗ chấm: 15 ... 18',
    practiceCount: 10,
  },
  {
    id: 'g1-t2',
    grade: 'Lớp 1',
    category: 'Số học & Phép tính',
    level: 'Vận dụng',
    title: 'Phép cộng, phép trừ trong phạm vi 10 và 100',
    description: 'Đếm, so sánh số lượng, cấu tạo số thập phân, cộng trừ không nhớ và có nhớ trong phạm vi 100.',
    keyFormulas: ['a + b = c', 'c - a = b'],
    sampleProblem: 'Bạn Lan có 15 bông hoa, bạn Mai cho Lan thêm 8 bông hoa nữa. Hỏi bạn Lan có tất cả bao nhiêu bông hoa?',
    practiceCount: 12,
  },
  {
    id: 'g2-t1',
    grade: 'Lớp 2',
    category: 'Số học & Phép tính',
    level: 'Thông hiểu',
    title: 'Bảng nhân và bảng chia 2, 5. Phép tính có nhớ phạm vi 1000',
    description: 'Thành thạo bảng cửu chương 2, 5; phép nhân chia đơn giản và giải toán có lời văn một bước tính.',
    keyFormulas: ['a \\times b = b \\times a', 'a : b = c \\implies c \\times b = a'],
    sampleProblem: 'Mỗi túi có 5 quả cam. Hỏi 6 túi như thế có tất cả bao nhiêu quả cam?',
    practiceCount: 16,
  },
  {
    id: 'g2-t2',
    grade: 'Lớp 2',
    category: 'Toán có lời văn',
    level: 'Vận dụng',
    title: 'Toán nhiều hơn, ít hơn và giải toán hai bước tính',
    description: 'Phân biệt dạng toán thêm bớt, so sánh hai đại lượng và giải bài toán có lời văn từ 1 đến 2 bước tính.',
    keyFormulas: ['\\text{Số lớn} = \\text{Số bé} + \\text{Phần hơn}', '\\text{Số bé} = \\text{Số lớn} - \\text{Phần hơn}'],
    sampleProblem: 'Thùng thứ nhất có 38 lít dầu, thùng thứ hai có nhiều hơn thùng thứ nhất 14 lít dầu. Hỏi cả hai thùng có bao nhiêu lít dầu?',
    practiceCount: 18,
  },
  {
    id: 'g3-t1',
    grade: 'Lớp 3',
    category: 'Hình học & Đo lường',
    level: 'Thông hiểu',
    title: 'Chu vi và Diện tích hình vuông, hình chữ nhật cơ bản',
    description: 'Tính chu vi, diện tích các hình phẳng cơ bản, đổi đơn vị đo độ dài và khối lượng (g, kg, mm, cm, m, km).',
    keyFormulas: [
      'P_{hcn} = (a + b) \\times 2',
      'S_{hcn} = a \\times b',
      'P_{hv} = a \\times 4',
      'S_{hv} = a \\times a'
    ],
    sampleProblem: 'Một mảnh vườn hình chữ nhật có chiều dài 24m, chiều rộng bằng 1/3 chiều dài. Tính chu vi và diện tích mảnh vườn đó.',
    practiceCount: 20,
  },
  {
    id: 'g3-t2',
    grade: 'Lớp 3',
    category: 'Toán có lời văn',
    level: 'Vận dụng',
    title: 'Bài toán liên quan đến rút về đơn vị (Mức Khá)',
    description: 'Phương pháp tìm giá trị của 1 phần (rút về đơn vị) rồi nhân với số phần cần tìm hoặc chia theo tỉ số.',
    keyFormulas: ['\\text{Giá trị 1 đơn vị} = \\text{Tổng số} : \\text{Số phần}', '\\text{Kết quả} = \\text{Giá trị 1 đơn vị} \\times \\text{Số phần mới}'],
    sampleProblem: 'Có 35 lít mật ong đựng đều trong 7 can. Hỏi có 45 lít mật ong thì cần bao nhiêu can như thế để đựng hết?',
    practiceCount: 22,
  },
  {
    id: 'g4-t1',
    grade: 'Lớp 4',
    category: 'Toán có lời văn',
    level: 'Vận dụng',
    title: 'Toán Tìm hai số khi biết Tổng và Hiệu, Tổng và Tỉ số (Mức Khá)',
    description: 'Phương pháp biểu diễn sơ đồ đoạn thẳng để tìm số lớn, số bé khi biết tổng và hiệu hoặc tỉ số giữa hai số.',
    keyFormulas: [
      '\\text{Số lớn} = (\\text{Tổng} + \\text{Hiệu}) : 2',
      '\\text{Số bé} = (\\text{Tổng} - \\text{Hiệu}) : 2',
      '\\text{Giá trị 1 phần} = \\text{Tổng} : (m + n)'
    ],
    sampleProblem: 'Hai ngăn sách có tất cả 120 quyển. Nếu chuyển 15 quyển từ ngăn trên xuống ngăn dưới thì hai ngăn bằng nhau. Hỏi lúc đầu mỗi ngăn có bao nhiêu quyển?',
    practiceCount: 28,
  },
  {
    id: 'g4-t2',
    grade: 'Lớp 4',
    category: 'Số học & Phép tính',
    level: 'Thông hiểu',
    title: 'Phân số và các phép tính với Phân số',
    description: 'Quy đồng mẫu số, rút gọn phân số, phép cộng, trừ, nhân, chia phân số và tìm phân số của một số.',
    keyFormulas: [
      '\\frac{a}{b} + \\frac{c}{d} = \\frac{a \\times d + c \\times b}{b \\times d}',
      '\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}'
    ],
    sampleProblem: 'Một người thợ ngày thứ nhất làm được 3/8 công việc, ngày thứ hai làm được 2/5 công việc. Hỏi cả hai ngày người đó làm được bao nhiêu phần công việc?',
    practiceCount: 25,
  },
  {
    id: 'g4-t3',
    grade: 'Lớp 4',
    category: 'Toán có lời văn',
    level: 'Vận dụng cao',
    title: 'Toán Tính tuổi và Dãy số cách đều nâng cao (Mức Giỏi)',
    description: 'Bài toán tính tuổi theo thời gian (hiệu số tuổi không đổi) và tính tổng dãy số có quy luật cách đều.',
    keyFormulas: ['\\text{Số số hạng} = (\\text{Số cuối} - \\text{Số đầu}) : \\text{Khoảng cách} + 1', '\\text{Tổng} = (\\text{Số đầu} + \\text{Số cuối}) \\times \\text{Số số hạng} : 2'],
    sampleProblem: 'Hiện nay mẹ 36 tuổi, con 8 tuổi. Hỏi sau bao nhiêu năm nữa thì tuổi mẹ gấp 3 lần tuổi con?',
    practiceCount: 24,
  },
  {
    id: 'g5-t1',
    grade: 'Lớp 5',
    category: 'Toán có lời văn',
    level: 'Vận dụng',
    title: 'Toán Chuyển động đều (Vận tốc, Quãng đường, Thời gian) - Mức Khá',
    description: 'Hai xe đi cùng chiều, ngược chiều, chuyển động xuôi dòng - ngược dòng của thuyền trên sông.',
    keyFormulas: [
      's = v \\times t',
      'v = \\frac{s}{t}',
      't_{gặp} = \\frac{s}{v_1 + v_2} \\text{ (ngược chiều)}',
      't_{đuổi} = \\frac{s}{v_1 - v_2} \\text{ (cùng chiều)}'
    ],
    sampleProblem: 'Một ô tô đi từ A lúc 7 giờ 30 phút và đến B lúc 10 giờ 15 phút với vận tốc 48 km/giờ. Dọc đường ô tô nghỉ 15 phút. Tính độ dài quãng đường AB.',
    practiceCount: 32,
  },
  {
    id: 'g5-t2',
    grade: 'Lớp 5',
    category: 'Hình học & Đo lường',
    level: 'Vận dụng',
    title: 'Diện tích Hình thang, Hình tròn và Thể tích Hình khối (Mức Khá)',
    description: 'Công thức diện tích đa giác, chu vi diện tích hình tròn, thể tích và diện tích toàn phần hình khối.',
    keyFormulas: [
      'S_{thang} = \\frac{(a + b) \\times h}{2}',
      'C_{tròn} = 2 \\times \\pi \\times r',
      'S_{tròn} = \\pi \\times r^2',
      'V_{hộp} = a \\times b \\times c'
    ],
    sampleProblem: 'Một thửa ruộng hình thang có đáy lớn 45m, đáy bé bằng 2/3 đáy lớn, chiều cao 24m. Người ta trồng lúa trên thửa ruộng đó, cứ 100m² thu hoạch được 65kg thóc. Hỏi thửa ruộng thu hoạch được bao nhiêu tạ thóc?',
    practiceCount: 30,
  },
  {
    id: 'g5-t3',
    grade: 'Lớp 5',
    category: 'Toán có lời văn',
    level: 'Vận dụng cao',
    title: 'Tỉ số phần trăm & Bài toán Mua bán Lãi - Lỗ nâng cao (Mức Giỏi)',
    description: 'Dạng toán tính phần trăm vốn, giá bán, lãi suất tiền gửi ngân hàng và bài toán giảm giá hàng hóa.',
    keyFormulas: ['\\text{Tỉ số \\%} = \\frac{a}{b} \\times 100\\%', '\\text{Giá bán} = \\text{Giá vốn} + \\text{Lãi}', '\\text{Giá vốn} = \\text{Giá bán} - \\text{Lãi}'],
    sampleProblem: 'Một cửa hàng bán một chiếc xe đạp với giá 1.840.000 đồng thì được lãi 15% so với giá vốn. Hỏi giá vốn chiếc xe đạp đó là bao nhiêu đồng?',
    practiceCount: 26,
  },
  {
    id: 'g5-t4',
    grade: 'Lớp 5',
    category: 'Số học & Phép tính',
    level: 'Thông hiểu',
    title: 'Số thập phân và 4 phép tính với Số thập phân',
    description: 'Cộng, trừ, nhân, chia số thập phân, chuyển đổi đơn vị đo đại lượng và nhân chia nhẩm 10, 100, 1000.',
    keyFormulas: ['a, b \\pm c, d', 'a, b \\times 10 = ab', 'a, b : 10 = 0,ab'],
    sampleProblem: 'Tính giá trị biểu thức: $45,8 \\times 3,5 + 45,8 \\times 6,5 - 158$',
    practiceCount: 22,
  },

  // CẤP 2 - TRUNG HỌC CƠ SỞ
  {
    id: 'g6-t1',
    grade: 'Lớp 6',
    category: 'Số học & Phép tính',
    level: 'Vận dụng',
    title: 'Tập hợp số nguyên, ƯCLN & BCNN ứng dụng giải toán (Mức Khá)',
    description: 'Số nguyên âm, giá trị tuyệt đối, quy tắc chuyển vế, chia hết, ƯCLN và BCNN ứng dụng trong giải toán.',
    keyFormulas: [
      'a \\cdot b = \\text{ƯCLN}(a, b) \\times \\text{BCNN}(a, b)',
      'x + a = b \\implies x = b - a'
    ],
    sampleProblem: 'Học sinh khối 6 của một trường khi xếp hàng 12, hàng 15, hàng 18 đều vừa đủ. Biết số học sinh trong khoảng từ 300 đến 400 em. Tính số học sinh khối 6.',
    practiceCount: 26,
  },
  {
    id: 'g6-t2',
    grade: 'Lớp 6',
    category: 'Hình học & Đo lường',
    level: 'Thông hiểu',
    title: 'Điểm, đường thẳng, đoạn thẳng và góc',
    description: 'Khái niệm hình học trực quan, trung điểm của đoạn thẳng, số đo góc và tia phân giác.',
    keyFormulas: ['AM + MB = AB \\text{ (khi M nằm giữa A và B)}', 'AM = MB = \\frac{AB}{2}'],
    sampleProblem: 'Trên tia Ox lấy hai điểm A và B sao cho OA = 3cm, OB = 6cm. Hỏi điểm A có là trung điểm của đoạn thẳng OB không? Vì sao?',
    practiceCount: 20,
  },
  {
    id: 'g7-t1',
    grade: 'Lớp 7',
    category: 'Đại số',
    level: 'Vận dụng',
    title: 'Tỉ lệ thức, Dãy tỉ số bằng nhau & Biểu thức đại số (Mức Khá)',
    description: 'Tính chất tỉ lệ thức, tìm x y z theo dãy tỉ số bằng nhau, đơn thức, đa thức một biến.',
    keyFormulas: [
      '\\frac{a}{b} = \\frac{c}{d} = \\frac{a+c}{b+d} = \\frac{a-c}{b-d}',
      'A(x) + B(x), \\quad A(x) \\cdot B(x)'
    ],
    sampleProblem: 'Ba lớp 7A, 7B, 7C tham gia trồng cây. Số cây trồng được của 3 lớp lần lượt tỉ lệ với 4; 5; 6. Biết tổng số cây của lớp 7A và 7C nhiều hơn lớp 7B là 35 cây. Tính số cây mỗi lớp trồng được.',
    practiceCount: 28,
  },
  {
    id: 'g7-t2',
    grade: 'Lớp 7',
    category: 'Hình học & Đo lường',
    level: 'Vận dụng',
    title: 'Tam giác bằng nhau, Tam giác cân và Định lý Pytago (Mức Khá)',
    description: 'Các trường hợp bằng nhau của tam giác (c.c.c, c.g.c, g.c.g, cạnh huyền-góc nhọn), tính chất đường trung trực, đường phân giác.',
    keyFormulas: [
      'a^2 + b^2 = c^2 \\text{ (Định lý Pytago)}',
      '\\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ'
    ],
    sampleProblem: 'Cho tam giác ABC vuông tại A có AB = 6cm, AC = 8cm. Tính độ dài cạnh huyền BC và diện tích tam giác ABC.',
    practiceCount: 24,
  },
  {
    id: 'g8-t1',
    grade: 'Lớp 8',
    category: 'Đại số',
    level: 'Vận dụng',
    title: '7 Hằng đẳng thức đáng nhớ & Phân thức đại số (Mức Khá)',
    description: 'Ứng dụng hằng đẳng thức, rút gọn phân thức đại số, giải phương trình bậc nhất một ẩn và giải bài toán bằng cách lập phương trình.',
    keyFormulas: [
      '(a + b)^2 = a^2 + 2ab + b^2',
      '(a - b)^2 = a^2 - 2ab + b^2',
      'a^2 - b^2 = (a - b)(a + b)',
      '(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3'
    ],
    sampleProblem: 'Giải phương trình: $\\frac{x + 2}{x - 2} - \\frac{1}{x} = \\frac{2}{x(x - 2)}$.',
    practiceCount: 35,
  },
  {
    id: 'g8-t2',
    grade: 'Lớp 8',
    category: 'Hình học & Đo lường',
    level: 'Vận dụng',
    title: 'Định lý Ta-lét và Tam giác đồng dạng (Mức Khá)',
    description: 'Định lý Ta-lét thuận và đảo, tính chất đường phân giác trong tam giác, các trường hợp đồng dạng của tam giác.',
    keyFormulas: [
      '\\frac{AD}{AB} = \\frac{AE}{AC} = \\frac{DE}{BC}',
      '\\frac{S_{A\'B\'C\'}}{S_{ABC}} = k^2'
    ],
    sampleProblem: 'Cho tam giác ABC, đường thẳng song song với BC cắt AB tại D và AC tại E. Biết AD = 4cm, DB = 2cm, BC = 9cm. Tính độ dài đoạn thẳng DE.',
    practiceCount: 28,
  },
  {
    id: 'g8-t3',
    grade: 'Lớp 8',
    category: 'Đại số',
    level: 'Vận dụng cao',
    title: 'Bất đẳng thức Cô-si & Cực trị đại số nâng cao (Mức Giỏi)',
    description: 'Ứng dụng BĐT Cauchy, Bunhiacopxki tìm giá trị lớn nhất (GTLN) và giá trị nhỏ nhất (GTNN).',
    keyFormulas: ['a + b \\ge 2\\sqrt{ab} \\quad (a, b > 0)', '\\text{Dấu \"=\" xảy ra khi } a = b'],
    sampleProblem: 'Cho hai số thực dương $x, y$ thỏa mãn $x + y = 2$. Tìm giá trị nhỏ nhất của biểu thức $P = \\frac{1}{x} + \\frac{1}{y} + 4xy$.',
    practiceCount: 20,
  },
  {
    id: 'g9-t1',
    grade: 'Lớp 9',
    category: 'Đại số',
    level: 'Vận dụng',
    title: 'Hệ phương trình bậc nhất hai ẩn & Định lý Vi-ét (Mức Khá)',
    description: 'Giải hệ phương trình bằng phương pháp thế, cộng đại số; công thức nghiệm phương trình bậc 2, định lý Vi-ét.',
    keyFormulas: [
      '\\Delta = b^2 - 4ac, \\quad x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}',
      'x_1 + x_2 = -\\frac{b}{a}, \\quad x_1 x_2 = \\frac{c}{a} \\text{ (Hệ thức Vi-ét)}'
    ],
    sampleProblem: 'Cho phương trình bậc hai: $x^2 - 2(m + 1)x + m^2 + 2 = 0$. Tìm m để phương trình có hai nghiệm phân biệt $x_1, x_2$ thỏa mãn $x_1^2 + x_2^2 = 10$.',
    practiceCount: 40,
  },
  {
    id: 'g9-t2',
    grade: 'Lớp 9',
    category: 'Hình học & Đo lường',
    level: 'Vận dụng cao',
    title: 'Đường tròn, Tứ giác nội tiếp & Hệ thức lượng trong đường tròn (Mức Giỏi)',
    description: 'Góc ở tâm, góc nội tiếp, góc tạo bởi tia tiếp tuyến và dây cung, điều kiện để một tứ giác nội tiếp đường tròn.',
    keyFormulas: [
      '\\widehat{AOB} = sđ\\overgroup{AB}',
      '\\widehat{ACB} = \\frac{1}{2} sđ\\overgroup{AB}',
      '\\widehat{A} + \\widehat{C} = 180^\\circ \\text{ (Tứ giác nội tiếp)}'
    ],
    sampleProblem: 'Từ điểm M nằm ngoài đường tròn (O; R), kẻ hai tiếp tuyến MA, MB với đường tròn (A, B là các tiếp điểm). Chứng minh rằng tứ giác MAOB nội tiếp và $OM \\perp AB$.',
    practiceCount: 36,
  }
];

export const INITIAL_STUDENT_PROFILE = {
  id: 'student-1',
  name: 'Bảo Minh',
  grade: 'Lớp 5' as GradeLevel,
  school: 'Trường Tiểu học Thực Nghiệm',
  curriculum: 'Chuẩn Bộ GD&ĐT' as const,
  avatar: '🦁',
  totalXp: 1250,
  level: 4,
  streakDays: 6,
  lastActiveDate: new Date().toISOString(),
  badges: [
    {
      id: 'b1',
      name: 'Khởi đầu rực rỡ',
      description: 'Hoàn thành bài giải đầu tiên cùng Thầy Thắng',
      icon: '🌟',
      isUnlocked: true,
      unlockedAt: '2026-08-15',
    },
    {
      id: 'b2',
      name: 'Chăm chỉ 5 ngày',
      description: 'Giữ chuỗi học tập liên tục trong 5 ngày',
      icon: '🔥',
      isUnlocked: true,
      unlockedAt: '2026-08-20',
    },
    {
      id: 'b3',
      name: 'Bậc thầy Hình học',
      description: 'Giải chính xác 10 bài toán diện tích & thể tích',
      icon: '📐',
      isUnlocked: true,
      unlockedAt: '2026-08-22',
    },
    {
      id: 'b4',
      name: 'Thần đồng Chuyển động',
      description: 'Chinh phục 5 bài toán chuyển động đều nâng cao',
      icon: '🚀',
      isUnlocked: false,
    },
    {
      id: 'b5',
      name: 'Thủ khoa Trực giác',
      description: 'Đạt điểm tuyệt đối trong 3 bài kiểm tra liên tiếp',
      icon: '👑',
      isUnlocked: false,
    },
  ],
};

export const INITIAL_DAILY_QUESTS = [
  {
    id: 'dq1',
    title: 'Giải 2 bài toán mới',
    description: 'Chụp ảnh hoặc nhập đề bài để luyện giải cùng Thầy Thắng',
    rewardXp: 100,
    targetCount: 2,
    currentCount: 1,
    isCompleted: false,
  },
  {
    id: 'dq2',
    title: 'Hỏi Gia Sư AI 1 câu',
    description: 'Tương tác hỏi rõ các bước chưa hiểu trong bài',
    rewardXp: 50,
    targetCount: 1,
    currentCount: 1,
    isCompleted: true,
  },
  {
    id: 'dq3',
    title: 'Làm bài kiểm tra đánh giá',
    description: 'Hoàn thành 1 bài trắc nghiệm nhanh 10 phút',
    rewardXp: 150,
    targetCount: 1,
    currentCount: 0,
    isCompleted: false,
  },
];

export const INITIAL_SAMPLE_SOLUTIONS = [
  {
    id: 'sol-demo-1',
    createdAt: new Date().toISOString(),
    problemTitle: 'Toán Chuyển Động Hai Xe Ngược Chiều',
    recognizedProblemText: 'Quãng đường AB dài 180 km. Một ô tô đi từ A đến B với vận tốc 54 km/giờ, cùng lúc đó một xe máy đi từ B về A với vận tốc 36 km/giờ. Hỏi sau bao lâu hai xe gặp nhau và chỗ gặp nhau cách A bao nhiêu ki-lô-mét?',
    gradeLevel: 'Lớp 5' as GradeLevel,
    curriculum: 'Chuẩn Bộ GD&ĐT' as const,
    topic: 'Toán có lời văn - Chuyển động đều',
    methodName: 'Phương pháp tính Vận tốc chuyển động ngược chiều',
    coreFormula: 't_{\\text{gặp}} = \\frac{s}{v_1 + v_2}, \\quad s_{\\text{cách A}} = v_1 \\times t_{\\text{gặp}}',
    givenAndTarget: {
      given: [
        'Quãng đường $AB = 180\\text{ km}$',
        'Vận tốc ô tô $v_1 = 54\\text{ km/giờ}$ (xuất phát từ A)',
        'Vận tốc xe máy $v_2 = 36\\text{ km/giờ}$ (xuất phát từ B cùng lúc)'
      ],
      toFind: 'Thời gian hai xe gặp nhau và khoảng cách từ điểm gặp nhau đến A'
    },
    steps: [
      {
        stepNumber: 1,
        title: 'Tính tổng vận tốc của hai xe (quãng đường 2 xe cùng đi trong 1 giờ)',
        explanation: 'Vì hai xe chuyển động ngược chiều hướng về phía nhau, sau mỗi giờ khoảng cách giữa hai xe sẽ giảm đi một lượng bằng tổng vận tốc của ô tô và xe máy.',
        mathLatex: 'v_{\\text{tổng}} = 54 + 36 = 90\\text{ (km/giờ)}',
        pedagogicalNote: 'Quy tắc vàng: Đi ngược chiều thì cộng vận tốc ($v_1 + v_2$). Đi cùng chiều thì trừ vận tốc ($v_1 - v_2$).'
      },
      {
        stepNumber: 2,
        title: 'Tính thời gian để hai xe gặp nhau',
        explanation: 'Thời gian gặp nhau bằng tổng quãng đường ban đầu chia cho tổng vận tốc của hai xe.',
        mathLatex: 't_{\\text{gặp}} = 180 : 90 = 2\\text{ (giờ)}',
        pedagogicalNote: 'Đơn vị thời gian là giờ, phù hợp với vận tốc km/giờ và quãng đường km.'
      },
      {
        stepNumber: 3,
        title: 'Tính khoảng cách từ điểm gặp nhau đến A',
        explanation: 'Chỗ gặp nhau cách A chính là quãng đường mà ô tô đã đi được trong 2 giờ với vận tốc 54 km/giờ.',
        mathLatex: 's_{\\text{cách A}} = 54 \\times 2 = 108\\text{ (km)}',
        pedagogicalNote: 'Ta có thể kiểm tra lại: Xe máy đi được $36 \\times 2 = 72\\text{ km}$. Tổng là $108 + 72 = 180\\text{ km}$ (đúng bằng quãng đường AB).'
      }
    ],
    finalAnswer: 'Hai xe gặp nhau sau **2 giờ** và vị trí gặp nhau cách A **108 km**.',
    verificationMethod: 'Thử lại bằng xe máy: $36 \\text{ km/h} \\times 2\\text{ h} = 72\\text{ km}$. Tổng quãng đường $108 + 72 = 180\\text{ km}$ (chính xác 100%).',
    keyConcepts: [
      {
        term: 'Chuyển động ngược chiều',
        description: 'Hai vật đi về phía nhau trên cùng một quãng đường: Thời gian gặp nhau = Quãng đường / Tổng vận tốc.'
      },
      {
        term: 'Mối quan hệ s, v, t',
        description: 'Quãng đường $s = v \\times t$, Vận tốc $v = s / t$, Thời gian $t = s / v$.'
      }
    ],
    similarProblems: [
      {
        title: 'Luyện tập 1: Xe đạp và người đi bộ',
        problem: 'Hai thành phố A và B cách nhau 45 km. Người đi xe đạp từ A với vận tốc 12 km/h, người đi bộ từ B với vận tốc 3 km/h. Hỏi sau mấy giờ họ gặp nhau?',
        hint: 'Tính tổng vận tốc: $12 + 3 = 15\\text{ km/h}$. Thời gian: $45 : 15 = 3\\text{ giờ}$.'
      }
    ],
    isFavorite: true,
  }
];

export const INITIAL_TEACHERS = [
  {
    id: 't1',
    teacherName: 'Thầy Đức Thắng',
    teacherTitle: 'Tận tâm và nhẹ nhàng, uy tín',
    teacherAvatar: '👨‍🏫',
    messages: [
      {
        id: 'tm1',
        sender: 'teacher' as const,
        text: 'Chào Bảo Minh! Thầy đã xem bài toán chuyển động em vừa giải, lời giải rất rõ ràng và mạch lạc. Nếu có bài toán nào phần Hình học hoặc Phân số chưa hiểu, em cứ nhắn vào đây để thầy hướng dẫn nhé!',
        timestamp: 'Hôm nay, 08:30',
      }
    ]
  }
];
